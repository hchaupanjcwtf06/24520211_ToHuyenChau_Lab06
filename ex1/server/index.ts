import { createApp } from './app';
import { connectDatabase, disconnectDatabase } from './database';
import { createFirebaseVerifier } from './auth';
import { createStorage } from './storage';
import { mongoPosts } from './posts';
import { createPublisher } from './publisher';
import { createApiRoutes } from './routes';

async function start() {
  const verify = createFirebaseVerifier(process.env), storage = createStorage(process.env);
  const publish = createPublisher(process.env);
  await connectDatabase(process.env.MONGODB_URI ?? '');
  const app = createApp({ routes: createApiRoutes(verify, storage, mongoPosts, publish) });
  const port = Number(process.env.PORT ?? 3006);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid PORT.');
  const server = app.listen(port, '127.0.0.1', () => console.info(`Lab06 API listening on loopback port ${port}.`));
  function shutdown() { server.close(() => { void disconnectDatabase().finally(() => process.exit(0)); }); }
  process.once('SIGTERM', shutdown); process.once('SIGINT', shutdown);
}
start().catch(async () => { console.error('API startup failed. Check local server configuration and services.'); await disconnectDatabase(); process.exitCode = 1; });
