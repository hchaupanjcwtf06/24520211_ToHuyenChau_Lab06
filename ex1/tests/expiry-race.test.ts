import request from 'supertest';
import { expect, it, vi } from 'vitest';
import { createApp } from '../server/app';
import { UploadGrants } from '../server/grants';
import { createMetadataRouter } from '../server/metadata';
import type { PostRepository } from '../server/posts';
import { storageFixture, verifyFixture } from './server-fixtures';

it('rejects a grant that expires during provider verification before any database or publish side effect', async () => {
  let time = 0;
  const storage = storageFixture();
  const grants = new UploadGrants(storage, () => time);
  const signed = await grants.issue({ uid: 'canonical/user', username: 'Chau' }, { mime: 'image/png', size: 12 });
  storage.inspect.mockImplementation(async () => { time = 120_000; return { size: 12, mime: 'image/png' }; });
  const repository: PostRepository = { list: vi.fn(async () => []),
    create: vi.fn(async input => ({ ...input, _id: 'late-post', createdAt: '2026-12-11T00:00:00Z' })) };
  const publish = vi.fn(async () => undefined);
  const app = createApp({ routes: createMetadataRouter(verifyFixture, grants, repository, publish) });
  const response = await request(app).post('/api/v2/posts').set('Authorization', 'Bearer synthetic-valid')
    .send({ caption: 'Late verification', mediaUrl: signed.publicUrl });
  expect(response.status).toBe(400);
  expect(repository.create).not.toHaveBeenCalled();
  expect(publish).not.toHaveBeenCalled();
});
