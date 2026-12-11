import { createServer } from 'node:http';
import { expect, it } from 'vitest';
import { inspectDiagnostics } from '../src/devtools-inspection.js';

it('returns actual Chrome DevTools MCP timing, console and network data without inventing INP', async () => {
  const server = createServer((req, res) => {
    if (req.url === '/data') { res.setHeader('Content-Type', 'application/json'); res.end('{"fixture":true}'); return; }
    res.setHeader('Content-Type', 'text/html');
    res.end('<!doctype html><title>Diagnostic fixture</title><h1>Real diagnostic fixture</h1><script>console.error("Planted diagnostic error");fetch("/data")</script>');
  });
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Expected local server.');
  const url = `http://127.0.0.1:${address.port}/`;
  try {
    const result = await inspectDiagnostics(url, new Set([url]));
    expect(result.console).toContain('Planted diagnostic error');
    expect(result.network).toContain('/data');
    expect(result.metrics).toMatch(/"lcpMs":\s*(?:\d|null)/);
    if (result.metrics.includes('"lcpMs":null')) expect(result.metrics).toContain('Unavailable: no LCP entry');
    expect(result.metrics).toContain('"inpMs":null');
    expect(result.metrics).toContain('transferBytes');
  } finally { server.closeAllConnections(); await new Promise<void>(resolve => server.close(() => resolve())); }
}, 30_000);
