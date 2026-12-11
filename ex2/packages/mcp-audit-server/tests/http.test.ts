import { fileURLToPath } from 'node:url';
import { expect, it } from 'vitest';
import { startHttpServer } from '../src/http.js';

it('binds loopback and rejects invalid full Origin before handling protocol frames', async () => {
  const server = await startHttpServer(fileURLToPath(new URL('../../../../', import.meta.url)), 0);
  try {
    expect(new URL(server.url).hostname).toBe('127.0.0.1');
    const body = JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' });
    const bad = await fetch(server.url, { method: 'POST', headers: { Origin: 'https://evil.example.test', 'Content-Type': 'application/json' }, body });
    expect(bad.status).toBe(403);
    const allowed = await fetch(server.url, { method: 'POST', headers: {
      Origin: 'http://127.0.0.1:5174', 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' }, body });
    expect(allowed.status).toBe(200);
    expect(await allowed.text()).toContain('project_info');
  } finally { await server.close(); }
});
