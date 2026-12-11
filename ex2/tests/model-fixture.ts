import { MockLanguageModelV4 } from 'ai/test';
export const usage = { inputTokens: { total: 1, noCache: 1, cacheRead: 0, cacheWrite: 0 },
  outputTokens: { total: 1, text: 1, reasoning: 0 } };
export function inspectionModel() {
  return new MockLanguageModelV4({ doGenerate: [
    { content: [{ type: 'tool-call', toolCallId: 'call-1', toolName: 'project_info', input: '{}' }],
      finishReason: { unified: 'tool-calls', raw: undefined }, usage, warnings: [] },
    { content: [{ type: 'text', text: 'Inspection completed with a controlled model fixture.' }],
      finishReason: { unified: 'stop', raw: undefined }, usage, warnings: [] },
  ] });
}
