import { createHash, randomUUID } from 'node:crypto';
import { open, realpath, stat } from 'node:fs/promises';
import { applyPatch, parsePatch } from 'diff';
import { tool } from 'ai';
import { z } from 'zod/v4';
import { Workspace } from '../packages/mcp-audit-server/src/workspace.js';

const digest = (text: string) => createHash('sha256').update(text).digest('hex');
const ProposalInput = z.strictObject({ path: z.string().max(240), diff: z.string().min(1).max(32_768) });
const ApplyInput = z.strictObject({ id: z.uuid(), digest: z.string().regex(/^[a-f0-9]{64}$/) });
type Proposal = Readonly<{ id: string; path: string; diff: string; digest: string; expiresAt: number }>;
type Pending = { proposal: Proposal; original: string; replacement: string; approved: boolean };

// Trusted host owns this object. Neither review() nor the file system is exposed to a model.
export class PatchReview {
  #pending = new Map<string, Pending>();
  #workspace: Workspace;
  constructor(root: string, private readonly allowedPaths: ReadonlySet<string>, private readonly now = Date.now) {
    this.#workspace = new Workspace(root);
  }
  async propose(input: z.infer<typeof ProposalInput>): Promise<Proposal> {
    const { path, diff } = ProposalInput.parse(input);
    if (!this.allowedPaths.has(path) || !/^(?:ex0|ex1|ex2)\/src\/[\w./-]+\.(?:ts|tsx|css)$/.test(path)) throw new Error('Patch path is not approved by the host.');
    for (const [id, item] of this.#pending) if (item.proposal.expiresAt <= this.now()) this.#pending.delete(id);
    if (this.#pending.size >= 20) throw new Error('Too many pending reviews.');
    const patches = parsePatch(diff);
    const patch = patches[0];
    if (patches.length !== 1 || !patch || patch.oldFileName !== path || patch.newFileName !== path || patch.hunks.length === 0) throw new Error('Only one existing approved file may be patched.');
    const original = await this.#workspace.read(path);
    const replacement = applyPatch(original, patch, { fuzzFactor: 0 });
    if (replacement === false || replacement === original || Buffer.byteLength(replacement) > 256 * 1024) throw new Error('Patch does not apply exactly or exceeds bounds.');
    const proposal = Object.freeze({ id: randomUUID(), path, diff, digest: digest(`${path}\0${original}\0${diff}`), expiresAt: this.now() + 120_000 });
    this.#pending.set(proposal.id, { proposal, original, replacement, approved: false });
    return proposal;
  }
  review(id: string, exactDigest: string, approved: boolean) {
    const item = this.#pending.get(id);
    if (!item || item.proposal.digest !== exactDigest || item.proposal.expiresAt <= this.now()) throw new Error('Review is missing, stale or changed.');
    if (!approved) { this.#pending.delete(id); return; }
    item.approved = true;
  }
  async apply(input: z.infer<typeof ApplyInput>) {
    const { id, digest: exactDigest } = ApplyInput.parse(input);
    const item = this.#pending.get(id);
    if (!item?.approved || item.proposal.digest !== exactDigest || item.proposal.expiresAt <= this.now()) throw new Error('Exact human approval is required.');
    this.#pending.delete(id); // One-use capability, including when a later validation fails.
    const path = await this.#workspace.path(item.proposal.path);
    const file = await open(path, 'r+');
    try {
      const actual = await realpath(path), linked = await stat(path), opened = await file.stat();
      if (actual !== path || linked.ino !== opened.ino || linked.dev !== opened.dev || !opened.isFile()) throw new Error('Patch target changed.');
      const current = await file.readFile('utf8');
      if (current !== item.original) throw new Error('Source changed after proposal; request a new review.');
      // readFile advances the descriptor; explicit positioned write avoids appending.
      await file.write(item.replacement, 0, 'utf8');
      await file.truncate(Buffer.byteLength(item.replacement));
      return { applied: true, path: item.proposal.path, digest: exactDigest };
    } finally { await file.close(); }
  }
}
export function patchTools(review: PatchReview) {
  return {
    proposePatch: tool({ description: 'Propose one scoped diff for human review; never writes.', inputSchema: ProposalInput,
      execute: input => review.propose(input) }),
    applyPatch: tool({ description: 'Apply only the exact proposal separately approved by the human host.', inputSchema: ApplyInput,
      needsApproval: true, execute: input => review.apply(input) }),
  };
}
