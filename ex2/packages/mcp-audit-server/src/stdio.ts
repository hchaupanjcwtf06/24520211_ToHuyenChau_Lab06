import { StdioServerTransport } from '@modelcontextprotocol/server/stdio';
import { fileURLToPath } from 'node:url';
import { createAuditServer } from './server.js';

const root = process.env.MCP_REPO_ROOT ?? fileURLToPath(new URL('../../../../', import.meta.url));
try {
  const server = createAuditServer(root);
  await server.connect(new StdioServerTransport());
  const shutdown = () => { void server.close().finally(() => process.exit(0)); };
  process.once('SIGTERM', shutdown); process.once('SIGINT', shutdown);
  process.stdin.once('end', () => { void server.close(); });
} catch { console.error('MCP stdio startup failed. Check the absolute repository root.'); process.exitCode = 1; }
