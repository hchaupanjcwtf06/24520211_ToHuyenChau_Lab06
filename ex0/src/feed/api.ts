import { parseResponse } from '../http';
import { PostsSchema } from './schema';

export function createFeedApi(fetcher: typeof fetch = fetch) {
  return async (signal: AbortSignal) => parseResponse(await fetcher('/api/v2/posts', { signal }), PostsSchema);
}
