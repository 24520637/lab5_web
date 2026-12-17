import mongoose from 'mongoose';

const schema = new mongoose.Schema({
  reelId: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'Reel' },
  voterHash: { type: String, required: true },
}, { versionKey: false });
schema.index({ reelId: 1, voterHash: 1 }, { unique: true });

export const AppealSignature = mongoose.model('AppealSignature', schema);
