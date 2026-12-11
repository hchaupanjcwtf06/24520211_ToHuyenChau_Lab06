import { expect, it, vi } from 'vitest';
import { putDirect } from '../src/media/direct';
import type { UploadRequest } from '../src/media/direct';

function fixture(status = 200) {
  const listeners = new Map<string, () => void>();
  let progress: (event: ProgressEvent) => void = () => {};
  const request: UploadRequest = { status, open: vi.fn(), setRequestHeader: vi.fn(), send: vi.fn(),
    abort: vi.fn(() => listeners.get('abort')?.()), addEventListener: (name, callback) => { listeners.set(name, callback); },
    upload: { addEventListener: (_name, callback) => { progress = callback; } } };
  return { request, listeners, progress: (loaded: number, total: number) => progress({ lengthComputable: true, loaded, total } as ProgressEvent) };
}
const pointer = { uploadUrl: 'https://storage.example.test/signed', publicUrl: 'https://cdn.example.test/image.png' };
it('PUTs the raw File with signed MIME and reports actual upload events', async () => {
  const { request, listeners, progress } = fixture();
  const report = vi.fn(); const file = new File(['image'], 'image.png', { type: 'image/png' });
  const done = putDirect(file, pointer, new AbortController().signal, report, () => request);
  expect(request.open).toHaveBeenCalledWith('PUT', pointer.uploadUrl);
  expect(request.send).toHaveBeenCalledWith(file);
  expect(request.setRequestHeader).toHaveBeenCalledWith('Content-Type', 'image/png');
  expect(report).not.toHaveBeenCalled(); progress(2, 5); expect(report).toHaveBeenCalledWith(2, 5);
  listeners.get('load')?.(); await done;
});
it('rejects failed storage responses and supports cancellation', async () => {
  const failed = fixture(500);
  const file = new File(['image'], 'image.png', { type: 'image/png' });
  const failure = putDirect(file, pointer, new AbortController().signal, vi.fn(), () => failed.request);
  failed.listeners.get('load')?.(); await expect(failure).rejects.toThrow('HTTP 500');
  const cancelled = fixture(); const controller = new AbortController();
  const done = putDirect(file, pointer, controller.signal, vi.fn(), () => cancelled.request);
  controller.abort(); await expect(done).rejects.toMatchObject({ name: 'AbortError' });
  expect(cancelled.request.abort).toHaveBeenCalledOnce();
});
