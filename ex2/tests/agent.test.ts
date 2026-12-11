import { fileURLToPath } from 'node:url';
import { expect, it } from 'vitest';
import { startHttpServer } from '../packages/mcp-audit-server/src/http.js';
import { configuredModel, runInspectionAgent } from '../src/agent.js';
import { inspectionModel } from './model-fixture.js';

it('uses a real MCP tool through the AI adapter with a controlled model and closes the client', async () => {
  const http = await startHttpServer(fileURLToPath(new URL('../../', import.meta.url)), 0);
  try {
    const model = inspectionModel();
    const result = await runInspectionAgent({ model, prompt: 'Inspect project_info once.', url: http.url, signal: new AbortController().signal });
    expect(result.steps[0]?.toolResults[0]?.toolName).toBe('project_info');
    expect(model.doGenerateCalls).toHaveLength(2);
  } finally { await http.close(); }
});
it('reports missing model credentials as a blocker without a network/model call', () => {
  expect(() => configuredModel({})).toThrow('BLOCKED');
});
