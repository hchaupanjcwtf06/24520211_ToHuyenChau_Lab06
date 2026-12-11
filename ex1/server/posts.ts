import mongoose, { Schema } from 'mongoose';
import { Router } from 'express';
import { z } from 'zod/v4';
import { PostSchema } from '../../ex0/src/feed/schema';
import type { Post } from '../../ex0/src/feed/schema';

export const MongoPostSchema = new Schema({
  authorUid: { type: String, required: true, maxlength: 128 }, username: { type: String, required: true, maxlength: 120 },
  caption: { type: String, required: true, trim: true, maxlength: 2000 },
  mediaUrl: { type: String, required: true, validate: (value: string) => {
    try { const url = new URL(value); return url.protocol === 'https:' && url.hostname === 'res.cloudinary.com'; }
    catch { return false; }
  } },
}, { timestamps: true, strict: 'throw' });
MongoPostSchema.index({ createdAt: -1 });
MongoPostSchema.index({ authorUid: 1, createdAt: -1 });
export const MongoPost = mongoose.model('Lab06Post', MongoPostSchema);

type StoredPost = mongoose.InferSchemaType<typeof MongoPostSchema> & { _id: mongoose.Types.ObjectId };
function canonical(post: StoredPost): Post {
  return PostSchema.parse({ _id: post._id.toString(), authorUid: post.authorUid, username: post.username,
    caption: post.caption, mediaUrl: post.mediaUrl, createdAt: post.createdAt.toISOString() });
}
export interface PostRepository {
  list: (authorUid?: string) => Promise<Post[]>;
  create: (input: Omit<Post, '_id' | 'createdAt'>) => Promise<Post>;
}
export const mongoPosts: PostRepository = {
  async list(authorUid) { return (await MongoPost.find(authorUid ? { authorUid } : {}).sort({ createdAt: -1, _id: -1 }).limit(20).lean()).map(canonical); },
  async create(input) { return canonical((await MongoPost.create(input)).toObject()); },
};
export function createPostsReadRouter(repository: PostRepository = mongoPosts) {
  const router = Router();
  router.get('/posts', async (req, res) => {
    const query = z.strictObject({ authorUid: z.string().min(1).max(128).optional() }).parse(req.query);
    res.json(await repository.list(query.authorUid));
  });
  return router;
}
