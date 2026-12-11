import request from 'supertest';
import { expect, it, vi } from 'vitest';
import { createApp } from '../server/app';
import { createAvatarRouter } from '../server/avatar';
import { verifyFixture } from './server-fixtures';
import { MAX_MEDIA_BYTES } from '../src/media/contracts';

it('bounds the avatar-only memory parser and rejects oversized, unsupported and malformed multipart', async () => {
  const persist = vi.fn(async () => ({ url: 'https://res.cloudinary.com/fixture/image/upload/avatar.png' }));
  const app = createApp({ routes: createAvatarRouter(verifyFixture, persist) });
  const endpoint = () => request(app).post('/api/v2/avatar').set('Authorization', 'Bearer synthetic-valid');
  expect((await request(app).post('/api/v2/avatar')).status).toBe(401);
  expect((await endpoint().attach('avatar', Buffer.alloc(MAX_MEDIA_BYTES + 1), { filename: 'large.png', contentType: 'image/png' })).status).toBe(413);
  expect((await endpoint().attach('avatar', Buffer.from('fake'), { filename: 'fake.exe', contentType: 'application/octet-stream' })).status).toBe(400);
  expect((await endpoint().set('Content-Type', 'multipart/form-data').send('malformed')).status).toBe(400);
  expect(persist).not.toHaveBeenCalled();
});
