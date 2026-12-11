import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve, sep } from 'node:path';
import { execFileSync } from 'node:child_process';
import { expect, it } from 'vitest';
import { Workspace } from '../src/workspace.js';
import { checkEnvLeaks } from '../src/env-audit.js';

it('finds synthetic planted secrets and unignored env without echoing their values or flagging public config', async () => {
  const root = await mkdtemp(join(tmpdir(), 'lab06-env-'));
  try {
    execFileSync('git', ['init', root], { stdio: 'ignore' });
    const planted = 'planted-test-value-123456789';
    await writeFile(join(root, 'source.ts'), `const api_secret = '${planted}';\nconst VITE_FIREBASE_API_KEY = 'public-web-config';`);
    await writeFile(join(root, '.env'), 'PRIVATE_VALUE=never-read-this-content');
    const result = await checkEnvLeaks(new Workspace(root));
    expect(result.findings).toEqual(expect.arrayContaining([
      { path: 'source.ts', line: 1, category: 'secret_literal' }, { path: '.env', line: 1, category: 'env_unignored' },
    ]));
    expect(result.findings.some(item => item.line === 2 && item.category === 'secret_literal')).toBe(false);
    expect(JSON.stringify(result)).not.toContain(planted);
    expect(JSON.stringify(result)).not.toContain('never-read-this-content');
  } finally {
    if (!resolve(root).startsWith(resolve(tmpdir()) + sep)) throw new Error('Unsafe cleanup');
    await rm(root, { recursive: true, force: true });
  }
});
