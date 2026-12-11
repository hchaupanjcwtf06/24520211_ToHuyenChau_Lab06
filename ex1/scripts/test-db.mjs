import { spawn } from 'node:child_process';
import { mkdtemp, mkdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { createServer, connect } from 'node:net';
import { dirname, join, resolve, sep, basename } from 'node:path';
import { createRequire } from 'node:module';

const binary = process.env.MONGOD_BIN;
if (!binary) throw new Error('Set MONGOD_BIN in ignored ex1/.env to run real isolated MongoDB tests.');
const directory = await mkdtemp(join(tmpdir(), 'lab06-db-'));
const dbpath = join(directory, 'db'); await mkdir(dbpath);
const port = await new Promise((done, reject) => {
  const server = createServer(); server.on('error', reject);
  server.listen(0, '127.0.0.1', () => { const address = server.address(); server.close(() => done(address.port)); });
});
const mongo = spawn(binary, ['--dbpath', dbpath, '--port', String(port), '--bind_ip', '127.0.0.1', '--quiet', '--logpath', join(directory, 'mongod.log')], { stdio: 'ignore', windowsHide: true });
let spawnError;
mongo.on('error', error => { spawnError = error; });
try {
  let ready = false;
  for (let attempt = 0; attempt < 200; attempt++) {
    if (spawnError) throw spawnError;
    ready = await new Promise(done => { const socket = connect(port, '127.0.0.1'); socket.once('connect', () => { socket.destroy(); done(true); }); socket.once('error', () => { socket.destroy(); done(false); }); });
    if (ready) break;
    await new Promise(done => setTimeout(done, 50));
  }
  if (!ready) throw new Error('Isolated MongoDB did not start.');
  const require = createRequire(import.meta.url);
  const cli = join(dirname(require.resolve('vitest/package.json')), 'vitest.mjs');
  const tests = spawn(process.execPath, [cli, 'run', 'tests/database.integration.test.ts'], {
    stdio: 'inherit', env: { ...process.env, TEST_MONGODB_URI: `mongodb://127.0.0.1:${port}/lab06_isolated` }, windowsHide: true,
  });
  process.exitCode = await new Promise((done, reject) => { tests.on('error', reject); tests.on('exit', code => done(code ?? 1)); });
} finally {
  mongo.kill();
  if (mongo.exitCode === null) await new Promise(done => mongo.once('exit', done));
  const target = resolve(directory), base = resolve(tmpdir()) + sep;
  if (!target.startsWith(base) || !basename(target).startsWith('lab06-db-')) throw new Error('Unsafe cleanup target rejected.');
  await rm(target, { recursive: true, force: true });
}
