import mongoose from 'mongoose';
import { createApp } from './app.js';
import { seedReels } from './seed.js';

const port = Number(process.env.PORT ?? 4101);
const uri = process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017/lab5_reels';

try {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  await seedReels();
  const server = createApp().listen(port, '127.0.0.1', () => {
    console.log(`Reels server listening at http://127.0.0.1:${port}`);
  });

  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.once(signal, () => server.close(() => void mongoose.disconnect()));
  }
} catch (error) {
  console.error('Could not start the reels server:', error.name);
  await mongoose.disconnect();
  process.exitCode = 1;
}
