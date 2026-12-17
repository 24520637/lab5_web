import { createHash } from 'node:crypto';
import mongoose from 'mongoose';
import { AppealSignature } from '../models/AppealSignature.js';
import { Router } from 'express';
import { isObjectIdOrHexString } from 'mongoose';
import { Reel } from '../models/Reel.js';

export const reelsRouter = Router();

reelsRouter.get('/', async (_req, res) => {
  const reels = await Reel.find().sort({ _id: 1 }).lean();
  res.json(reels);
});

reelsRouter.patch('/:id/endorse', async (req, res) => {
  const { id } = req.params;
  if (!isObjectIdOrHexString(id)) {
    return res.status(400).json({ error: 'Invalid reel ID.' });
  }

  const voter = req.get('X-Voter-ID');
  if (!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(voter ?? '')) {
    return res.status(400).json({ error: 'A valid voter identifier is required.' });
  }
  const voterHash = createHash('sha256').update(JSON.stringify([req.ip, voter.toLowerCase()])).digest('hex');
  try {
    const updated = await mongoose.connection.transaction(async session => {
      const reel = await Reel.findByIdAndUpdate(id, { $inc: { endorsements: 1 } }, { new: true, session }).lean();
      if (reel) await AppealSignature.create([{ reelId: id, voterHash }], { session });
      return reel;
    });
    if (!updated) return res.status(404).json({ error: 'Reel not found.' });
    res.json(updated);
  } catch (error) {
    if (error.code !== 11000) throw error;
    const reel = await Reel.findById(id).select('endorsements').lean();
    res.status(409).json({ error: 'Already endorsed.', endorsements: reel?.endorsements });
  }
});
