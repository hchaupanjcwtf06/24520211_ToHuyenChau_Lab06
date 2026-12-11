import { mkdtemp, writeFile, symlink, rm, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve, sep } from 'node:path';
import { expect, it } from 'vitest';
import { Workspace, redact, MAX_FILE_BYTES } from '../src/workspace.js';

it('rejects traversal, absolute paths, secret files, large/binary files and symlink escapes', async () => {
  const fixture = await mkdtemp(join(tmpdir(), 'lab06-boundary-')), root = join(fixture, 'repo'); await mkdir(root);
  try {
    const workspace = new Workspace(root);
    await writeFile(join(root, 'safe.ts'), 'export const safe = true;');
    await writeFile(join(root, 'large.ts'), Buffer.alloc(MAX_FILE_BYTES + 1, 65));
    await writeFile(join(root, 'binary.ts'), Buffer.from([0, 1]));
    await writeFile(join(fixture, 'outside.ts'), 'outside');
    await symlink(fixture, join(root, 'escape'), process.platform === 'win32' ? 'junction' : 'dir');
    expect(await workspace.read('safe.ts')).toContain('safe');
    for (const path of ['../outside.ts', join(fixture, 'outside.ts'), '.env', 'escape/outside.ts', 'large.ts', 'binary.ts']) {
      await expect(workspace.read(path)).rejects.toThrow();
    }
    expect(redact('const api_secret="synthetic-sensitive-value";')).not.toContain('synthetic-sensitive-value');
  } finally {
    if (!resolve(fixture).startsWith(resolve(tmpdir()) + sep)) throw new Error('Unsafe cleanup');
    await rm(fixture, { recursive: true, force: true });
  }
});
