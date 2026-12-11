import { Router } from 'express';
import type { TokenVerifier } from './auth';
import type { StorageAdapter } from './storage';
import type { PostRepository } from './posts';
import type { Post } from '../../ex0/src/feed/schema';
import { UploadGrants } from './grants';
import { createSigningRouter } from './signing';
import { createMetadataRouter } from './metadata';
import { createPostsReadRouter } from './posts';

export function createApiRoutes(verify: TokenVerifier, storage: StorageAdapter, repository: PostRepository,
  publish: (post: Post) => Promise<void>) {
  const routes = Router(), grants = new UploadGrants(storage);
  routes.use(createPostsReadRouter(repository));
  routes.use(createSigningRouter(verify, grants));
  routes.use(createMetadataRouter(verify, grants, repository, publish));
  return routes;
}
