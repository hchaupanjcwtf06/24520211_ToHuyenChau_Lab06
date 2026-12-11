import { afterAll, beforeAll, expect, it } from 'vitest';
import { connectDatabase, disconnectDatabase } from '../server/database';
import { MongoPost, mongoPosts } from '../server/posts';

const uri = process.env.TEST_MONGODB_URI;
beforeAll(async () => { if (uri) await connectDatabase(uri); });
afterAll(async () => { if (uri) await disconnectDatabase(); });
it.skipIf(!uri)('queries real MongoDB for newest 20 and uses the compound author index', async () => {
  await MongoPost.init();
  await MongoPost.insertMany(Array.from({ length: 25 }, (_, index) => ({ authorUid: 'fixture', username: 'Chau',
    caption: `post ${index}`, mediaUrl: 'https://res.cloudinary.com/fixture/image/upload/photo.png',
    createdAt: new Date(Date.UTC(2026, 11, 1, 0, index)) })));
  const posts = await mongoPosts.list();
  expect(posts).toHaveLength(20);
  expect(posts[0]?.caption).toBe('post 24'); expect(posts[19]?.caption).toBe('post 5');
  const plan: unknown = await MongoPost.find({ authorUid: 'fixture' }).sort({ createdAt: -1 }).hint({ authorUid: 1, createdAt: -1 }).explain('executionStats');
  expect(JSON.stringify(plan)).toContain('IXSCAN');
  expect(JSON.stringify(plan)).toContain('authorUid_1_createdAt_-1');
});
