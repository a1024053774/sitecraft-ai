"""Reusable isolated DeepSeek blind-review runner.

The runner is deliberately small and synchronous: every pair is evaluated by a
fresh single-turn request.  A failed attempt is recorded only as metadata and
its output text is discarded before any retry or summary is written.
"""

from __future__ import annotations

import base64
import hashlib
import json
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any, Callable

from PIL import Image

BLIND_REASONING_EFFORT = 'low'
BLIND_MAX_TOKENS = 12288
BLIND_TIMEOUT_SECONDS = 180
BLIND_MAX_ATTEMPTS = 2

Transport = Callable[[dict[str, Any], str, str, int], dict[str, Any]]


def image_parts(path: str | Path, tile_dir: str | Path) -> list[dict[str, Any]]:
    """Return image pieces within DeepSeek's 4096px per-side limit."""
    src = Path(path)
    tile_root = Path(tile_dir)
    tile_root.mkdir(parents=True, exist_ok=True)
    with Image.open(src) as im:
        width, height = im.size
        if width <= 4096 and height <= 4096:
            return [{'path': src, 'suffix': ''}]
        if width > 4096:
            raise ValueError(f'image width over 4096 unsupported: {src}')
        digest = hashlib.sha1(str(src).encode('utf-8')).hexdigest()[:12]
        tile_h, overlap = 3000, 160
        parts = []
        y, index = 0, 1
        while y < height:
            bottom = min(height, y + tile_h)
            out = tile_root / f'{digest}-p{index}.jpg'
            if not out.exists():
                tile = im.crop((0, y, width, bottom)).convert('RGB')
                tile.save(out, 'JPEG', quality=92, optimize=True)
            parts.append({'path': out, 'suffix': f' 第{index}段'})
            if bottom == height:
                break
            y = bottom - overlap
            index += 1
        return parts


def image_block(path: str | Path) -> dict[str, Any]:
    data = Path(path).read_bytes()
    mime = 'image/jpeg' if str(path).lower().endswith(('.jpg', '.jpeg')) else 'image/png'
    return {'type': 'image_url', 'image_url': {'url': 'data:' + mime + ';base64,' + base64.b64encode(data).decode('ascii'), 'detail': 'high'}}


def extract_json(text: str) -> dict[str, Any]:
    start = text.find('{')
    end = text.rfind('}')
    if start < 0 or end <= start:
        raise ValueError('no JSON object in reply')
    return json.loads(text[start:end + 1])


def build_payload(pair: dict[str, Any], prompt: str, model: str, tile_dir: str | Path) -> tuple[dict[str, Any], dict[str, Any]]:
    """Build one fresh single-turn payload for one pair."""
    content: list[dict[str, Any]] = [{'type': 'text', 'text': prompt}]
    images = []
    for label, cand in zip(['A', 'B'], pair['candidates']):
        for item in cand['images']:
            images.append({'label': f'候选{label}｜{item["page"]}｜{item["width"]}px', 'path': item['path']})
    expanded_count = 0
    for item in images:
        pieces = image_parts(item['path'], tile_dir)
        expanded_count += len(pieces)
        for piece in pieces:
            content.append({'type': 'text', 'text': item['label'] + piece['suffix']})
            content.append(image_block(piece['path']))
    payload = {
        'model': model,
        'temperature': 0,
        'max_tokens': BLIND_MAX_TOKENS,
        'thinking': {'type': 'enabled'},
        'reasoning_effort': BLIND_REASONING_EFFORT,
        'messages': [
            {'role': 'system', 'content': '你是严格、保守、只按证据判断的匿名网页评审。输出必须是合法 JSON。'},
            {'role': 'user', 'content': content},
        ],
    }
    meta = {'imageCount': len(images), 'expandedImageCount': expanded_count, 'labels': [x['label'] for x in images]}
    return payload, meta


def default_transport(payload: dict[str, Any], endpoint: str, api_key: str, timeout: int) -> dict[str, Any]:
    body = json.dumps(payload, ensure_ascii=False).encode('utf-8')
    req = urllib.request.Request(
        endpoint.rstrip('/') + '/chat/completions',
        data=body,
        method='POST',
        headers={'content-type': 'application/json', 'authorization': 'Bearer ' + api_key},
    )
    started = time.time()
    try:
        with urllib.request.urlopen(req, timeout=timeout) as response:
            payload_out = json.loads(response.read().decode('utf-8'))
            status = response.status
    except urllib.error.HTTPError as error:
        return {'httpStatus': error.code, 'latencyMs': round((time.time() - started) * 1000), 'errorKind': 'http-error'}
    except Exception as error:  # network failure is metadata only; there is no model output to preserve
        return {'httpStatus': None, 'latencyMs': round((time.time() - started) * 1000), 'errorKind': type(error).__name__}
    choice = (payload_out.get('choices') or [{}])[0]
    message = choice.get('message') or {}
    return {
        'httpStatus': status,
        'latencyMs': round((time.time() - started) * 1000),
        'usage': payload_out.get('usage') or {},
        'finishReason': choice.get('finish_reason'),
        'rawText': message.get('content') or '',
    }


