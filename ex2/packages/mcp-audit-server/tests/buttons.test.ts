import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve, sep } from 'node:path';
import { expect, it } from 'vitest';
import { Workspace } from '../src/workspace.js';
import { auditButtons } from '../src/button-audit.js';

it('parses actual JSX syntax and reports fixture violations with lines while accepting semantic buttons', async () => {
  const root = await mkdtemp(join(tmpdir(), 'lab06-buttons-'));
  try {
    await writeFile(join(root, 'fixture.tsx'), '<><div onClick={() => {}}>Go</div>\n<button><svg /></button>\n<button aria-label="Save"><svg /></button>\n<button data-toggle>Like</button></>');
    const result = await auditButtons(new Workspace(root), 'fixture.tsx');
    expect(result.findings).toEqual([
      { path: 'fixture.tsx', line: 1, category: 'clickable_div' },
      { path: 'fixture.tsx', line: 2, category: 'button_name' },
      { path: 'fixture.tsx', line: 4, category: 'toggle_state' },
    ]);
    expect(result.limitations[0]).toContain('not a WCAG');
  } finally {
    if (!resolve(root).startsWith(resolve(tmpdir()) + sep)) throw new Error('Unsafe cleanup');
    await rm(root, { recursive: true, force: true });
  }
});
