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

  const updated = await Reel.findByIdAndUpdate(
    id,
    { $inc: { endorsements: 1 } },
    { new: true, runValidators: true },
  ).lean();

  if (!updated) {
    return res.status(404).json({ error: 'Reel not found.' });
  }

  res.json(updated);
});
