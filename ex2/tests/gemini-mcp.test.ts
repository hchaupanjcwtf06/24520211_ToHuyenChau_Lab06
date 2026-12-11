import { fileURLToPath } from 'node:url';
import { expect, it } from 'vitest';
import { startHttpServer } from '../packages/mcp-audit-server/src/http.js';
import { geminiMcpSession } from '../src/gemini-mcp.js';
it('uses the supported GenAI CallableTool interface with actual v2 MCP HTTP tools', async () => {
  const http = await startHttpServer(fileURLToPath(new URL('../../', import.meta.url)), 0);
  const session = await geminiMcpSession(http.url, AbortSignal.timeout(10_000));
  try {
    expect((await session.callable.tool()).functionDeclarations?.map(tool => tool.name)).toContain('project_info');
    const parts = await session.callable.callTool([{ name: 'project_info', args: {} }]);
    expect(JSON.stringify(parts)).toContain('lab06-24520211');
    await expect(session.callable.callTool([{ name: 'shell', args: {} }])).rejects.toThrow('not allowed');
  } finally { await session.close(); await http.close(); }
});
