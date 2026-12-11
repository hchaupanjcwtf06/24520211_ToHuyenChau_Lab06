import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve, sep } from 'node:path';
import { Client, InMemoryTransport } from '@modelcontextprotocol/client';
import { expect, it } from 'vitest';
import { createAuditServer, ProjectInfoSchema } from '../src/server.js';

it('exposes deterministic input/output schemas and structured output through a real MCP client', async () => {
  const root = await mkdtemp(join(tmpdir(), 'lab06-mcp-'));
  await writeFile(join(root, 'package.json'), JSON.stringify({ name: 'fixture', workspaces: ['web'] }));
  const server = createAuditServer(root), client = new Client({ name: 'test', version: '1.0.0' });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  try {
    await server.connect(serverTransport); await client.connect(clientTransport);
    const { tools } = await client.listTools();
    const tool = tools.find(item => item.name === 'project_info');
    expect(tool?.inputSchema).toBeDefined(); expect(tool?.outputSchema).toBeDefined();
    expect(tool?.annotations?.readOnlyHint).toBe(true);
    const result = await client.callTool({ name: 'project_info', arguments: {} });
    expect(ProjectInfoSchema.parse(result.structuredContent)).toEqual({ name: 'fixture', workspaces: ['web'], readOnly: true });
    const invalid = await client.callTool({ name: 'project_info', arguments: { unknown: true } });
    expect(invalid.isError).toBe(true);
    const missing = await client.callTool({ name: 'read_source', arguments: { path: 'missing.ts' } });
    expect(missing.isError).toBe(true);
    expect(JSON.stringify(missing)).not.toContain(root);
    const recovery = await client.callTool({ name: 'project_info', arguments: {} });
    expect(recovery.isError).not.toBe(true);
  } finally {
    await client.close(); await server.close();
    if (!resolve(root).startsWith(resolve(tmpdir()) + sep)) throw new Error('Unsafe fixture cleanup');
    await rm(root, { recursive: true, force: true });
  }
});
