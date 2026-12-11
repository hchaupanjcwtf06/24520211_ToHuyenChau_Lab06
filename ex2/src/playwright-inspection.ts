import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';

export function approvedPage(value: string, approved: ReadonlySet<string>) {
  const url = new URL(value);
  if (url.protocol !== 'http:' || url.hostname !== '127.0.0.1' || url.username || url.password || !approved.has(url.href)) throw new Error('Page is not an approved local route.');
  return url;
}
export async function inspectAccessibility(value: string, approved: ReadonlySet<string>) {
  const url = approvedPage(value, approved);
  const output = await mkdtemp(join(tmpdir(), 'lab06-browser-'));
  const require = createRequire(import.meta.url);
  const cli = join(dirname(require.resolve('@playwright/mcp/package.json')), 'cli.js');
  const client = new Client({ name: 'lab06-accessibility', version: '1.0.0' });
  const transport = new StdioClientTransport({ command: process.execPath, stderr: 'pipe', args: [cli,
    '--headless', '--isolated', '--browser', 'chrome', '--allowed-origins', url.origin,
    '--image-responses', 'omit', '--no-webmcp', '--output-dir', output, '--codegen', 'none'] });
  try {
    await client.connect(transport);
    const listed = await client.listTools();
    if (!listed.tools.some(tool => tool.name === 'browser_snapshot')) throw new Error('MCP snapshot capability unavailable.');
    const navigation = await client.callTool({ name: 'browser_navigate', arguments: { url: url.href } });
    if (navigation.isError) throw new Error('Local browser navigation failed.');
    const snapshot = await client.callTool({ name: 'browser_snapshot', arguments: {} });
    if (snapshot.isError) throw new Error('Accessibility snapshot failed.');
    return snapshot.content.filter(item => item.type === 'text').map(item => item.text).join('\n');
  } finally {
    await client.callTool({ name: 'browser_close', arguments: {} }).catch(() => undefined);
    await client.close(); await transport.close();
    // output is created by mkdtemp with a fixed OS-temp prefix; never a caller-supplied path.
    await rm(output, { recursive: true, force: true });
  }
}
