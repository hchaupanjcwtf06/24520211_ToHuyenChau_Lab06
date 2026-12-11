import { fileURLToPath } from 'node:url';
import { startHttpServer } from './http.js';
try {
  const root = process.env.MCP_REPO_ROOT ?? fileURLToPath(new URL('../../../../', import.meta.url));
  const server = await startHttpServer(root, Number(process.env.MCP_PORT ?? 3333));
  console.error('Local MCP HTTP endpoint is ready.');
  const shutdown = () => { void server.close().finally(() => process.exit(0)); };
  process.once('SIGINT', shutdown); process.once('SIGTERM', shutdown);
} catch { console.error('Local MCP HTTP startup failed.'); process.exitCode = 1; }
