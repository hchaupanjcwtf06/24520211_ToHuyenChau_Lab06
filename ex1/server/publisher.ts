import Pusher from 'pusher';
import type { Post } from '../../ex0/src/feed/schema';

export function createPublisher(env: NodeJS.ProcessEnv) {
  const appId = env.PUSHER_APP_ID, key = env.PUSHER_KEY, secret = env.PUSHER_SECRET, cluster = env.PUSHER_CLUSTER;
  if (!appId || !key || !secret || !cluster) throw new Error('Configure server PUSHER_APP_ID, KEY, SECRET and CLUSTER.');
  const client = new Pusher({ appId, key, secret, cluster, useTLS: true });
  return async (post: Post) => { await client.trigger('posts', 'inserted', post); };
}
