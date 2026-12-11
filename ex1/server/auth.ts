import { readFileSync } from 'node:fs';
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import type { RequestHandler } from 'express';
import { z } from 'zod/v4';

export interface Identity { uid: string; username: string }
export interface VerifiedClaims { uid: string; name?: unknown; email?: unknown }
export type TokenVerifier = (token: string) => Promise<VerifiedClaims>;
declare module 'express-serve-static-core' { interface Request { user?: Identity } }

export function createFirebaseVerifier(env: NodeJS.ProcessEnv): TokenVerifier {
  const path = env.GOOGLE_APPLICATION_CREDENTIALS;
  const projectId = env.FIREBASE_PROJECT_ID;
  if (!path || !projectId) throw new Error('Configure FIREBASE_PROJECT_ID and GOOGLE_APPLICATION_CREDENTIALS on the server.');
  try {
    const raw: unknown = JSON.parse(readFileSync(path, 'utf8'));
    const credentials = z.object({ project_id: z.string().min(1), client_email: z.email(), private_key: z.string().min(1) }).parse(raw);
    if (credentials.project_id !== projectId) throw new Error('Project mismatch');
    const app = getApps().find(item => item.name === 'lab06-api') ?? initializeApp({ projectId,
      credential: cert({ projectId, clientEmail: credentials.client_email, privateKey: credentials.private_key }) }, 'lab06-api');
    return token => getAuth(app).verifyIdToken(token, true);
  } catch { throw new Error('Firebase Admin credentials are missing, invalid or belong to another project.'); }
}

export function verifyFirebaseToken(verify: TokenVerifier): RequestHandler {
  return async (req, res, next) => {
    const token = req.headers.authorization?.match(/^Bearer ([^\s]+)$/)?.[1];
    if (!token) { res.status(401).json({ error: 'Authentication required.' }); return; }
    try {
      const claims = await verify(token);
      if (!claims.uid || typeof claims.uid !== 'string' || claims.uid.length > 128) throw new Error('Invalid identity');
      const name = typeof claims.name === 'string' && claims.name.trim() ? claims.name
        : typeof claims.email === 'string' && claims.email.trim() ? claims.email : 'Thành viên';
      req.user = { uid: claims.uid, username: name.slice(0, 120) };
    } catch { res.status(401).json({ error: 'Invalid or expired session.' }); return; }
    next();
  };
}
