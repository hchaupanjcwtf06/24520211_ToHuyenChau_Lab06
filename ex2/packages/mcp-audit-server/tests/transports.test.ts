import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';
import { expect, it } from 'vitest';
import { startHttpServer } from '../src/http.js';
import { ProjectInfoSchema } from '../src/server.js';
import { InspectionSchema } from '../src/findings.js';

async function exercise(client: Client) {
  const { tools } = await client.listTools();
  expect(tools.map(tool => tool.name).sort()).toEqual(['audit_wcag_buttons', 'check_env_leaks', 'project_info', 'read_source']);
  for (const tool of tools) { expect(tool.inputSchema).toBeDefined(); expect(tool.outputSchema).toBeDefined(); }
  const info = await client.callTool({ name: 'project_info', arguments: {} });
  expect(ProjectInfoSchema.parse(info.structuredContent).name).toBe('protocol-fixture');
  const audit = await client.callTool({ name: 'audit_wcag_buttons', arguments: { path: 'defect.tsx' } });
  expect(InspectionSchema.parse(audit.structuredContent).findings[0]?.category).toBe('clickable_div');
  const denied = await client.callTool({ name: 'read_source', arguments: { path: '../outside.ts' } });
  expect(denied.isError).toBe(true);
  const source = await client.callTool({ name: 'read_source', arguments: { path: 'secret.ts' } });
  expect(JSON.stringify(source)).not.toContain('planted-test-private-value');
  expect((await client.callTool({ name: 'project_info', arguments: {} })).isError).not.toBe(true);
}
it.each(['stdio', 'http'])('initializes/lists/calls real %s transport with validated outputs and recoverable errors', async kind => {
  const root = await mkdtemp(join(tmpdir(), 'lab06-protocol-'));
  await writeFile(join(root, 'package.json'), JSON.stringify({ name: 'protocol-fixture' }));
  await writeFile(join(root, 'defect.tsx'), '<div onClick={() => {}}>Defect</div>');
  await writeFile(join(root, 'secret.ts'), 'const api_secret="planted-test-private-value";');
  const client = new Client({ name: 'lab06-test', version: '1.0.0' });
  const http = kind === 'http' ? await startHttpServer(root, 0) : null;
  try {
    const transport = http ? new StreamableHTTPClientTransport(new URL(http.url))
      : new StdioClientTransport({ command: process.execPath,
        args: [fileURLToPath(new URL('../dist/stdio.js', import.meta.url))], env: { MCP_REPO_ROOT: root }, stderr: 'pipe' });
    await client.connect(transport);
    await exercise(client);
  } finally {
    await client.close(); await http?.close();
    if (!resolve(root).startsWith(resolve(tmpdir()) + sep)) throw new Error('Unsafe cleanup');
    await rm(root, { recursive: true, force: true });
  }
}, 15_000);
