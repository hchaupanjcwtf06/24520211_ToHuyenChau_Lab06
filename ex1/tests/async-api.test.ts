import { Router } from 'express';
import request from 'supertest';
import { expect, it } from 'vitest';
import { z } from 'zod/v4';
import { createApp } from '../server/app';

it('propagates rejected async routes through Express 5 and sanitizes internal errors', async () => {
  const routes = Router();
  routes.get('/failure', async () => { throw new Error('synthetic-private-internal-detail'); });
  routes.post('/validation', async req => { z.strictObject({ name: z.string() }).parse(req.body); });
  const app = createApp({ routes, ready: () => true });
  expect((await request(app).get('/api/health')).status).toBe(200);
  const failure = await request(app).get('/api/v2/failure');
  expect(failure.status).toBe(500); expect(failure.body).toEqual({ error: 'Internal server error.' });
  expect((await request(app).post('/api/v2/validation').send({})).status).toBe(400);
  expect((await request(app).post('/api/v2/validation').set('Content-Type', 'application/json').send('{broken')).status).toBe(400);
});
