import { useId, useState } from 'react';
import { MAX_MEDIA_BYTES, MEDIA_TYPES } from './contracts';
import { SigningRequestSchema } from './schema';

export function validateMedia(file: Pick<File, 'size' | 'type'>) {
  if (file.size <= 0 || file.size > MAX_MEDIA_BYTES) throw new Error('Ảnh phải có dữ liệu và không vượt quá 5 MiB.');
  const result = SigningRequestSchema.safeParse({ mime: file.type, size: file.size });
  if (!result.success) throw new Error('Chỉ chấp nhận JPEG, PNG hoặc WebP.');
  return result.data;
}

export function FilePicker({ disabled = false, onFile }: { disabled?: boolean; onFile: (file: File | null) => void }) {
  const id = useId();
  const [error, setError] = useState<string | null>(null);
  return <div><label htmlFor={id}>Chọn ảnh</label>
    <input id={id} name="media" type="file" accept={MEDIA_TYPES.join(',')} disabled={disabled}
      aria-invalid={!!error} aria-describedby={`${id}-help`} onChange={event => {
        const file = event.currentTarget.files?.[0];
        setError(null);
        if (!file) { onFile(null); return; }
        try { validateMedia(file); onFile(file); }
        catch (reason) {
          setError(reason instanceof Error ? reason.message : 'Ảnh không hợp lệ.');
          event.currentTarget.value = ''; onFile(null);
        }
      }} />
    <p id={`${id}-help`} role={error ? 'alert' : undefined}>{error ?? 'JPEG, PNG hoặc WebP · tối đa 5 MiB.'}</p>
  </div>;
}
