import { expect, it, vi } from 'vitest';
import { createSigningClient } from '../src/media/sign';

const pointer = { uploadUrl: 'https://storage.example.test/upload?signed=fixture', publicUrl: 'https://cdn.example.test/photo.png' };
it('sends typed JSON signing metadata with a Bearer token', async () => {
  const fetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response(JSON.stringify(pointer)));
  const input = { mime: 'image/png' as const, size: 12 };
  expect(await createSigningClient(async () => 'synthetic', fetcher)(input, new AbortController().signal)).toEqual(pointer);
  expect(fetcher).toHaveBeenCalledWith('/api/v2/media/sign', expect.objectContaining({
    method: 'POST', body: JSON.stringify(input), headers: { Authorization: 'Bearer synthetic', 'Content-Type': 'application/json' },
  }));
});
it.each([400, 401, 500])('rejects HTTP %s before any binary request', async status => {
  const fetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response(JSON.stringify(pointer), { status }));
  await expect(createSigningClient(async () => 'synthetic', fetcher)({ mime: 'image/png', size: 12 }, new AbortController().signal)).rejects.toThrow();
  expect(fetcher).toHaveBeenCalledOnce();
});
it('rejects an absent token and malformed signing response', async () => {
  const fetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response('{}'));
  const input = { mime: 'image/png' as const, size: 12 };
  await expect(createSigningClient(async () => '', fetcher)(input, new AbortController().signal)).rejects.toThrow('đăng nhập');
  expect(fetcher).not.toHaveBeenCalled();
  await expect(createSigningClient(async () => 'synthetic', fetcher)(input, new AbortController().signal)).rejects.toThrow('dữ liệu không hợp lệ');
});
