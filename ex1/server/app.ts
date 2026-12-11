import express, { Router } from 'express';
import type { Router as ApiRouter } from 'express';
import mongoose from 'mongoose';
import { handleError } from './errors';

export function createApp({ routes = Router(), ready = () => mongoose.connection.readyState === 1 }:
  { routes?: ApiRouter; ready?: () => boolean } = {}) {
  const app = express(); app.disable('x-powered-by');
  app.use(express.json({ limit: '16kb' }));
  app.get('/api/health', (_req, res) => { res.status(ready() ? 200 : 503).json({ status: ready() ? 'ready' : 'unavailable' }); });
  app.use('/api/v2', routes);
  app.use((_req, res) => { res.status(404).json({ error: 'API route not found.' }); });
  app.use(handleError);
  return app;
}
