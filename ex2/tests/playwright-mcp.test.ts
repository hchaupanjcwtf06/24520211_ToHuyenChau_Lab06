import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import { expect, it } from 'vitest';
import { approvedPage, inspectAccessibility } from '../src/playwright-inspection.js';

it('reads real app roles and identifies an unnamed fixture button through actual Playwright MCP', async () => {
  const vite = await createServer({ configFile: false, envFile: false, root: fileURLToPath(new URL('./browser/', import.meta.url)),
    server: { host: '127.0.0.1', port: 0, fs: { allow: [fileURLToPath(new URL('../../', import.meta.url))] } } });
  await vite.listen();
  const address = vite.httpServer?.address();
  if (!address || typeof address === 'string') throw new Error('Expected fixture HTTP server.');
  const origin = `http://127.0.0.1:${address.port}`;
  const routes = new Set([`${origin}/`, `${origin}/defect`]);
  try {
    const clean = await inspectAccessibility(`${origin}/`, routes);
    expect(clean).toContain('heading "Góc nhìn chung."');
    expect(clean).toContain('button "Đăng nhập"');
    expect(clean).not.toMatch(/- button \[ref=/);
    const defect = await inspectAccessibility(`${origin}/defect`, routes);
    expect(defect).toMatch(/- button \[ref=/);
    expect(() => approvedPage('https://example.com/', routes)).toThrow();
  } finally { await vite.close(); }
}, 45_000);
