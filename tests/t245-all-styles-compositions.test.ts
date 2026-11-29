import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import test, { mock } from 'node:test';
import { codeStyles, type CodeStyleId } from '../lib/code-site-styles.ts';

test('T-245/T-247 composition rollout keeps editorial/documentary/darkroom/neighborly and redesigned craftposter composition, reverts blind-losing precision and floor-failing indexgrid, and preserves previews', async () => {
  const { readStyleCompositionIds } = await import('../lib/code-site-model.ts');

  const stylesWithCompositions: CodeStyleId[] = ['documentary', 'editorial', 'neighborly', 'darkroom', 'craftposter'];
  const revertedStyles: CodeStyleId[] = ['precision', 'indexgrid'];

  const allIds: string[] = [];
  for (const style of stylesWithCompositions) {
    const ids = await readStyleCompositionIds(style);
    assert.equal(ids.length, 3, `${style} must declare 3 compositions, got ${ids.length}`);
    for (const id of ids) {
      assert.ok(id.startsWith(`${style}-`), `${style} compositionId "${id}" must start with "${style}-"`);
      allIds.push(id);
    }
    const raw = await readFile(`skills/${codeStyles[style].skill}`, 'utf8');
    assert.match(raw, /^## 整页构图\s*$/m, `${style} SKILL.md must contain ## 整页构图 heading`);
    assert.doesNotMatch(
      raw,
      /茶园参观|白样签样|恒盛|东海精密|青禾纸包装|杏里小馆|松风提琴|柳岸兽医/,
      `${style} SKILL.md must remain domain-neutral without simulated/diverse pack company leaks`,
    );
  }
  assert.equal(new Set(allIds).size, allIds.length, 'Every compositionId across active composition styles must be globally unique');

  for (const style of revertedStyles) {
    const ids = await readStyleCompositionIds(style);
    assert.deepEqual(ids, [], `${style} was reverted after T-245 live evaluation and must have 0 compositions`);
  }

  const [documentary, editorial] = await Promise.all([
    readFile('skills/site-code-documentary/SKILL.md', 'utf8'),
    readFile('skills/site-code-editorial/SKILL.md', 'utf8'),
  ]);
  assert.match(documentary, /深浅高反差双层纪实页头/);
  assert.match(documentary, /取消图位，不假装实拍/);
  assert.match(editorial, /Noto Serif CJK SC/);
  assert.match(editorial, /1440px 与 375px 都在首个滚动内可见/, 'editorial must preserve T-155 first-scroll business entry contract');

  assert.equal(codeStyles.indexgrid.preview.status, 'pending', 'indexgrid must remain pending');

  const previewDiff = execFileSync(
    'git',
    [
      'diff',
      '--name-only',
      '--',
      'public/style-previews/precision.webp',
      'public/style-previews/documentary.webp',
      'public/style-previews/editorial.webp',
      'public/style-previews/neighborly.webp',
      'public/style-previews/darkroom.webp',
      'public/style-previews/craftposter.webp',
    ],
    { encoding: 'utf8' },
  ).trim();
  assert.equal(previewDiff, '', 'Existing 6 ready style WebP thumbnails must not be modified');
});

test('T-245/T-247 planSiteCode enforces <style>-* compositionId on composition styles', async () => {
  const prev = {
    url: process.env.DEEPSEEK_BASE_URL,
    key: process.env.DEEPSEEK_API_KEY,
    model: process.env.DEEPSEEK_MODEL,
  };
  process.env.DEEPSEEK_BASE_URL = 'https://t245.invalid';
  process.env.DEEPSEEK_API_KEY = 't245-fixture';
  process.env.DEEPSEEK_MODEL = 'fixture';

  const { planSiteCode, readStyleCompositionIds } = await import('../lib/code-site-model.ts');
  let replyStyle: CodeStyleId = 'editorial';
  let replyCompositionId: string | undefined = 'editorial-folio-spread';

  mock.method(globalThis, 'fetch', async (_url: string, _init: RequestInit) => {
    const args = {
      summary: '按公司现有业务与技术边界组织站点结构。',
      style: replyStyle,
      styleReason: '契合当前资料的参数与分类组织需要。',
      skeletonId: 'capability-led',
      skeletonReason: '先明确承接范围与边界；次选 process-journey 因缺少完整工序细节而不选。',
      ...(replyCompositionId !== undefined
        ? {
            compositionId: replyCompositionId,
            compositionReason: '依据资料核心参数与页面职责选定该风格整页构图并分流次要内容。',
          }
        : {}),
      pages: [{ id: 'home', title: '首页', outline: ['主业务与承接边界总览', '关键参数与合作说明'] }],
    };
    return Response.json({
      choices: [{
        finish_reason: 'tool_calls',
        message: {
          content: null,
          tool_calls: [{ type: 'function', id: 'c1', function: { name: 'submit_page_plan', arguments: JSON.stringify(args) } }],
        },
      }],
    });
  });

  try {
    for (const style of ['editorial', 'documentary', 'craftposter'] as const) {
      const ownIds = await readStyleCompositionIds(style);
      replyStyle = style;
      replyCompositionId = ownIds[0];
      const ok = await planSiteCode('公司名：测试机构\n提供明确业务说明。', { style, layout: 5, density: 6 }, '生成首页');
      assert.deepEqual(ok.plan.composition, {
        id: ownIds[0],
        reason: '依据资料核心参数与页面职责选定该风格整页构图并分流次要内容。',
      });

      replyCompositionId = 'darkroom-ledger-matrix';
      await assert.rejects(
        () => planSiteCode('公司名：测试机构\n提供明确业务说明。', { style, layout: 5, density: 6 }, '生成首页'),
        /风格整页构图编号无效/,
      );
    }

    // Reverted precision remains a composition-less ready style in auto mode: style-native is accepted and foreign compositionIds are rejected.
    replyStyle = 'precision';
    replyCompositionId = 'editorial-folio-spread';
    await assert.rejects(
      () => planSiteCode('公司名：测试精密\n提供零件加工。', { style: 'auto', layout: 5, density: 6 }, '生成首页'),
      /风格整页构图编号无效/,
    );
    replyCompositionId = 'style-native';
    const autoPrecision = await planSiteCode('公司名：测试精密\n提供零件加工。', { style: 'auto', layout: 5, density: 6 }, '生成首页');
    assert.equal(autoPrecision.plan.composition, undefined);

    // Explicit precision has no composition field in its schema; foreign IDs are outside the contract and must never persist.
    replyStyle = 'precision';
    replyCompositionId = 'editorial-folio-spread';
    const explicitPrecision = await planSiteCode('公司名：测试精密\n提供零件加工。', { style: 'precision', layout: 5, density: 6 }, '生成首页');
    assert.equal(explicitPrecision.plan.style, 'precision');
    assert.equal(explicitPrecision.plan.composition, undefined);

  } finally {
    mock.restoreAll();
    if (prev.url === undefined) delete process.env.DEEPSEEK_BASE_URL; else process.env.DEEPSEEK_BASE_URL = prev.url;
    if (prev.key === undefined) delete process.env.DEEPSEEK_API_KEY; else process.env.DEEPSEEK_API_KEY = prev.key;
    if (prev.model === undefined) delete process.env.DEEPSEEK_MODEL; else process.env.DEEPSEEK_MODEL = prev.model;
  }
});
