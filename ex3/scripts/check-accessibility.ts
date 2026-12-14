import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import { chromium } from '@playwright/test';
import { launch } from 'chrome-launcher';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { z } from 'zod/v4';

const server = await createServer({ configFile: fileURLToPath(new URL('../vite.config.ts', import.meta.url)), server: { port: 0 },
  plugins: [{ name: 'controlled-a11y-feed', configureServer(vite) {
    vite.middlewares.use('/api/v2/posts', (_req, res) => { res.setHeader('Content-Type', 'application/json'); res.end('[]'); });
  } }] });
await server.listen();
let chrome: Awaited<ReturnType<typeof launch>> | undefined;
try {
  const address = server.httpServer?.address();
  if (!address || typeof address === 'string') throw new Error('Missing fixture server address.');
  // Ubuntu GitHub runners restrict the user namespaces needed by downloaded
  // Chromium's sandbox. This isolated CI browser only audits our local fixture.
  const chromeFlags = ['--headless'];
  if (process.platform === 'linux' && process.env.GITHUB_ACTIONS === 'true') chromeFlags.push('--no-sandbox');
  chrome = await launch({ chromePath: chromium.executablePath(), chromeFlags });
  // Use the supported CLI process boundary: Lighthouse's optional library types
  // currently fail strict library checking. Our host stays strict and validates JSON.
  const require = createRequire(import.meta.url);
  const cli = join(dirname(require.resolve('lighthouse/package.json')), 'cli/index.js');
  const { stdout } = await promisify(execFile)(process.execPath, [cli, `http://127.0.0.1:${address.port}/`,
    `--port=${chrome.port}`, '--only-categories=accessibility', '--output=json', '--output-path=stdout', '--quiet',
    '--disable-full-page-screenshot', '--no-save-assets'], { timeout: 60_000, maxBuffer: 8 * 1024 * 1024, windowsHide: true });
  const result = z.object({ categories: z.object({ accessibility: z.object({ score: z.number().min(0).max(1) }) }),
    audits: z.record(z.string(), z.object({ id: z.string(), score: z.number().nullable() })) }).parse(JSON.parse(stdout));
  const score = result.categories.accessibility.score;
  const failedAudits = Object.values(result.audits).filter(audit => audit.score === 0).map(audit => audit.id);
  console.log(JSON.stringify({ route: 'controlled signed-out App', accessibilityScore: score * 100, failedAudits,
    limitation: 'Automated route check only; not full WCAG compliance. No report/assets are written.' }));
  if (score < 0.95) process.exitCode = 1;
} finally { await chrome?.kill(); await server.close(); }
