import { fileURLToPath } from 'node:url';
import { createInterface } from 'node:readline/promises';
import { z } from 'zod/v4';
import { startHttpServer } from '../packages/mcp-audit-server/src/http.js';
import { configuredModel } from './agent.js';
import { PatchReview } from './patches.js';
import { QAProfile } from './limits.js';
import { runHealingAgent } from './healing.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const path = z.string().regex(/^(?:ex0|ex1|ex2)\/src\/[\w./-]+\.(?:ts|tsx|css)$/).parse(process.argv[2]);
const review = new PatchReview(root, new Set([path]));
const server = await startHttpServer(root, 0);
try {
  const result = await runHealingAgent({ model: configuredModel(process.env), review, url: server.url,
    prompt: `Audit ${path}. Read source first; propose a minimal exact diff only for a verified defect. Stop for human review before any write.`,
    signal: AbortSignal.timeout(30_000), profile: QAProfile.parse(process.env.QA_PROFILE ?? 'evaluated') });
  console.log(result.text);
  const Proposal = z.object({ id: z.uuid(), path: z.string(), diff: z.string(), digest: z.string() });
  const requests = result.content.filter(part => part.type === 'tool-approval-request');
  for (const step of result.steps) for (const output of step.toolResults) {
    if (output.toolName !== 'proposePatch') continue;
    const proposal = Proposal.parse(output.output);
    const requested = requests.some(request => {
      const input = z.strictObject({ id: z.uuid(), digest: z.string() }).safeParse(request.toolCall.input);
      return request.toolCall.toolName === 'applyPatch' && input.success
        && input.data.id === proposal.id && input.data.digest === proposal.digest;
    });
    if (!requested) { console.log('Proposal remains pending; no apply approval requested.'); continue; }
    console.log(`\nReview exact diff for ${proposal.path}:\n${proposal.diff}\nDigest: ${proposal.digest}`);
    if (!process.stdin.isTTY) { console.log('No interactive human reviewer; no files changed.'); continue; }
    const terminal = createInterface({ input: process.stdin, output: process.stdout });
    try {
      const answer = await terminal.question(`Type approve ${proposal.digest} to apply this exact patch; anything else rejects: `, { signal: AbortSignal.timeout(120_000) });
      const approved = answer === `approve ${proposal.digest}`;
      review.review(proposal.id, proposal.digest, approved);
      if (approved) { await review.apply({ id: proposal.id, digest: proposal.digest }); console.log('Applied exact reviewed patch. Run package checks before committing.'); }
      else console.log('Rejected; no files changed.');
    } finally { terminal.close(); }
  }
} catch { console.error('QA stopped or blocked. No automatic consent or secret logging.'); process.exitCode = 1; }
finally { await server.close(); }
