import { createServer } from 'node:http';
import { createMcpHandler } from '@modelcontextprotocol/server';
import { toNodeHandler } from '@modelcontextprotocol/node';
import { createAuditServer } from './server.js';

export const ALLOWED_ORIGINS = ['http://127.0.0.1:5173', 'http://127.0.0.1:5174', 'http://127.0.0.1:3333'] as const;
export async function startHttpServer(root: string, port = 3333, origins: readonly string[] = ALLOWED_ORIGINS) {
  const handler = createMcpHandler(() => createAuditServer(root));
  const node = toNodeHandler(handler, { maxRequestBodySize: 32 * 1024 });
  const server = createServer((req, res) => {
    const address = server.address();
    const host = typeof address === 'object' && address ? `127.0.0.1:${address.port}` : '';
    // Missing Origin is permitted for local non-browser MCP clients; explicit Origin must match exactly.
    if (req.headers.host !== host || (req.headers.origin !== undefined && !origins.includes(req.headers.origin))) {
      res.writeHead(403, { 'Content-Type': 'application/json' }); res.end('{"error":"Forbidden host or origin."}'); return;
    }
    if (req.url !== '/mcp') { res.writeHead(404); res.end(); return; }
    if (Number(req.headers['content-length'] ?? 0) > 32 * 1024) { res.writeHead(413); res.end(); return; }
    if (!req.method) { res.writeHead(400); res.end(); return; }
    const incoming = { method: req.method, url: req.url, headers: req.headers,
      [Symbol.asyncIterator]: () => req[Symbol.asyncIterator]() };
    void node(incoming, res).catch(() => {
      if (!res.headersSent) { res.writeHead(500, { 'Content-Type': 'application/json' }); res.end('{"error":"MCP request failed."}'); }
      else res.destroy();
    });
  });
  try { await new Promise<void>((resolve, reject) => { server.once('error', reject); server.listen(port, '127.0.0.1', resolve); }); }
  catch (error) { await handler.close(); throw error; }
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Expected loopback TCP address.');
  return { url: `http://127.0.0.1:${address.port}/mcp`,
    async close() {
      await handler.close(); server.closeAllConnections();
      await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
    } };
}
