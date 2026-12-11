import { useEffect, useId, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { FilePicker, validateMedia } from './FilePicker';
import type { TransferProgress } from './direct';

export type UploadAction = (file: File, caption: string, signal: AbortSignal, progress: TransferProgress) => Promise<void>;
export function MediaUpload({ upload }: { upload: UploadAction }) {
  const id = useId();
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState('');
  const [pending, setPending] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const controller = useRef<AbortController | null>(null);
  useEffect(() => () => controller.current?.abort(), []);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file || controller.current) return;
    const form = event.currentTarget;
    const caption = String(new FormData(form).get('caption') ?? '').trim();
    if (!caption) { setError('Nhập nội dung bài đăng.'); return; }
    const request = new AbortController(); controller.current = request;
    setPending(true); setError(null); setStatus('Đang tải ảnh…'); setProgress(null);
    try {
      validateMedia(file);
      await upload(file, caption, request.signal, (loaded, total) => setProgress(total > 0 ? Math.round(loaded / total * 100) : null));
      setStatus('Đã đăng bài.'); setFile(null); form.reset();
    } catch {
      setStatus(''); setError(request.signal.aborted ? 'Đã hủy tải ảnh.' : 'Không thể đăng bài. Kiểm tra kết nối và thử lại.');
    } finally { controller.current = null; setPending(false); setProgress(null); }
  }
  return <section className="feed post-card" aria-labelledby={`${id}-heading`} style={{ padding: '1.25rem' }}>
    <h2 id={`${id}-heading`}>Chia sẻ góc nhìn</h2>
    <form onSubmit={submit} aria-busy={pending}>
      <FilePicker disabled={pending} onFile={setFile} />
      <label htmlFor={`${id}-caption`}>Nội dung</label>
      <textarea id={`${id}-caption`} name="caption" required maxLength={2000} disabled={pending} />
      {pending && <progress aria-label="Tiến độ tải ảnh" max={100} {...(progress === null ? {} : { value: progress })} />}
      {status && <p role="status">{status}</p>}{error && <p role="alert">{error}</p>}
      <button type="submit" disabled={!file || pending}>Đăng bài</button>
      {pending && <button type="button" onClick={() => controller.current?.abort()}>Hủy tải</button>}
    </form>
  </section>;
}
