import type { SignedUpload } from './contracts';
import { SignedUploadSchema } from './schema';

export interface UploadRequest {
  status: number;
  open: (method: string, url: string) => void;
  setRequestHeader: (name: string, value: string) => void;
  send: (body: File) => void;
  abort: () => void;
  addEventListener: (event: 'load' | 'error' | 'abort', callback: () => void) => void;
  upload: { addEventListener: (event: 'progress', callback: (event: ProgressEvent) => void) => void };
}
export type TransferProgress = (loaded: number, total: number) => void;
export function putDirect(file: File, pointer: SignedUpload, signal: AbortSignal,
  progress: TransferProgress, factory: () => UploadRequest = () => new XMLHttpRequest()): Promise<void> {
  const signed = SignedUploadSchema.parse(pointer);
  if (signal.aborted) return Promise.reject(new DOMException('Upload cancelled', 'AbortError'));
  return new Promise<void>((resolve, reject) => {
    const xhr = factory();
    let settled = false;
    const abort = () => { xhr.abort(); finish(new DOMException('Upload cancelled', 'AbortError')); };
    function finish(error?: Error) {
      if (settled) return;
      settled = true; signal.removeEventListener('abort', abort);
      if (error) reject(error); else resolve();
    }
    xhr.open('PUT', signed.uploadUrl);
    xhr.setRequestHeader('Content-Type', file.type);
    xhr.upload.addEventListener('progress', event => {
      if (!settled && event.lengthComputable) progress(event.loaded, event.total);
    });
    xhr.addEventListener('load', () => finish(xhr.status >= 200 && xhr.status < 300
      ? undefined : new Error(`Storage upload failed (HTTP ${xhr.status}).`)));
    xhr.addEventListener('error', () => finish(new Error('Không thể kết nối kho ảnh.')));
    xhr.addEventListener('abort', () => finish(new DOMException('Upload cancelled', 'AbortError')));
    signal.addEventListener('abort', abort, { once: true });
    try { xhr.send(file); } catch { finish(new Error('Không thể bắt đầu tải ảnh.')); }
  });
}
