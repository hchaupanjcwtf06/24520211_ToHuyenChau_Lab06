import { parseResponse } from '../../../ex0/src/http';
import { SignedUploadSchema, SigningRequestSchema } from './schema';
import type { SigningRequest } from './contracts';

export function createSigningClient(getToken: () => Promise<string>, fetcher: typeof fetch = fetch) {
  return async (input: SigningRequest, signal: AbortSignal) => {
    const payload = SigningRequestSchema.parse(input);
    const token = await getToken();
    if (!token.trim()) throw new Error('Cần đăng nhập trước khi tải ảnh.');
    return parseResponse(await fetcher('/api/v2/media/sign', {
      method: 'POST', signal, headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }), SignedUploadSchema);
  };
}
