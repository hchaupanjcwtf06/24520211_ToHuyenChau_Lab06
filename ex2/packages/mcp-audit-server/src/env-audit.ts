import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import type { Workspace } from './workspace.js';
import type { Finding } from './findings.js';
const execute = promisify(execFile);

export async function checkEnvLeaks(workspace: Workspace) {
  const findings: Finding[] = [], files = await workspace.files();
  let scannedFiles = 0;
  for (const path of files) {
    let source: string;
    try { source = await workspace.read(path); } catch { continue; }
    scannedFiles++;
    for (const [index, line] of source.split(/\r?\n/).entries()) {
      const secret = line.match(/(?:api[_-]?secret|client[_-]?secret|private[_-]?key|password|access[_-]?token|secret[_-]?access[_-]?key)\s*['"]?\s*[:=]\s*['"]([^'"]+)['"]/i)?.[1];
      if (secret && !/synthetic|fixture|replace|example|REDACTED/i.test(secret)) findings.push({ path, line: index + 1, category: 'secret_literal' });
      if (/https?:\/\/[^\s'"]+\.herokuapp\.com/i.test(line)) findings.push({ path, line: index + 1, category: 'legacy_endpoint' });
      if (findings.length >= 490) break;
    }
    if (findings.length >= 490) break;
  }
  const limitations = ['Static heuristic audit; findings contain locations/categories only. No credential values or .env content is returned.'];
  try {
    const tracked = new Set((await execute('git', ['-C', workspace.root, 'ls-files', '-z'], { maxBuffer: 128 * 1024 })).stdout.split('\0'));
    for (const path of await workspace.envFiles()) {
      if (tracked.has(path)) findings.push({ path, line: 1, category: 'env_tracked' });
      try { await execute('git', ['-C', workspace.root, 'check-ignore', '-q', '--', path]); }
      catch { findings.push({ path, line: 1, category: 'env_unignored' }); }
    }
  } catch { limitations.push('Git tracking/ignore checks unavailable for this workspace.'); }
  return { findings: findings.slice(0, 500), scannedFiles, limitations };
}
