import { expect, it } from 'vitest';
import { MongoPost, MongoPostSchema } from '../server/posts';

it('requires post metadata and declares descending/author compound indexes and timestamps', async () => {
  await expect(new MongoPost({}).validate()).rejects.toThrow();
  expect(MongoPostSchema.indexes().map(([keys]) => keys)).toEqual(expect.arrayContaining([
    { createdAt: -1 }, { authorUid: 1, createdAt: -1 },
  ]));
  expect(MongoPostSchema.options.timestamps).toBe(true);
  await expect(new MongoPost({ authorUid: 'fixture', username: 'Chau', caption: 'Hello',
    mediaUrl: 'https://arbitrary.example.test/image.png' }).validate()).rejects.toThrow();
});
