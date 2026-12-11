import { realpathSync } from 'node:fs';
import { open, readdir, realpath } from 'node:fs/promises';
import { isAbsolute, join, relative, resolve, sep } from 'node:path';

const excluded = new Set(['node_modules', '.git', 'dist', 'build', 'coverage', '.local-data', '.secrets',
  'lab05_24520211', 'playwright-report', 'test-results']);
export const MAX_FILE_BYTES = 256 * 1024;
export function isSensitive(path: string) {
  return path.split(/[\\/]/).some(part => excluded.has(part.toLowerCase())
    || (/^\.env(?:\.|$)/i.test(part) && part !== '.env.example')
    || /\.(?:pem|key|p12|pfx)$/i.test(part) || /(?:service.?account|credentials)/i.test(part));
}
export function redact(text: string) {
  return text.replace(/-----BEGIN [^-]*PRIVATE KEY-----[\s\S]*?-----END [^-]*PRIVATE KEY-----/g, '[REDACTED PRIVATE KEY]')
    .replace(/((?:api[_-]?secret|private[_-]?key|password|access[_-]?token|secret[_-]?access[_-]?key)\s*['"]?\s*[:=]\s*['"])[^'"]+(['"])/gi, '$1[REDACTED]$2')
    .replace(/\b(?:AKIA[0-9A-Z]{16}|gh[pousr]_[a-zA-Z0-9]{20,}|eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)\b/g, '[REDACTED TOKEN]');
}
export class Workspace {
  readonly root: string;
  constructor(root: string) {
    if (!isAbsolute(root)) throw new Error('An explicit absolute repository root is required.');
    this.root = realpathSync(root);
  }
  async path(input: string) {
    if (isAbsolute(input) || input.includes(':') || input.includes('\0') || input.split(/[\\/]/).includes('..') || isSensitive(input)) throw new Error('Path is not permitted.');
    const actual = await realpath(resolve(this.root, input));
    const within = relative(this.root, actual);
    if (isAbsolute(within) || within === '..' || within.startsWith(`..${sep}`) || isSensitive(within)) throw new Error('Path escapes the permitted repository.');
    return actual;
  }
  async read(input: string) {
    const path = await this.path(input), file = await open(path, 'r');
    try {
      const stat = await file.stat();
      if (!stat.isFile() || stat.size > MAX_FILE_BYTES) throw new Error('Only bounded text files are permitted.');
      const buffer = Buffer.alloc(MAX_FILE_BYTES + 1);
      const { bytesRead } = await file.read(buffer, 0, buffer.length, 0);
      if (bytesRead > MAX_FILE_BYTES || buffer.subarray(0, bytesRead).includes(0)) throw new Error('Large or binary file rejected.');
      return buffer.subarray(0, bytesRead).toString('utf8');
    } finally { await file.close(); }
  }
  async files() {
    const found: string[] = [];
    const walk = async (directory: string) => {
      if (found.length >= 500) return;
      for (const entry of await readdir(join(this.root, directory), { withFileTypes: true })) {
        const path = join(directory, entry.name);
        if (entry.isSymbolicLink() || isSensitive(path)) continue;
        if (entry.isDirectory()) await walk(path);
        else if (entry.isFile() && /\.(?:tsx?|jsx?|mjs|cjs|json|md|html|css|ya?ml)$|(?:^|[\\/])\.gitignore$|\.env\.example$/i.test(path)
          && entry.name !== 'package-lock.json') found.push(path.replaceAll('\\', '/'));
        if (found.length >= 500) break;
      }
    };
    await walk(''); return found.sort();
  }
  async envFiles() {
    const found: string[] = [];
    const walk = async (directory: string) => {
      for (const entry of await readdir(join(this.root, directory), { withFileTypes: true })) {
        if (found.length >= 100 || entry.isSymbolicLink()) continue;
        const path = join(directory, entry.name);
        if (entry.isDirectory() && !isSensitive(path)) await walk(path);
        if (entry.isFile() && /^\.env(?:\.|$)/i.test(entry.name) && entry.name !== '.env.example') found.push(path.replaceAll('\\', '/'));
      }
    };
    await walk(''); return found;
  }
}
