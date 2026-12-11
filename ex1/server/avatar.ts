import { Router } from 'express';
import multer from 'multer';
import { MAX_MEDIA_BYTES, MEDIA_TYPES } from '../src/media/contracts';
import { verifyFirebaseToken } from './auth';
import type { TokenVerifier } from './auth';
import { HttpError } from './errors';

export interface AvatarFile { buffer: Buffer; mimetype: string; size: number }
export function createAvatarRouter(verify: TokenVerifier, persist: (uid: string, file: AvatarFile) => Promise<{ url: string }>) {
  const router = Router();
  const parse = multer({ storage: multer.memoryStorage(), limits: { fileSize: MAX_MEDIA_BYTES, files: 1, fields: 0, parts: 1 },
    fileFilter: (_req, file, callback) => {
      if (!MEDIA_TYPES.some(type => type === file.mimetype)) { callback(new HttpError(400, 'Avatar must be JPEG, PNG or WebP.')); return; }
      callback(null, true);
    } }).single('avatar');
  router.post('/avatar', verifyFirebaseToken(verify), (req, res, next) => {
    parse(req, res, (error: unknown) => {
      if (error instanceof multer.MulterError) { next(new HttpError(error.code === 'LIMIT_FILE_SIZE' ? 413 : 400, 'Avatar multipart limit exceeded.')); return; }
      if (error) { next(error instanceof HttpError ? error : new HttpError(400, 'Malformed avatar multipart body.')); return; }
      next();
    });
  }, async (req, res) => {
    if (!req.user) throw new HttpError(401, 'Authentication required.');
    if (!req.file || req.file.size <= 0) throw new HttpError(400, 'An avatar image is required.');
    res.status(201).json(await persist(req.user.uid, req.file));
  });
  return router;
}
