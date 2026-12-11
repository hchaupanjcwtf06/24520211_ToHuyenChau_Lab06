import { expect, it, vi } from 'vitest';
import { postMultipart } from '../src/http';
import { parseResponse } from '../src/http';
import { z } from 'zod/v4';
import { createFeedApi } from '../src/feed/api';

it('uses native FormData without manually setting Content-Type or boundary', async () => {
  const postData = new FormData();
  postData.append('avatar', new File(['synthetic'], 'avatar.png', { type: 'image/png' }));
  const fetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response('{}', { status: 200 }));
  await postMultipart('/api/v2/avatar', postData, 'synthetic-token', new AbortController().signal, fetcher);
  const request = fetcher.mock.calls[0]?.[1];
  expect(request?.body).toBe(postData);
  expect(new Headers(request?.headers).has('Content-Type')).toBe(false);
});

it.each([401, 500])('rejects HTTP %s even when body looks successful', async status => {
  const fetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response('[]', { status }));
  await expect(createFeedApi(fetcher)(new AbortController().signal)).rejects.toThrow();
  await expect(postMultipart('/avatar', new FormData(), 'synthetic', new AbortController().signal, fetcher)).rejects.toThrow();
});
it('rejects malformed JSON/schema and an absent token before sending', async () => {
  await expect(parseResponse(new Response('not-json'), z.object({ ok: z.boolean() }))).rejects.toThrow();
  await expect(parseResponse(new Response('{}'), z.object({ ok: z.boolean() }))).rejects.toThrow('dữ liệu không hợp lệ');
  const fetcher = vi.fn<typeof fetch>();
  await expect(postMultipart('/avatar', new FormData(), '', new AbortController().signal, fetcher)).rejects.toThrow('đăng nhập');
  expect(fetcher).not.toHaveBeenCalled();
});
it('passes AbortSignal and propagates cancellation', async () => {
  const controller = new AbortController(); controller.abort();
  const fetcher = vi.fn<typeof fetch>().mockImplementation(async (_url, init) => {
    expect(init?.signal).toBe(controller.signal);
    throw new DOMException('Aborted', 'AbortError');
  });
  await expect(createFeedApi(fetcher)(controller.signal)).rejects.toMatchObject({ name: 'AbortError' });
});
