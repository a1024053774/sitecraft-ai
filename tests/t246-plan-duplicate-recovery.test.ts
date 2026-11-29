import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import test from 'node:test';
import { createServer } from 'node:http';
import { mkdir, writeFile } from 'node:fs/promises';

// T-246: the first plan is rejected once. Refresh only reports the saved error;
// the explicit replan action is the sole path that starts another planning call.
const afterTasks: Array<() => Promise<void>> = [];
(globalThis as any).__t246After = afterTasks;
registerHooks({ resolve(specifier, context, next) {
  if (specifier === 'next/server.js') return { shortCircuit: true, url: 'data:text/javascript,export function after(fn){globalThis.__t246After.push(fn)}' };
  if (specifier.startsWith('@/')) return next(pathToFileURL(path.join(process.cwd(), specifier.slice(2) + '.ts')).href, context);
  return next(specifier, context);
} });
const { createCodeSite, getCodeSite, updateCodeSite } = await import('../lib/code-site-store.ts');
const { getOrCreateConversation, getConversation } = await import('../lib/conversation-store.ts');
const { handleCodeChat } = await import('../lib/code-site-workflow.ts');
const name = '青禾纸包装有限公司', materials = `公司名：${name}\n生产纸袋、纸盒和纸卡，起订量按材质确认。`;
const validPlan = { summary: '首页与产品页展示已有包装资料。', style: 'precision', styleReason: '资料以产品和生产信息为主。', skeletonId: 'product-atlas', skeletonReason: '首页先总述，产品页分组展示；不选流程页因资料没有完整流程。', pages: [{ id: 'home', title: '首页', outline: ['包装类别与起订说明'] }, { id: 'products', title: '产品', outline: ['纸袋、纸盒和纸卡分组'] }] };
const duplicatePlan = { ...validPlan, pages: [...validPlan.pages, { id: 'products', title: '重复产品页', outline: ['重复页面标识'] }] };
let duplicate = true; const planCalls: string[] = [];
const provider = createServer(async (req, res) => {
  let raw = ''; for await (const chunk of req) raw += chunk;
  const body = JSON.parse(raw), fn = body.tools?.[0]?.function.name;
  assert.equal(fn, 'submit_page_plan');
  const answer = duplicate ? duplicatePlan : validPlan;
  planCalls.push(JSON.stringify(answer));
  res.setHeader('content-type', 'application/json');
  res.end(JSON.stringify({ choices: [{ finish_reason: 'tool_calls', message: { content: null, tool_calls: [{ id: `plan-${planCalls.length}`, type: 'function', function: { name: fn, arguments: JSON.stringify(answer) } }] } }], usage: { prompt_tokens: 20, completion_tokens: 10, total_tokens: 30 } }));
});
await new Promise<void>(resolve => provider.listen(0, '127.0.0.1', resolve));
const address = provider.address(); assert.ok(address && typeof address === 'object');
process.env.DEEPSEEK_BASE_URL = `http://127.0.0.1:${address.port}`;
process.env.DEEPSEEK_API_KEY = 't246-fixture'; process.env.DEEPSEEK_MODEL = 'fixture';
test.after(() => new Promise<void>(resolve => provider.close(() => resolve())));
const output = `artifacts/t246/recovery-${Date.now()}`; await mkdir(output, { recursive: true });
async function post(id: string, body: unknown, settle = true) {
  const response = await handleCodeChat(id, body), value = await response.json();
  if (settle) for (const fn of afterTasks.splice(0)) await fn();
  return { status: response.status, value };
}

