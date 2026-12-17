import mongoose from 'mongoose';
import { MongoMemoryReplSet } from 'mongodb-memory-server-core';
import { createApp } from '../../server/app.js';
import { seedReels } from '../../server/seed.js';

const mongo = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
await mongoose.connect(mongo.getUri());
await seedReels();

const port = Number(process.env.PORT ?? 4101);
const server = createApp().listen(port, '127.0.0.1', () => {
  console.log(`Reels test server listening at http://127.0.0.1:${port}`);
});

async function stop() {
  await new Promise((resolve) => server.close(resolve));
  await mongoose.disconnect();
  await mongo.stop();
}

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => void stop());
}
