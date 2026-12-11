import { fileURLToPath } from 'node:url';
import { startHttpServer } from '../packages/mcp-audit-server/src/http.js';
import { probeGeminiMcp } from './gemini-mcp.js';
const server = await startHttpServer(fileURLToPath(new URL('../../', import.meta.url)), 0);
try {
  const result = await probeGeminiMcp(process.env, server.url);
  console.log(JSON.stringify(result));
} catch {
  console.error('Gemini MCP probe failed. Check local config/model access; credentials and provider payloads are not logged.');
  process.exitCode = 1;
} finally { await server.close(); }
