import mongoose from 'mongoose';
import { createApp } from './app.js';
import { startMessageStream } from './changeStream.js';
import { loadChatServices } from './chatServices.js';
import { seedReels } from './seed.js';

const port = Number(process.env.PORT ?? 4101);
const uri = process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017/lab5_reels';

let stopChat;

try {
  const chat = loadChatServices();
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  await seedReels();
  if (chat) stopChat = await startMessageStream(chat);
  const server = createApp({ chat }).listen(port, '127.0.0.1', () => {
    console.log(`Reels server listening at http://127.0.0.1:${port}`);
  });

  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.once(signal, () => server.close(async () => {
      await stopChat?.();
      await mongoose.disconnect();
    }));
  }
} catch (error) {
  console.error('Could not start the archive server:', error.message);
  await stopChat?.();
  await mongoose.disconnect();
  process.exitCode = 1;
}
