import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { defineConfig } from '@playwright/test';
export default defineConfig({ testDir: './tests/e2e', fullyParallel: false, workers: 1, retries: 0,
  timeout: 30_000, expect: { timeout: 5000 }, reporter: 'list',
  outputDir: join(tmpdir(), 'lab06-e2e-results'),
  use: { baseURL: 'http://127.0.0.1:5175', headless: true, screenshot: 'off', video: 'off', trace: 'off',
    ...(process.env.PLAYWRIGHT_CHANNEL === 'chrome' ? { channel: 'chrome' } : {}) },
  webServer: { command: 'npm run serve:fixture -w ex3', cwd: fileURLToPath(new URL('../', import.meta.url)),
    url: 'http://127.0.0.1:5175', reuseExistingServer: false, timeout: 30_000 } });
