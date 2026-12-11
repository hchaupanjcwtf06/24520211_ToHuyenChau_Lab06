import type { z } from 'zod/v4';

export function requireOk(response: Response) {
  if (!response.ok) throw new Error(response.status === 401
    ? 'Phiên đăng nhập hết hạn. Hãy đăng nhập lại.' : `Yêu cầu thất bại (HTTP ${response.status}).`);
  return response;
}

export async function parseResponse<T>(response: Response, schema: z.ZodType<T>): Promise<T> {
  requireOk(response);
  const data: unknown = await response.json();
  const parsed = schema.safeParse(data);
  if (!parsed.success) throw new Error('Máy chủ trả về dữ liệu không hợp lệ.');
  return parsed.data;
}

export async function postMultipart(url: string, postData: FormData, token: string,
  signal: AbortSignal, fetcher: typeof fetch = fetch) {
  if (!token.trim()) throw new Error('Cần đăng nhập trước khi gửi.');
  // Native browser FormData supplies its own multipart boundary.
  return requireOk(await fetcher(url, {
    method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: postData, signal,
  }));
}
