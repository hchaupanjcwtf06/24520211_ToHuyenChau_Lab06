import { expect, it } from 'vitest';
import { PostSchema, parsePostEvent } from '../src/feed/schema';

export const post = { _id: 'post-1', authorUid: 'user-1', username: 'Chau', caption: 'Góc nhìn mới',
  mediaUrl: 'https://cdn.example.test/media.jpg', createdAt: '2026-12-11T00:00:00.000Z' };
it('validates canonical posts and gracefully rejects malformed unknown events', () => {
  expect(PostSchema.parse(post)).toEqual(post);
  for (const payload of [null, {}, { ...post, mediaUrl: 'javascript:alert(1)' },
    { ...post, createdAt: 'yesterday' }, { ...post, authorUid: undefined }]) {
    expect(parsePostEvent(payload)).toBeNull();
  }
});
