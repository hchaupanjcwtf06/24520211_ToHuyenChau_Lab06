import { act, renderHook, waitFor } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { prependUnique, useSocialFeed } from '../src/feed/useSocialFeed';
import type { Post } from '../src/feed/schema';

const post: Post = { _id: 'new', authorUid: 'user', username: 'Chau', caption: 'Hello',
  mediaUrl: 'https://cdn.example.test/photo.png', createdAt: '2026-12-11T00:00:00Z' };
it('retains live delta against a late initial GET and never refetches on events', async () => {
  let receive: (payload: unknown) => void = () => {};
  let resolve: (posts: Post[]) => void = () => {};
  const stop = vi.fn();
  const services = {
    load: vi.fn(() => new Promise<Post[]>(done => { resolve = done; })),
    subscribe: vi.fn((callback: typeof receive) => { receive = callback; return stop; }),
  };
  const view = renderHook(() => useSocialFeed(services));
  act(() => { receive(post); receive(post); receive({ invalid: true }); });
  await act(async () => { resolve([{ ...post, _id: 'old' }, post]); });
  await waitFor(() => expect(view.result.current.loading).toBe(false));
  expect(view.result.current.posts.map(item => item._id)).toEqual(['new', 'old']);
  expect(services.load).toHaveBeenCalledOnce();
  const previous = view.result.current.posts;
  act(() => receive(post));
  expect(view.result.current.posts).toBe(previous);
  expect(prependUnique(previous, post)).toBe(previous);
  view.unmount();
  expect(stop).toHaveBeenCalledOnce();
});

it('handles repeated/out-of-order deltas and ignores delivery after cleanup', async () => {
  let receive: (payload: unknown) => void = () => {};
  const services = { load: vi.fn(async () => [] as Post[]),
    subscribe: (listener: typeof receive) => { receive = listener; return vi.fn(); } };
  const view = renderHook(() => useSocialFeed(services));
  await waitFor(() => expect(view.result.current.loading).toBe(false));
  act(() => {
    receive(post);
    receive({ ...post, _id: 'older-arrival', createdAt: '2026-12-10T00:00:00Z' });
    receive(post); receive(null);
  });
  expect(view.result.current.posts.map(item => item._id)).toEqual(['older-arrival', 'new']);
  expect(services.load).toHaveBeenCalledOnce();
  const snapshot = view.result.current.posts;
  view.unmount();
  act(() => receive({ ...post, _id: 'after-unmount' }));
  expect(view.result.current.posts).toBe(snapshot);
});

it('surfaces a failed initial request instead of pretending an empty API succeeded', async () => {
  const services = { load: vi.fn(async () => { throw new Error('synthetic 500'); }) };
  const view = renderHook(() => useSocialFeed(services));
  await waitFor(() => expect(view.result.current.loading).toBe(false));
  expect(view.result.current.error).toContain('Không thể tải bảng tin');
});
