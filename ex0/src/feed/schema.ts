import { z } from 'zod/v4';

export const PostSchema = z.strictObject({
  _id: z.string().min(1).max(128), authorUid: z.string().min(1).max(128),
  username: z.string().min(1).max(120), caption: z.string().min(1).max(2000),
  mediaUrl: z.url({ protocol: /^https?$/ }), createdAt: z.iso.datetime({ offset: true }),
});
export const PostsSchema = z.array(PostSchema).max(20);
export type Post = z.infer<typeof PostSchema>;

export function parsePostEvent(payload: unknown): Post | null {
  const result = PostSchema.safeParse(payload);
  return result.success ? result.data : null;
}
