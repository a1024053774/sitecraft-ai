import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  MODEL_REQUEST_TIMEOUTS,
  budgetGatewayRequestTimeoutMs,
  isModelTimeoutError,
  modelRequestTimeoutMs,
  modelTimeoutMessage,
} from '../lib/model-timeout.ts';

test('T-252: plan and other model purposes use one evidence-based timeout policy', () => {
  assert.equal(MODEL_REQUEST_TIMEOUTS.planMs, 120_000);
  assert.equal(MODEL_REQUEST_TIMEOUTS.defaultMs, 300_000);
  assert.equal(MODEL_REQUEST_TIMEOUTS.budgetGatewayGraceMs, 5_000);
  assert.equal(modelRequestTimeoutMs('plan'), 120_000);
  assert.equal(modelRequestTimeoutMs('submit_page_plan'), 120_000);
  assert.equal(modelRequestTimeoutMs('write'), 300_000);
  assert.equal(modelRequestTimeoutMs('facts'), 300_000);
  assert.equal(budgetGatewayRequestTimeoutMs('submit_page_plan'), 125_000);
  assert.equal(budgetGatewayRequestTimeoutMs('write-or-repair'), 305_000);
});

test('T-252: application and budget gateway use the shared timeout policy instead of hardcoded 300s', () => {
  const appSource = readFileSync('lib/code-site-model.ts', 'utf8');
  const gatewaySource = readFileSync('scripts/t153-real-budget.ts', 'utf8');
  assert.match(appSource, /modelRequestTimeoutSignal\(purpose\)/);
  assert.match(gatewaySource, /budgetGatewayTimeoutSignal\(meta\.purpose\)/);
  assert.doesNotMatch(appSource, /AbortSignal\.timeout\(300000\)/);
  assert.doesNotMatch(gatewaySource, /AbortSignal\.timeout\(300000\)/);
});

test('T-252: timeout failures are explicit and do not imply an automatic retry', () => {
  const message = modelTimeoutMessage('模型接口', 'plan');
  assert.match(message, /120 秒/);
  assert.match(message, /未保存版本/);
  assert.match(message, /不会自动重试/);
  assert.equal(isModelTimeoutError(Object.assign(new Error('The operation was aborted due to timeout'), { name: 'TimeoutError' })), true);
  assert.equal(isModelTimeoutError(new Error('ordinary failure')), false);
});
