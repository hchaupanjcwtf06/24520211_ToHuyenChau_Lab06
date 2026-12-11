import { StrictMode } from 'react';
import { act, renderHook, waitFor } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { createPusherFeed } from '../src/feed/pusher';
import { useSocialFeed } from '../src/feed/useSocialFeed';

it('cleans channels and sockets across StrictMode without reconnecting on posts', async () => {
  let live = 0;
  let receive: (value: unknown) => void = () => {};
  const unbind = vi.fn();
  const unsubscribe = vi.fn();
  const disconnect = vi.fn(() => { live--; });
  const factory = vi.fn(() => {
    live++;
    return { subscribe: vi.fn(() => ({ bind: (_event: string, callback: typeof receive) => { receive = callback; },
      unbind_all: unbind })), unsubscribe, disconnect };
  });
  const fetcher = vi.fn<typeof fetch>().mockImplementation(async () => new Response('[]'));
  const services = createPusherFeed({ ...import.meta.env, VITE_PUSHER_KEY: 'synthetic', VITE_PUSHER_CLUSTER: 'ap1' }, factory, fetcher);
  const view = renderHook(() => useSocialFeed(services), { wrapper: StrictMode });
  await waitFor(() => expect(view.result.current.loading).toBe(false));
  expect(live).toBe(1);
  const connections = factory.mock.calls.length;
  act(() => receive({ _id: 'new', authorUid: 'uid', username: 'Chau', caption: 'Hello',
    mediaUrl: 'https://cdn.example.test/image.png', createdAt: '2026-12-11T00:00:00Z' }));
  expect(factory).toHaveBeenCalledTimes(connections);
  view.unmount();
  expect(live).toBe(0);
  expect(unbind).toHaveBeenCalledTimes(connections);
  expect(unsubscribe).toHaveBeenLastCalledWith('posts');
  expect(disconnect).toHaveBeenCalledTimes(connections);
  for (const call of fetcher.mock.calls) expect(call[1]?.signal?.aborted).toBe(true);
});