test('duplicate page ids reject once, refresh persists recovery, explicit replan reaches outline confirmation', async () => {
  const id = `t246-${crypto.randomUUID()}`, conversation = await getOrCreateConversation(id, id);
  await createCodeSite(id, name, conversation.conversationId);
  const started = await post(id, { message: materials });
  assert.equal(started.status, 200);
  const preferences = { style: 'precision', layout: 5, density: 6 } as const;
  const selected = await post(id, { action: 'select', questionId: started.value.alignment.questionId, questionRevision: started.value.alignment.questionRevision, optionId: 'precision', preferences, baseRevision: 0 });
  assert.equal(selected.status, 202);
  const failed = (await getCodeSite(id))!;
  assert.equal(failed.run?.kind, 'plan'); assert.equal(failed.run?.status, 'error');
  assert.ok(failed.run!.step.includes('两个页面用了同一个标识（products）') && failed.run!.step.includes('没有生成任何页面'), failed.run!.step);
  assert.equal(failed.plan, null); assert.equal(failed.versions.length, 0);
  assert.equal(failed.materials, materials);
  assert.deepEqual(failed.preferences, preferences);
  assert.deepEqual(failed.factSources, [{ type: 'message', messageIndex: 1, text: materials }]);
  assert.equal(failed.run!.modelCalls?.length, 1);
  assert.equal(failed.run!.modelCalls![0].response?.finishReason, 'tool_calls');
  assert.ok(failed.run!.modelCalls![0].response?.rawMessage, 'raw tool response must stay on the failed run');
  const beforeRefresh = planCalls.length;
  const refreshed = await post(id, { action: 'state' });
  assert.equal(refreshed.status, 200); assert.equal(planCalls.length, beforeRefresh, 'refresh must not retry the model');
  assert.equal(refreshed.value.codeSite.run.status, 'error');
  assert.equal(refreshed.value.codeSite.run.step, failed.run!.step);
  const rejected = await post(id, { action: 'replan', replanRunId: failed.run!.id, baseRevision: 1 }, false);
  assert.equal(rejected.status, 409); assert.equal(planCalls.length, beforeRefresh);
  duplicate = false;
  const accepted = await post(id, { action: 'replan', replanRunId: failed.run!.id, baseRevision: 0 }, false);
  assert.equal(accepted.status, 202);
  assert.equal((await post(id, { action: 'replan', replanRunId: failed.run!.id, baseRevision: 0 }, false)).status, 409, 'a duplicate click cannot claim another run');
  for (const fn of afterTasks.splice(0)) await fn();
  const recovered = (await getCodeSite(id))!;
  assert.equal(recovered.run?.kind, 'plan'); assert.equal(recovered.run?.status, 'complete', recovered.run?.step);
  assert.deepEqual(recovered.plan?.pages.map(page => [page.id, page.title]), validPlan.pages.map(page => [page.id, page.title]));
  assert.ok(recovered.plan?.pages.every(page => typeof page.outline === 'string' && page.outline.length > 0));
  assert.equal(recovered.materials, materials); assert.deepEqual(recovered.preferences, preferences);
  assert.notEqual(recovered.run!.id, failed.run!.id);
  assert.equal(recovered.runs.find(run => run.id === failed.run!.id)?.status, 'error');
  const alignmentRecord = await getConversation(id, conversation.conversationId);
  assert.equal(alignmentRecord?.alignment.styleOptionId, 'precision');
  assert.ok(alignmentRecord?.alignment.answers.some(answer => answer.optionId === 'precision'), 'style alignment answer must survive the failed plan');
  assert.equal(planCalls.length, beforeRefresh + 1);
  const state = await post(id, { action: 'state' });
  assert.equal(state.value.alignment.awaitingConfirmation, true);
  assert.equal(state.value.alignment.questionKind, 'confirm_ops');
  assert.equal((await post(id, { action: 'replan', replanRunId: failed.run!.id, baseRevision: 0 }, false)).status, 409);
  await writeFile(`${output}/roundtrip.json`, JSON.stringify({ failed, recovered, state: state.value, planCalls }, null, 2));
});


async function failedSite() {
  const id = `t246-${crypto.randomUUID()}`, conversation = await getOrCreateConversation(id, id);
  await createCodeSite(id, name, conversation.conversationId);
  duplicate = true;
  const started = await post(id, { message: materials });
  const selected = await post(id, { action: 'select', questionId: started.value.alignment.questionId, questionRevision: started.value.alignment.questionRevision, optionId: 'precision', preferences: { style: 'precision', layout: 5, density: 6 }, baseRevision: 0 });
  assert.equal(selected.status, 202);
  const site = (await getCodeSite(id))!;
  assert.equal(site.run?.kind, 'plan'); assert.equal(site.run?.status, 'error');
  return site;
}


async function waitFor(check: () => boolean, label: string) {
  const deadline = Date.now() + 3000;
  while (!check()) {
    if (Date.now() > deadline) throw new Error(`timeout waiting for ${label}`);
    await new Promise(resolve => setTimeout(resolve, 10));
  }
}

test('concurrent replan clicks produce one effective run and one rejection', async () => {
  const site = await failedSite(), before = planCalls.length; duplicate = false;
  const [a, b] = await Promise.all([
    post(site.siteId, { action: 'replan', replanRunId: site.run!.id, baseRevision: 0 }, false),
    post(site.siteId, { action: 'replan', replanRunId: site.run!.id, baseRevision: 0 }, false),
  ]);
  assert.deepEqual([a.status, b.status].sort(), [202, 409], JSON.stringify([a.status, b.status]));
  for (const fn of afterTasks.splice(0)) await fn();
  const final = (await getCodeSite(site.siteId))!;
  assert.equal(final.run?.status, 'complete'); assert.equal(planCalls.length, before + 1);
});

test('a changed alignment rejects the old replan request without using stale alignment', async () => {
  const site = await failedSite(), before = planCalls.length;
  const restyle = await post(site.siteId, { action: 'start', baseRevision: 0 }, false);
  assert.equal(restyle.status, 200); assert.equal(restyle.value.alignment.questionKind, 'style');
  const stale = await post(site.siteId, { action: 'replan', replanRunId: site.run!.id, baseRevision: 0 }, false);
  assert.equal(stale.status, 409); assert.equal(planCalls.length, before);
  assert.equal((await getCodeSite(site.siteId))!.run!.id, site.run!.id);
});

