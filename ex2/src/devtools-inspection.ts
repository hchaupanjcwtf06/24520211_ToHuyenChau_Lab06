import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { readFile } from 'node:fs/promises';
import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';
import { z } from 'zod/v4';
import { approvedPage } from './playwright-inspection.js';

const Package = z.object({ bin: z.object({ 'chrome-devtools-mcp': z.string() }) });
const metricsScript = `async () => {
  const paints = [];
  const observer = new PerformanceObserver(list => paints.push(...list.getEntries()));
  observer.observe({ type: 'largest-contentful-paint', buffered: true });
  await new Promise(resolve => setTimeout(resolve, 150));
  observer.disconnect();
  const timing = entry => ({ url: entry.name, startMs: entry.startTime, durationMs: entry.duration,
    transferBytes: entry.transferSize, encodedBytes: entry.encodedBodySize });
  return { lcpMs: paints.at(-1)?.startTime ?? null,
    lcpStatus: paints.length ? 'Observed local lab LCP.' : 'Unavailable: no LCP entry observed in this headless session.', inpMs: null,
    inpStatus: 'Unavailable: no qualifying trusted user interactions were measured in this inspection.',
    navigation: performance.getEntriesByType('navigation').map(timing),
    resources: performance.getEntriesByType('resource').slice(0, 50).map(timing) };
}`;
export async function inspectDiagnostics(value: string, approved: ReadonlySet<string>) {
  const url = approvedPage(value, approved);
  const require = createRequire(import.meta.url);
  const packagePath = require.resolve('chrome-devtools-mcp/package.json');
  const config = Package.parse(JSON.parse(await readFile(packagePath, 'utf8')));
  const client = new Client({ name: 'lab06-diagnostics', version: '1.0.0' });
  const transport = new StdioClientTransport({ command: process.execPath, stderr: 'pipe', args: [join(dirname(packagePath), config.bin['chrome-devtools-mcp']),
    '--headless', '--isolated', '--no-usage-statistics', '--no-performance-crux', '--no-file-navigations', '--redact-network-headers',
    '--allowed-url-pattern', `${url.origin}/*`] });
  let pageId: number | undefined;
  async function call(name: string, args: Record<string, unknown>) {
    const result = await client.callTool({ name, arguments: args });
    if (result.isError) throw new Error(`Local diagnostics tool ${name} failed.`);
    return result.content.filter(item => item.type === 'text').map(item => item.text).join('\n');
  }
  try {
    await client.connect(transport);
    const pages = await call('new_page', { url: url.href });
    const match = /^(\d+): .* \[selected\]$/m.exec(pages);
    if (!match?.[1]) throw new Error('Diagnostics did not return a selected page ID.');
    pageId = Number(match[1]);
    const metrics = await call('evaluate_script', { pageId, function: metricsScript, waitForStableDom: false });
    const console = await call('list_console_messages', { pageId, types: ['error', 'warn'], pageSize: 50 });
    const network = await call('list_network_requests', { pageId, pageSize: 50 });
    return { metrics, console, network, limitations: 'Local lab timings, not CrUX or production percentiles. INP unavailable without measured interactions. No file trace, screenshot or recording is generated; CORS errors, if observed, appear in console/network.' };
  } finally {
    if (pageId !== undefined) await client.callTool({ name: 'close_page', arguments: { pageId } }).catch(() => undefined);
    await client.close(); await transport.close();
  }
}
