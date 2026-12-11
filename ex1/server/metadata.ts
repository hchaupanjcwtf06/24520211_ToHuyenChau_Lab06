import { Router } from 'express';
import { PostMetadataSchema } from '../src/media/schema';
import { verifyFirebaseToken } from './auth';
import type { TokenVerifier } from './auth';
import type { UploadGrants } from './grants';
import type { PostRepository } from './posts';
import type { Post } from '../../ex0/src/feed/schema';

export function createMetadataRouter(verify: TokenVerifier, grants: UploadGrants, repository: PostRepository,
  publish: (post: Post) => Promise<void>, onPublishError: () => void = () => console.error('Post saved; realtime delivery failed.')) {
  const router = Router();
  router.post('/posts', verifyFirebaseToken(verify), async (req, res) => {
    if (!req.user) { res.status(401).json({ error: 'Authentication required.' }); return; }
    const input = PostMetadataSchema.parse(req.body);
    const reservation = await grants.reserve(req.user.uid, input.mediaUrl);
    let post: Post;
    try { post = await repository.create({ ...input, authorUid: req.user.uid, username: req.user.username }); }
    catch (error) { reservation.release(); throw error; }
    reservation.commit();
    try { await publish(post); } catch { onPublishError(); }
    res.status(201).json(post);
  });
  return router;
}
