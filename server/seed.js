import { AppealSignature } from './models/AppealSignature.js';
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
  await AppealSignature.createIndexes();
  await migrateLegacyLikes();
  await Reel.bulkWrite(samples.map(([index, title, player, source, caption]) => ({
    updateOne: {
      filter: { _id: new mongoose.Types.ObjectId(index.padStart(24, '0')) },
      update: { $set: { playerTags: player.split(' and '), stage: index === '3' ? 'Finals' : 'Group stage',
        telemetry: { fps: [58, 60, 54][Number(index) - 1], verticalRecoilDeg: [0, 0.4 * Number(index), 0.1], syncOffsetMs: Number(index) - 2 },
      }, $setOnInsert: { title, player, source, caption, videoPath: `/reels/sample-${index}.mp4`, endorsements: 0 } },
      upsert: true,
    },
  })));
}
