import { expect, it, vi } from 'vitest';
import { createUploadAction } from '../src/media/pipeline';
import type { putDirect } from '../src/media/direct';
import { signedFixture } from './fixtures';

const canonical = { _id: 'canonical-id', authorUid: 'canonical-user', username: 'Chau', caption: 'Hello',
  mediaUrl: signedFixture().publicUrl, createdAt: '2026-12-11T00:00:00Z' };
it('does not insert a late canonical response after the caller cancels during JSON parsing', async () => {
  const controller = new AbortController(), insert = vi.fn();
  const response = new Response(JSON.stringify(canonical), { status: 201 });
  vi.spyOn(response, 'json').mockImplementation(async () => { controller.abort(); return canonical; });
  const fetcher = vi.fn<typeof fetch>().mockResolvedValueOnce(new Response(JSON.stringify(signedFixture()))).mockResolvedValueOnce(response);
  const upload = createUploadAction(async () => 'synthetic', insert, { fetcher, transfer: vi.fn().mockResolvedValue(undefined) });
  await expect(upload(new File(['image'], 'image.png', { type: 'image/png' }), 'Hello', controller.signal, vi.fn())).rejects.toMatchObject({ name: 'AbortError' });
  expect(insert).not.toHaveBeenCalled();
});
it('posts only caption and issued URL after successful direct transfer and merges canonical response', async () => {
  const fetcher = vi.fn<typeof fetch>().mockResolvedValueOnce(new Response(JSON.stringify(signedFixture())))
    .mockResolvedValueOnce(new Response(JSON.stringify(canonical), { status: 201 }));
  const transfer = vi.fn<typeof putDirect>().mockResolvedValue(undefined), insert = vi.fn();
  const file = new File(['image'], 'image.png', { type: 'image/png' });
  await createUploadAction(async () => 'synthetic', insert, { fetcher, transfer })(file, ' Hello ', new AbortController().signal, vi.fn());
  expect(JSON.parse(String(fetcher.mock.calls[1]?.[1]?.body))).toEqual({ caption: 'Hello', mediaUrl: canonical.mediaUrl });
  expect(insert).toHaveBeenCalledExactlyOnceWith(canonical);
});
it('never creates metadata after failed direct upload and surfaces failed metadata writes', async () => {
  const fetcher = vi.fn<typeof fetch>().mockImplementation(async () => new Response(JSON.stringify(signedFixture())));
  const transfer = vi.fn<typeof putDirect>().mockRejectedValue(new Error('synthetic transfer failure')), insert = vi.fn();
  const file = new File(['image'], 'image.png', { type: 'image/png' });
  const upload = createUploadAction(async () => 'synthetic', insert, { fetcher, transfer });
  await expect(upload(file, 'Hello', new AbortController().signal, vi.fn())).rejects.toThrow('transfer failure');
  expect(fetcher).toHaveBeenCalledOnce(); expect(insert).not.toHaveBeenCalled();
  transfer.mockResolvedValue(undefined);
  fetcher.mockReset().mockResolvedValueOnce(new Response(JSON.stringify(signedFixture())))
    .mockResolvedValueOnce(new Response('{}', { status: 500 }));
  await expect(upload(file, 'Hello', new AbortController().signal, vi.fn())).rejects.toThrow('HTTP 500');
  expect(insert).not.toHaveBeenCalled();
});