def conservative_cost(usage: dict[str, Any]) -> float:
    prompt = usage.get('prompt_cache_miss_tokens', usage.get('prompt_tokens', 0)) or 0
    completion = usage.get('completion_tokens', 0) or 0
    return (prompt * 0.3 + completion * 1.2) / 1_000_000


def valid_result(record: dict[str, Any]) -> bool:
    return record.get('httpStatus') == 200 and record.get('finishReason') == 'stop' and isinstance(record.get('parsed'), dict)


def failure_metadata(pair_id: str, attempt: int, record: dict[str, Any]) -> dict[str, Any]:
    """Keep diagnostic metadata but discard all model output text."""
    usage = record.get('usage') or {}
    return {
        'pairId': pair_id,
        'attempt': attempt,
        'httpStatus': record.get('httpStatus'),
        'finishReason': record.get('finishReason'),
        'errorKind': record.get('errorKind') or record.get('parseError') or 'invalid-or-incomplete-output',
        'latencyMs': record.get('latencyMs'),
        'usage': usage or None,
        'costUsdConservativePeak': conservative_cost(usage) if usage else None,
    }


def run_pairs(
    pairs: list[dict[str, Any]],
    prompt: str,
    model: str,
    endpoint: str,
    api_key: str,
    transport: Transport = default_transport,
    tile_dir: str | Path = 'artifacts/blind-review-tiles',
    max_attempts: int = BLIND_MAX_ATTEMPTS,
) -> dict[str, Any]:
    final_pairs = []
    failures = []
    for pair in pairs:
        accepted = None
        for attempt in range(1, max_attempts + 1):
            payload, meta = build_payload(pair, prompt, model, tile_dir)
            started = time.time()
            record = {
                'pairId': pair['id'],
                'attempt': attempt,
                'startedAt': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime(started)),
                'requestBytes': len(json.dumps(payload, ensure_ascii=False).encode('utf-8')),
                **meta,
                **transport(payload, endpoint, api_key, BLIND_TIMEOUT_SECONDS),
            }
            text = record.get('rawText') or ''
            if record.get('httpStatus') == 200 and record.get('finishReason') == 'stop':
                try:
                    record['parsed'] = extract_json(text)
                except Exception as error:
                    record['parseError'] = str(error)
            else:
                record['parseError'] = 'non-stop-or-transport-failure'
            usage = record.get('usage') or {}
            if usage:
                record['costUsdConservativePeak'] = conservative_cost(usage)
            if valid_result(record):
                accepted = record
                break
            # The failed rawText is deliberately not copied anywhere.  The local
            # variable dies with this iteration; only failure_metadata survives.
            failures.append(failure_metadata(pair['id'], attempt, record))
        if accepted is None:
            final_pairs.append({'pairId': pair['id'], 'status': 'blocked', 'reason': 'no valid complete JSON after isolated attempts'})
        else:
            final_pairs.append(accepted)
    return {
        'model': model,
        'reasoningEffort': BLIND_REASONING_EFFORT,
        'maxTokens': BLIND_MAX_TOKENS,
        'maxAttempts': max_attempts,
        'createdAt': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()),
        'pairs': final_pairs,
        'failures': failures,
        'totalCostUsdConservativePeak': sum((x.get('costUsdConservativePeak') or 0) for x in final_pairs) + sum((x.get('costUsdConservativePeak') or 0) for x in failures),
    }


def env_value(commented_name: str) -> str:
    prefix = '# ' + commented_name + '='
    for line in Path('.env.local').read_text(encoding='utf-8').splitlines():
        if line.startswith(prefix):
            return line[len(prefix):].split('   #', 1)[0].strip()
    raise SystemExit('missing ' + commented_name)


def main(argv: list[str]) -> int:
    if len(argv) != 4:
        print('usage: python scripts/deepseek_blind_review.py <blind-pairs.json> <prompt-file> <out.json>')
        return 2
    manifest = json.loads(Path(argv[1]).read_text(encoding='utf-8'))
    prompt = Path(argv[2]).read_text(encoding='utf-8')
    out_path = Path(argv[3])
    result = run_pairs(
        manifest['pairs'],
        prompt=prompt,
        model=env_value('DEEPSEEK_MODEL'),
        endpoint=env_value('DEEPSEEK_BASE_URL'),
        api_key=env_value('DEEPSEEK_API_KEY'),
        tile_dir=out_path.parent / 'blind-tiles',
    )
    out_path.write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    for pair in result['pairs']:
        print(pair['pairId'], pair.get('httpStatus', 'blocked'), pair.get('finishReason', ''))
    print('wrote', out_path)
    return 0


if __name__ == '__main__':
    raise SystemExit(main(sys.argv))