test('an alignment change while replan waits for the site lock rejects the stale request', async () => {
  const site = await failedSite(), before = planCalls.length;
  const locks = (globalThis as typeof globalThis & { __codeSiteLocks?: Map<string, Promise<void>> }).__codeSiteLocks!;
  let entered!: () => void, release!: () => void;
  const inside = new Promise<void>(resolve => { entered = resolve; }), gate = new Promise<void>(resolve => { release = resolve; });
  const holder = updateCodeSite(site.siteId, async () => { entered(); await gate; return {}; });
  await inside;
  const held = locks.get(site.siteId); assert.ok(held, 'test must hold the site lock');
  const stale = post(site.siteId, { action: 'replan', replanRunId: site.run!.id, baseRevision: 0 }, false);
  await waitFor(() => locks.get(site.siteId) !== held, 'replan request to queue behind the site lock');
  const restyle = await post(site.siteId, { action: 'start', baseRevision: 0 }, false);
  assert.equal(restyle.status, 200); assert.equal(restyle.value.alignment.questionKind, 'style');
  release();
  const result = await stale; await holder;
  assert.equal(result.status, 409, JSON.stringify(result.value));
  assert.equal(planCalls.length, before);
  assert.equal((await getCodeSite(site.siteId))!.run!.id, site.run!.id);
});

test('missing and unknown run ids are rejected before any model call', async () => {
  const site = await failedSite(), before = planCalls.length;
  for (const body of [{ action: 'replan', baseRevision: 0 }, { action: 'replan', replanRunId: crypto.randomUUID(), baseRevision: 0 }])
    assert.equal((await post(site.siteId, body, false)).status, 409);
  assert.equal(planCalls.length, before);
});


test('workspace copy exposes direct outline regeneration rather than style realignment', async () => {
  const source = await import('node:fs/promises').then(fs => fs.readFile('components/code-workspace.tsx', 'utf8'));
  assert.match(source, /data-testid="code-replan"/);
  assert.match(source, /action: 'replan', replanRunId: site\.run\?\.id, baseRevision: 0/);
  assert.doesNotMatch(source.match(/data-testid="code-plan-retry"[\s\S]*?<\/section>/)?.[0] ?? '', /重新选风格/);
});


test('browser refresh and real click recover into outline confirmation at all widths', { timeout: 90000 }, async () => {
  const site = await failedSite(); duplicate = false;
  const { codeCheckBrowser } = await import('../lib/code-site-browser.ts');
  const browser = await codeCheckBrowser();
  try {
    const url = `${process.env.SITECRAFT_BASE}/workspace?site=${encodeURIComponent(site.siteId)}`;
    await browser.send('Page.navigate', { url });
    await browser.evaluate(`localStorage.setItem('sitecraft.provider.v1', JSON.stringify({ baseURL: 'http://127.0.0.1:${address.port}', apiKey: 'browser-fixture', model: 'fixture', format: 'deepseek' }))`);
    for (const [width, height] of [[375, 812], [768, 1024], [1440, 900]] as const) {
      await browser.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width === 375 });
      await browser.send('Page.navigate', { url });
      await browser.evaluate(`new Promise((resolve, reject) => { const deadline=Date.now()+20000; const poll=()=>{ const b=document.querySelector('[data-testid="code-replan"]'); if(b) return resolve(true); if(Date.now()>deadline) reject(new Error('replan button timeout')); else setTimeout(poll,100); }; poll(); })`);
      const shot = await browser.send('Page.captureScreenshot', { format: 'png' }) as { data: string };
      await writeFile(`${output}/recovery-${width}.png`, Buffer.from(shot.data, 'base64'));
    }
    await browser.send('Page.navigate', { url });
    await browser.evaluate(`new Promise(resolve => { const poll=()=>document.querySelector('[data-testid="code-replan"]')?resolve(true):setTimeout(poll,100); poll(); })`);
    await browser.evaluate(`document.querySelector('[data-testid="code-replan"]').click()`);
    await browser.evaluate(`new Promise((resolve, reject) => { const deadline=Date.now()+20000; const poll=()=>{ const card=document.querySelector('[data-testid="code-plan"]'); if(card) return resolve(true); if(Date.now()>deadline) reject(new Error('outline confirmation timeout')); else setTimeout(poll,150); }; poll(); })`);
    const confirmed = await browser.evaluate(`(() => ({ card: !!document.querySelector('[data-testid="code-plan"]'), text: document.querySelector('[data-testid="code-plan"]')?.textContent ?? '' }))()`);
    assert.equal((confirmed as any).card, true, JSON.stringify(confirmed));
    assert.ok((confirmed as any).text.includes('首页与产品页展示已有包装资料'));
    const final = (await getCodeSite(site.siteId))!;
    assert.equal(final.run?.status, 'complete'); assert.equal(final.plan?.summary, validPlan.summary);
    const shot = await browser.send('Page.captureScreenshot', { format: 'png' }) as { data: string };
    await writeFile(`${output}/outline-confirmation.png`, Buffer.from(shot.data, 'base64'));
  } finally { await browser.close(); }
});
