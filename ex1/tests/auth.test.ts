import { Router } from 'express';
import request from 'supertest';
import { expect, it, vi } from 'vitest';
import { verifyFirebaseToken } from '../server/auth';
import { createApp } from '../server/app';

it('rejects missing, malformed and invalid tokens before side effects', async () => {
  const sideEffect = vi.fn();
  const verify = vi.fn(async (token: string) => { if (token !== 'synthetic-valid') throw new Error('invalid'); return { uid: 'canonical', name: 'Chau' }; });
  const routes = Router();
  routes.post('/guarded', verifyFirebaseToken(verify), (req, res) => { sideEffect(); res.json(req.user); });
  const app = createApp({ routes });
  for (const token of ['', 'Basic invalid', 'Bearer two tokens', 'Bearer invalid']) {
    const response = await request(app).post('/api/v2/guarded').set('Authorization', token).send({ authorUid: 'forged' });
    expect(response.status).toBe(401);
  }
  expect(sideEffect).not.toHaveBeenCalled();
  const success = await request(app).post('/api/v2/guarded').set('Authorization', 'Bearer synthetic-valid').send({ authorUid: 'forged' });
  expect(success.body).toEqual({ uid: 'canonical', username: 'Chau' });
  expect(sideEffect).toHaveBeenCalledOnce();
});
