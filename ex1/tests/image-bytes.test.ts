import { expect, it, vi } from 'vitest';
import request from 'supertest';
import { validateImageBytes } from '../server/image-bytes';
import { createApiRoutes } from '../server/routes';
import { createApp } from '../server/app';
import { storageFixture, verifyFixture } from './server-fixtures';
import { HttpError } from '../server/errors';
import { jpegFixture, webpFixture } from './image-fixtures';

export const pngFixture = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aHTsAAAAASUVORK5CYII=', 'base64');
it('accepts a complete PNG and rejects mismatched MIME, spoofed text and truncated bytes', () => {
  expect(validateImageBytes(pngFixture, 'image/png')).toBe('image/png');
  expect(validateImageBytes(jpegFixture, 'image/jpeg')).toBe('image/jpeg');
  expect(validateImageBytes(webpFixture, 'image/webp')).toBe('image/webp');
  for (const [bytes, mime] of [[pngFixture, 'image/jpeg'], [pngFixture.subarray(0, 20), 'image/png'],
    [Buffer.from('MZ synthetic executable'), 'image/png']] as const) expect(() => validateImageBytes(bytes, mime)).toThrow();
});
it('returns a controlled 400 for a JPEG marker truncated after FF fill bytes', () => {
  const bytes = Buffer.alloc(20, 255); bytes[1] = 216; bytes[19] = 218;
  expect(() => validateImageBytes(bytes, 'image/jpeg')).toThrow(HttpError);
});
it('never persists spoofed avatar bytes and accepts actual image bytes through the real parser', async () => {
  const storage = storageFixture();
  const app = createApp({ routes: createApiRoutes(verifyFixture, storage, { list: async () => [], create: vi.fn() }, async () => {}) });
  const endpoint = () => request(app).post('/api/v2/avatar').set('Authorization', 'Bearer synthetic-valid');
  expect((await endpoint().attach('avatar', Buffer.from('fake'), { filename: 'image.png', contentType: 'image/png' })).status).toBe(400);
  expect(storage.putAvatar).not.toHaveBeenCalled();
  expect((await endpoint().attach('avatar', pngFixture, { filename: 'image.png', contentType: 'image/png' })).status).toBe(201);
  expect(storage.putAvatar).toHaveBeenCalledOnce();
});
