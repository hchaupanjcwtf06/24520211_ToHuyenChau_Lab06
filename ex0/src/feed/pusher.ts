import Pusher from 'pusher-js';
import { createFeedApi } from './api';
import type { FeedServices } from './useSocialFeed';

interface FeedClient {
  subscribe: (name: string) => { bind: (event: string, handler: (payload: unknown) => void) => void; unbind_all: () => void };
  unsubscribe: (name: string) => void;
  disconnect: () => void;
}
type ClientFactory = (key: string, options: { cluster: string; forceTLS: boolean }) => FeedClient;

export function createPusherFeed(env: ImportMetaEnv = import.meta.env,
  factory: ClientFactory = (key, options) => new Pusher(key, options), fetcher: typeof fetch = fetch): FeedServices {
  const load = createFeedApi(fetcher);
  const key = env.VITE_PUSHER_KEY?.trim();
  const cluster = env.VITE_PUSHER_CLUSTER?.trim();
  if (!key || !cluster) return { load };
  return {
    load,
    subscribe(onPost) {
      const client = factory(key, { cluster, forceTLS: true });
      const channel = client.subscribe('posts');
      channel.bind('inserted', onPost);
      return () => { channel.unbind_all(); client.unsubscribe('posts'); client.disconnect(); };
    },
  };
}
