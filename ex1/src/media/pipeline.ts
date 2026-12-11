import { parseResponse } from '../../../ex0/src/http';
import { PostSchema } from '../../../ex0/src/feed/schema';
import { createSigningClient } from './sign';
import { putDirect } from './direct';
import { validateMedia } from './FilePicker';
import { PostMetadataSchema } from './schema';
import type { UploadAction } from './MediaUpload';

export function createUploadAction(getToken: () => Promise<string>, insert: (post: unknown) => void,
  dependencies: { fetcher?: typeof fetch; transfer?: typeof putDirect } = {}): UploadAction {
  const fetcher = dependencies.fetcher ?? fetch, transfer = dependencies.transfer ?? putDirect;
  const sign = createSigningClient(getToken, fetcher);
  return async (file, inputCaption, signal, progress) => {
    const input = validateMedia(file), caption = PostMetadataSchema.shape.caption.parse(inputCaption);
    const pointer = await sign(input, signal);
    await transfer(file, pointer, signal, progress);
    if (signal.aborted) throw new DOMException('Cancelled', 'AbortError');
    const token = await getToken();
    if (signal.aborted) throw new DOMException('Cancelled', 'AbortError');
    if (!token.trim()) throw new Error('Cần đăng nhập lại.');
    const metadata = PostMetadataSchema.parse({ caption, mediaUrl: pointer.publicUrl });
    const post = await parseResponse(await fetcher('/api/v2/posts', {
      method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      signal, body: JSON.stringify(metadata),
    }), PostSchema);
    if (signal.aborted) throw new DOMException('Cancelled', 'AbortError');
    insert(post);
  };
}
