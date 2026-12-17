import mongoose from 'mongoose';

const reelSchema = new mongoose.Schema({
  title: { type: String, required: true },
  player: { type: String, required: true },
  source: { type: String, required: true },
  caption: { type: String, required: true },
  videoPath: { type: String, required: true },
  stage: String,
  playerTags: [String],
  telemetry: { fps: Number, verticalRecoilDeg: [Number], syncOffsetMs: Number },
  endorsements: { type: Number, default: 0, min: 0 },
}, { versionKey: false });

export const Reel = mongoose.model('Reel', reelSchema);
