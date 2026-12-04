import express from 'express';
import { fileURLToPath } from 'node:url';
import { reelsRouter } from './routes/reels.js';

const distDirectory = fileURLToPath(new URL('../dist/', import.meta.url));

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use('/api', (_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });
  app.use('/api/v2/reels', reelsRouter);
  app.use('/api', (_req, res) => res.status(404).json({ error: 'API route not found.' }));
  app.use(express.static(distDirectory));
  app.use((error, _req, res, next) => {
    if (res.headersSent) return next(error);
    console.error('Request failed:', error.name);
    res.status(500).json({ error: 'The server could not complete the request.' });
  });
  return app;
}
