import { useCallback, useEffect, useState } from 'react';
import { parsePostEvent } from './schema';
import type { Post } from './schema';

export interface FeedServices {
  load: (signal: AbortSignal) => Promise<Post[]>;
  subscribe?: (onPost: (payload: unknown) => void) => () => void;
}

export function prependUnique(posts: Post[], post: Post) {
  return posts.some(existing => existing._id === post._id) ? posts : [post, ...posts];
}
export function mergeSnapshot(current: Post[], snapshot: Post[]) {
  const ids = new Set(current.map(post => post._id));
  const missing = snapshot.filter(post => !ids.has(post._id) && !!ids.add(post._id));
  return missing.length ? [...current, ...missing] : current;
}

export function useSocialFeed(services: FeedServices) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const insert = useCallback((payload: unknown) => {
    const post = parsePostEvent(payload);
    if (post) setPosts(previous => prependUnique(previous, post));
  }, []);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const stop = services.subscribe?.(payload => { if (active) insert(payload); });
    services.load(controller.signal).then(snapshot => {
      if (active) { setPosts(previous => mergeSnapshot(previous, snapshot)); setLoading(false); }
    }).catch(() => {
      if (active && !controller.signal.aborted) { setError('Không thể tải bảng tin. Kiểm tra API rồi tải lại trang.'); setLoading(false); }
    });
    return () => { active = false; controller.abort(); stop?.(); };
  }, [services, insert]);
  return { posts, loading, error, insert };
}
