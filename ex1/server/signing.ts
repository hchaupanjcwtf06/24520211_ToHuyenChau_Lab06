import { Router } from 'express';
import { verifyFirebaseToken } from './auth';
import type { TokenVerifier } from './auth';
import type { UploadGrants } from './grants';

export function createSigningRouter(verify: TokenVerifier, grants: UploadGrants) {
  const router = Router();
  router.post('/media/sign', verifyFirebaseToken(verify), async (req, res) => {
    if (!req.user) { res.status(401).json({ error: 'Authentication required.' }); return; }
    res.json(await grants.issue(req.user, req.body));
  });
  return router;
}
