import { setTimeout as wait } from 'node:timers/promises';
import { chatEvent, roomChannel, rooms } from '../shared/chat.js';
import { Message, messageView } from './models/Message.js';

const insertPipeline = [{ $match: { operationType: 'insert', 'fullDocument.roomId': { $in: Object.keys(rooms) } } }];

export async function startMessageStream({ publish, reportError = (error) => {
  console.error('Chat stream failed:', error.name);
} }) {
  const topology = await Message.db.db.admin().command({ hello: 1 });
  if (!topology.setName && topology.msg !== 'isdbgrid') {
    throw new Error('Messaging requires a MongoDB replica set or sharded cluster.');
  }

  await Message.createCollection();
  async function currentOperationTime() {
    const clock = await Message.db.db.command({ find: Message.collection.name, filter: {}, limit: 1, singleBatch: true, projection: { _id: 1 } });
    return clock.operationTime ?? clock.$clusterTime?.clusterTime;
  }

  let startAtOperationTime = await currentOperationTime();
  let stream;
  let resumeAfter;
  const shutdown = new AbortController();

  async function consume() {
    while (!shutdown.signal.aborted) {
      try {
        const position = resumeAfter ? { resumeAfter } : { startAtOperationTime };
        stream = Message.watch(insertPipeline, { ...position, maxAwaitTimeMS: 1000 });
        while (!shutdown.signal.aborted) {
          const change = await stream.next();
          if (shutdown.signal.aborted) break;
          const message = messageView(change.fullDocument);
          await publish(roomChannel(message.roomId), chatEvent, message);
          resumeAfter = change._id;
        }
      } catch (error) {
        if (shutdown.signal.aborted) break;
        reportError(error);
        if (error.code === 286) {
          resumeAfter = undefined;
          startAtOperationTime = await currentOperationTime().catch(() => startAtOperationTime);
        }
      } finally {
        await stream?.close().catch(reportError);
        stream = undefined;
      }
      if (!shutdown.signal.aborted) await wait(1000, undefined, { signal: shutdown.signal }).catch(() => {});
    }
  }

  const worker = consume();
  return async function close() {
    shutdown.abort();
    await stream?.close().catch(reportError);
    await worker;
  };
}
