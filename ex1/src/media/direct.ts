import type { SignedUpload } from './contracts';
import { SignedUploadSchema } from './schema';
import { z } from 'zod/v4';
import { MAX_MEDIA_BYTES, FORMAT_BY_MIME } from './contracts';
import { SigningRequestSchema } from './schema';

export interface UploadRequest {
  status: number;
  responseText: string;
  open: (method: string, url: string) => void;
  setRequestHeader: (name: string, value: string) => void;
  send: (body: FormData) => void;
  abort: () => void;
  addEventListener: (event: 'load' | 'error' | 'abort', callback: () => void) => void;
  upload: { addEventListener: (event: 'progress', callback: (event: ProgressEvent) => void) => void };
}
export type TransferProgress = (loaded: number, total: number) => void;
export function putDirect(file: File, pointer: SignedUpload, signal: AbortSignal,
  progress: TransferProgress, factory: () => UploadRequest = () => new XMLHttpRequest()): Promise<void> {
  const signed = SignedUploadSchema.parse(pointer);
  const metadata = SigningRequestSchema.parse({ mime: file.type, size: file.size });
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
    xhr.open('POST', signed.uploadUrl);
    const postData = new FormData();
    for (const [key, value] of Object.entries(signed.fields)) postData.append(key, value);
    postData.append('file', file);
    xhr.upload.addEventListener('progress', event => {
      if (!settled && event.lengthComputable) progress(event.loaded, event.total);
    });
    xhr.addEventListener('load', () => {
      if (xhr.status < 200 || xhr.status >= 300) { finish(new Error(`Storage upload failed (HTTP ${xhr.status}).`)); return; }
      try {
        const raw: unknown = JSON.parse(xhr.responseText);
        const asset = z.object({ public_id: z.string(), secure_url: z.url({ protocol: /^https$/ }),
          bytes: z.number().int().positive().max(MAX_MEDIA_BYTES), format: z.enum(['jpg', 'jpeg', 'png', 'webp']) }).parse(raw);
        if (asset.public_id !== signed.fields.public_id || asset.format.replace('jpeg', 'jpg') !== FORMAT_BY_MIME[metadata.mime]) throw new Error('Asset mismatch');
        finish();
      } catch { finish(new Error('Cloudinary returned invalid or mismatched image metadata.')); }
    });
    xhr.addEventListener('error', () => finish(new Error('Không thể kết nối kho ảnh.')));
    xhr.addEventListener('abort', () => finish(new DOMException('Upload cancelled', 'AbortError')));
    signal.addEventListener('abort', abort, { once: true });
    try { xhr.send(postData); } catch { finish(new Error('Không thể bắt đầu tải ảnh.')); }
  });
}
