import mongoose from 'mongoose';
import { Reel } from './models/Reel.js';

const samples = [
  ['1', 'Opening input sequence', 'Himass', 'Keyboard capture', 'A synthetic keyboard timing sample.'],
  ['2', 'Pointer tracking review', 'TanVuu', 'Mouse capture', 'A synthetic pointer movement sample.'],
  ['3', 'Synchronized inputs', 'Himass and TanVuu', 'Combined capture', 'A synthetic keyboard and mouse timing sample.'],
];

export async function migrateLegacyLikes() {
  await Reel.collection.updateMany({ likes: { $exists: true } }, [
    {
      $set: {
        endorsements: {
          $ifNull: [
            '$endorsements',
            { $max: [0, { $convert: { input: '$likes', to: 'long', onError: 0, onNull: 0 } }] },
          ],
        },
      },
    },
    { $unset: 'likes' },
  ]);
}

export async function seedReels() {
  await migrateLegacyLikes();
  await Reel.bulkWrite(samples.map(([index, title, player, source, caption]) => ({
    updateOne: {
      filter: { _id: new mongoose.Types.ObjectId(index.padStart(24, '0')) },
      update: { $setOnInsert: { title, player, source, caption, videoPath: `/reels/sample-${index}.mp4`, endorsements: 0 } },
      upsert: true,
    },
  })));
}
