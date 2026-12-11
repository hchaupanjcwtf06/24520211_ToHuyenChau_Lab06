import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve, sep } from 'node:path';
import { createPatch } from 'diff';
import { expect, it } from 'vitest';
import { ToolLoopAgent, isStepCount } from 'ai';
import { MockLanguageModelV4 } from 'ai/test';
import { PatchReview, patchTools } from '../src/patches.js';
import { usage } from './model-fixture.js';

const path = 'ex0/src/Button.tsx', before = '<div onClick={save}>Save</div>\n', after = '<button type="button" onClick={save}>Save</button>\n';
export async function patchFixture(run: (root: string, review: PatchReview, advance: () => void) => Promise<void>) {
  const root = await mkdtemp(join(tmpdir(), 'lab06-review-'));
  let time = 0;
  try {
    await mkdir(join(root, 'ex0/src'), { recursive: true }); await writeFile(join(root, path), before);
    await run(root, new PatchReview(root, new Set([path]), () => time), () => { time += 120_001; });
  } finally {
    if (!resolve(root).startsWith(`${resolve(tmpdir())}${sep}`)) throw new Error('Unsafe cleanup target.');
    await rm(root, { recursive: true, force: true });
  }
}
export const proposalInput = { path, diff: createPatch(path, before, after) };

it('fails closed on pending, denied, changed, expired and stale-source approval; applies an exact approved patch once', async () => {
  await patchFixture(async (root, review, advance) => {
    const proposal = await review.propose(proposalInput);
    await expect(review.apply({ id: proposal.id, digest: proposal.digest })).rejects.toThrow('approval');
    expect(await readFile(join(root, path), 'utf8')).toBe(before);
    expect(() => review.review(proposal.id, '0'.repeat(64), true)).toThrow();
    review.review(proposal.id, proposal.digest, false);
    await expect(review.apply({ id: proposal.id, digest: proposal.digest })).rejects.toThrow();
    const expired = await review.propose(proposalInput); advance();
    expect(() => review.review(expired.id, expired.digest, true)).toThrow();
    const stale = await review.propose(proposalInput); review.review(stale.id, stale.digest, true);
    await writeFile(join(root, path), 'Changed by developer\n');
    await expect(review.apply({ id: stale.id, digest: stale.digest })).rejects.toThrow('Source changed');
    await writeFile(join(root, path), before);
    const exact = await review.propose(proposalInput); review.review(exact.id, exact.digest, true);
    await review.apply({ id: exact.id, digest: exact.digest });
    expect(await readFile(join(root, path), 'utf8')).toBe(after);
    await expect(review.apply({ id: exact.id, digest: exact.digest })).rejects.toThrow();
    await expect(review.propose({ ...proposalInput, path: '../outside.ts' })).rejects.toThrow();
    await expect(review.propose({ ...proposalInput, diff: proposalInput.diff.replaceAll(path, 'ex1/src/other.ts') })).rejects.toThrow();
  });
});

it('actual SDK approval stops before execute; direct execute still cannot bypass human review', async () => {
  await patchFixture(async (root, review) => {
    const proposal = await review.propose(proposalInput);
    const tools = patchTools(review);
    const model = new MockLanguageModelV4({ doGenerate: async () => ({ content: [{ type: 'tool-call', toolCallId: 'write-1', toolName: 'applyPatch', input: JSON.stringify({ id: proposal.id, digest: proposal.digest }) }],
      finishReason: { unified: 'tool-calls', raw: undefined }, usage, warnings: [] }) });
    const result = await new ToolLoopAgent({ model, tools, stopWhen: isStepCount(1), maxRetries: 0 }).generate({ prompt: 'Apply proposal.' });
    expect(result.content.some(part => part.type === 'tool-approval-request')).toBe(true);
    expect(await readFile(join(root, path), 'utf8')).toBe(before);
    await expect(review.apply({ id: proposal.id, digest: proposal.digest })).rejects.toThrow('approval');
    expect(Object.keys(tools)).toEqual(['proposePatch', 'applyPatch']);
  });
});
