import base64
import io
import json
import unittest
from PIL import Image

from scripts import deepseek_blind_review as runner


def tiny_png(path):
    im = Image.new('RGB', (24, 24), 'white')
    im.save(path)


class DeepSeekBlindReviewIsolationTest(unittest.TestCase):
    def test_failed_output_never_enters_retry_or_summary(self):
        import tempfile
        from pathlib import Path
        with tempfile.TemporaryDirectory() as td:
            image = Path(td) / 'a.png'
            tiny_png(image)
            pair = {'id': 'pair-1', 'candidates': [
                {'role': 'old', 'images': [{'page': 'home', 'width': '375', 'path': str(image)}]},
                {'role': 'new', 'images': [{'page': 'home', 'width': '375', 'path': str(image)}]},
            ]}
            calls = []
            leaked = '{"winner":"B","confidence":"medium","densityDecision":true,"mainline'
            valid = '{"winner":"A","confidence":"medium","densityDecision":true,"mainlineRegression":"none","reason":"足够清楚。","aStrengths":"好。","bStrengths":"弱。","nonTargetNoise":"无。"}'

            def transport(payload, endpoint, api_key, timeout):
                calls.append(json.loads(json.dumps(payload)))
                if len(calls) == 1:
                    return {'httpStatus': 200, 'finishReason': 'length', 'rawText': leaked, 'usage': {'prompt_tokens': 10, 'completion_tokens': 8192, 'total_tokens': 8202}}
                return {'httpStatus': 200, 'finishReason': 'stop', 'rawText': valid, 'usage': {'prompt_tokens': 10, 'completion_tokens': 100, 'total_tokens': 110}}

            result = runner.run_pairs([pair], prompt='评审提示', model='deepseek-flash', endpoint='https://example.invalid', api_key='secret', transport=transport)

        self.assertEqual(len(calls), 2)
        second_texts = [item.get("text", "") for item in calls[1]["messages"][1]["content"] if item.get("type") == "text"]
        self.assertNotIn(leaked, second_texts)
        self.assertFalse(any('"winner":"B"' in text for text in second_texts))
        self.assertEqual(len(result['pairs']), 1)
        self.assertEqual(result['pairs'][0]['parsed']['winner'], 'A')
        summary_text = json.dumps(result, ensure_ascii=False)
        self.assertNotIn(leaked.replace('"', '\\"'), summary_text)
        self.assertNotIn('"winner":"B"'.replace('"', '\\"'), summary_text)
        self.assertEqual(result['failures'][0]['finishReason'], 'length')
        self.assertNotIn('rawText', result['failures'][0])
        self.assertNotIn('content', result['failures'][0])

    def test_fixed_output_contract(self):
        self.assertEqual(runner.BLIND_REASONING_EFFORT, 'low')
        self.assertEqual(runner.BLIND_MAX_TOKENS, 12288)


if __name__ == '__main__':
    unittest.main()
