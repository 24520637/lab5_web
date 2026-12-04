import express from 'express';
import { fileURLToPath } from 'node:url';
import { createChatRouter } from './routes/chat.js';
import { reelsRouter } from './routes/reels.js';

const distDirectory = fileURLToPath(new URL('../dist/', import.meta.url));

export function createApp({ chat } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.use('/api', (_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });
  app.use('/api/v2/reels', reelsRouter);
  app.use('/api/v2/chat', chat ? createChatRouter(chat) : (_req, res) => {
    res.status(503).json({ error: 'Messaging is not configured.' });
  });
  app.use('/api', (_req, res) => res.status(404).json({ error: 'API route not found.' }));
  app.use(express.static(distDirectory));
  app.use((error, _req, res, next) => {
    if (res.headersSent) return next(error);
    if (error.type === 'entity.too.large') return res.status(413).json({ error: 'Request body is too large.' });
    if (error.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON request.' });
    console.error('Request failed:', error.name);
    res.status(500).json({ error: 'The server could not complete the request.' });
  });
  return app;
}
