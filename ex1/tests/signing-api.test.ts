import request from 'supertest';
import { expect, it, vi } from 'vitest';
import { createApp } from '../server/app';
import { createSigningRouter } from '../server/signing';
import { UploadGrants } from '../server/grants';
import type { StorageAdapter } from '../server/storage';
import { createStorage } from '../server/storage';
import { MAX_MEDIA_BYTES } from '../src/media/contracts';

export function storageFixture() {
  const realSigner = createStorage({ CLOUDINARY_CLOUD_NAME: 'fixture', CLOUDINARY_API_KEY: 'synthetic-key', CLOUDINARY_API_SECRET: 'synthetic-secret' });
  return { ...realSigner, sign: vi.fn(realSigner.sign), inspect: vi.fn(async () => ({ size: 12, mime: 'image/png' })),
    remove: vi.fn(async () => {}), putAvatar: vi.fn(async () => {}) } satisfies StorageAdapter;
}
export const verifyFixture = async (token: string) => {
  if (token !== 'synthetic-valid') throw new Error('Invalid fixture');
  return { uid: 'canonical/user', name: 'Chau' };
};
it('requires auth and strict MIME/size JSON before issuing a scoped signature', async () => {
  const storage = storageFixture(); const grants = new UploadGrants(storage);
  const app = createApp({ routes: createSigningRouter(verifyFixture, grants) });
  expect((await request(app).post('/api/v2/media/sign').send({ mime: 'image/png', size: 12 })).status).toBe(401);
  for (const body of [{ mime: 'image/svg+xml', size: 12 }, { mime: 'image/png', size: 0 },
    { mime: 'image/png', size: MAX_MEDIA_BYTES + 1 }, { mime: 'image/png', size: 12, key: '../../escape' }]) {
    expect((await request(app).post('/api/v2/media/sign').set('Authorization', 'Bearer synthetic-valid').send(body)).status).toBe(400);
  }
  expect(storage.sign).not.toHaveBeenCalled();
  const response = await request(app).post('/api/v2/media/sign').set('Authorization', 'Bearer synthetic-valid').send({ mime: 'image/png', size: MAX_MEDIA_BYTES });
  expect(response.status).toBe(200);
  expect(response.body.fields.public_id).toMatch(/^lab06\/users\/[A-Za-z0-9_-]+\/[a-f0-9-]+$/);
  expect(JSON.stringify(response.body)).not.toContain('synthetic-secret');
});
it('expires the application grant at 120s and checks actual provider metadata and ownership', async () => {
  const storage = storageFixture(); let time = 0;
  const grants = new UploadGrants(storage, () => time);
  const signed = await grants.issue({ uid: 'user', username: 'Chau' }, { mime: 'image/png', size: 12 });
  await expect(grants.reserve('other-user', signed.publicUrl)).rejects.toThrow();
  time = 120_000; await expect(grants.reserve('user', signed.publicUrl)).rejects.toThrow('expired');
  const oversized = await grants.issue({ uid: 'user', username: 'Chau' }, { mime: 'image/png', size: 12 });
  storage.inspect.mockResolvedValue({ size: MAX_MEDIA_BYTES + 1, mime: 'image/png' });
  await expect(grants.reserve('user', oversized.publicUrl)).rejects.toThrow('size or type');
  expect(storage.remove).toHaveBeenCalledOnce();
});
