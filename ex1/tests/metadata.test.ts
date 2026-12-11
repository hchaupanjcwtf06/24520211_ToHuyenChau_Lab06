import { expect, it, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../server/app';
import { createApiRoutes } from '../server/routes';
import { storageFixture, verifyFixture } from './server-fixtures';
import type { PostRepository } from '../server/posts';

it('rejects forged/external pointers and persists only canonical metadata after provider verification', async () => {
  const storage = storageFixture(), publish = vi.fn(async () => {});
  const repository: PostRepository = { list: vi.fn(async () => []),
    create: vi.fn(async input => ({ ...input, _id: 'canonical-id', createdAt: '2026-12-11T00:00:00Z' })) };
  const app = createApp({ routes: createApiRoutes(verifyFixture, storage, repository, publish) });
  const endpoint = () => request(app).post('/api/v2/posts').set('Authorization', 'Bearer synthetic-valid');
  expect((await request(app).post('/api/v2/posts').send({})).status).toBe(401);
  expect((await endpoint().send({ caption: 'forged', mediaUrl: 'https://external.example.test/photo.png' })).status).toBe(400);
  const signature = await request(app).post('/api/v2/media/sign').set('Authorization', 'Bearer synthetic-valid').send({ mime: 'image/png', size: 12 });
  const body = { caption: 'Hello', mediaUrl: signature.body.publicUrl };
  expect((await endpoint().send({ ...body, authorUid: 'forged' })).status).toBe(400);
  expect(repository.create).not.toHaveBeenCalled();
  const created = await endpoint().send(body);
  expect(created.status).toBe(201);
  expect(repository.create).toHaveBeenCalledWith({ ...body, authorUid: 'canonical/user', username: 'Chau' });
  expect(publish).toHaveBeenCalledExactlyOnceWith(created.body);
  expect((await endpoint().send(body)).status).toBe(400);
  expect(repository.create).toHaveBeenCalledOnce();
  expect((await request(app).get('/api/v2/posts')).status).toBe(200);
});
