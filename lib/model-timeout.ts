// Shared model-request timeout policy. Keep application and budget gateway on
// the same evidence-based budget instead of maintaining separate literals.
export const MODEL_REQUEST_TIMEOUTS = {
  planMs: 120_000,
  defaultMs: 300_000,
  budgetGatewayGraceMs: 5_000,
} as const;

function timeoutPurpose(purpose: string): string {
  return purpose === 'submit_page_plan' ? 'plan' : purpose;
}

export function modelRequestTimeoutMs(purpose: string): number {
  return timeoutPurpose(purpose) === 'plan' ? MODEL_REQUEST_TIMEOUTS.planMs : MODEL_REQUEST_TIMEOUTS.defaultMs;
}

export function budgetGatewayRequestTimeoutMs(purpose: string): number {
  return modelRequestTimeoutMs(purpose) + MODEL_REQUEST_TIMEOUTS.budgetGatewayGraceMs;
}

export function modelRequestTimeoutSignal(purpose: string): AbortSignal {
  return AbortSignal.timeout(modelRequestTimeoutMs(purpose));
}

export function budgetGatewayTimeoutSignal(purpose: string): AbortSignal {
  return AbortSignal.timeout(budgetGatewayRequestTimeoutMs(purpose));
}

export function isModelTimeoutError(error: unknown): boolean {
  return error instanceof Error && (error.name === 'TimeoutError' || error.message.includes('aborted due to timeout'));
}

export function modelTimeoutMessage(upstream: string, purpose: string): string {
  const seconds = Math.round(modelRequestTimeoutMs(purpose) / 1000);
  return `${upstream} 请求超过 ${seconds} 秒未返回，本次未保存版本；系统不会自动重试。`;
}
