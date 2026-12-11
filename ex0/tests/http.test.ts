import { expect, it, vi } from 'vitest';
import { postMultipart } from '../src/http';

it('uses native FormData without manually setting Content-Type or boundary', async () => {
  const postData = new FormData();
  postData.append('avatar', new File(['synthetic'], 'avatar.png', { type: 'image/png' }));
  const fetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response('{}', { status: 200 }));
  await postMultipart('/api/v2/avatar', postData, 'synthetic-token', new AbortController().signal, fetcher);
  const request = fetcher.mock.calls[0]?.[1];
  expect(request?.body).toBe(postData);
  expect(new Headers(request?.headers).has('Content-Type')).toBe(false);
});
