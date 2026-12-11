import { fileURLToPath } from 'node:url';
import { expect, it } from 'vitest';
import { MockLanguageModelV4 } from 'ai/test';
import { startHttpServer } from '../packages/mcp-audit-server/src/http.js';
import { runInspectionAgent } from '../src/agent.js';
import { qaLimits } from '../src/limits.js';
import { usage } from './model-fixture.js';

it.each(['evaluated', 'exercise'] as const)('stops a repeating tool loop at the %s ceiling', async profile => {
  const http = await startHttpServer(fileURLToPath(new URL('../../', import.meta.url)), 0);
  let calls = 0;
  const model = new MockLanguageModelV4({ doGenerate: async () => ({
    content: [{ type: 'tool-call', toolCallId: `repeat-${++calls}`, toolName: 'project_info', input: '{}' }],
    finishReason: { unified: 'tool-calls', raw: undefined }, usage, warnings: [],
  }) });
  try {
    const result = await runInspectionAgent({ model, profile, prompt: 'Repeat inspection.', url: http.url, signal: new AbortController().signal });
    expect(calls).toBe(qaLimits(profile).steps);
    expect(result.steps).toHaveLength(calls);
  } finally { await http.close(); }
});

it('cancels in flight and rejects pre-cancelled requests without invoking a model', async () => {
  const http = await startHttpServer(fileURLToPath(new URL('../../', import.meta.url)), 0);
  const model = new MockLanguageModelV4({ doGenerate: async options => {
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(resolve, 2000);
      options.abortSignal?.addEventListener('abort', () => { clearTimeout(timer); reject(options.abortSignal?.reason); }, { once: true });
    });
    return { content: [], finishReason: { unified: 'stop', raw: undefined }, usage, warnings: [] };
  } });
  try {
    await expect(runInspectionAgent({ model, prompt: 'Wait.', url: http.url, timeoutMs: 100, signal: new AbortController().signal })).rejects.toThrow();
    expect(model.doGenerateCalls).toHaveLength(1);
    await expect(runInspectionAgent({ model, prompt: 'Already cancelled.', url: http.url, signal: AbortSignal.abort() })).rejects.toThrow();
    expect(model.doGenerateCalls).toHaveLength(1);
    expect(() => qaLimits('exercise', 0)).toThrow();
  } finally { await http.close(); }
});
