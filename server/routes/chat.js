import { Router, json } from 'express';
import { historyLimit, messageLimit, roomChannel, rooms } from '../../shared/chat.js';
import { requireFirebaseToken } from '../middleware/firebaseToken.js';
import { Message, messageView } from '../models/Message.js';

export function createChatRouter({ verifyIdToken, authorizeChannel }) {
  const router = Router();
  router.use(requireFirebaseToken(verifyIdToken));
  router.use(json({ limit: '12kb' }));

  router.param('roomId', (_req, res, next, roomId) => {
    if (!Object.hasOwn(rooms, roomId)) return res.status(404).json({ error: 'Room not found.' });
    next();
  });

  router.get('/rooms/:roomId/messages', async (req, res) => {
    const recent = await Message.find({ roomId: req.params.roomId })
      .sort({ createdAt: -1, _id: -1 })
      .limit(historyLimit)
      .lean();
    res.json(recent.reverse().map(messageView));
  });

  router.post('/rooms/:roomId/messages', async (req, res) => {
    const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    if (!text || text.length > messageLimit) {
      return res.status(400).json({ error: `Enter a message between 1 and ${messageLimit} characters.` });
    }

    const identity = req.identity;
    const displayName = typeof identity.name === 'string' ? identity.name.trim().slice(0, 80) : '';
    const saved = await Message.create({
      roomId: req.params.roomId,
      senderUid: identity.uid,
      senderName: displayName || 'Member',
      role: identity.chatModerator === true ? 'moderator' : 'member',
      text,
    });
    res.status(201).json(messageView(saved));
  });

  router.post('/channel-auth', (req, res) => {
    const { socket_id: socketId, channel_name: channelName } = req.body ?? {};
    if (typeof socketId !== 'string' || !/^\d{1,20}\.\d{1,20}$/.test(socketId)) {
      return res.status(400).json({ error: 'Invalid socket ID.' });
    }
    if (!Object.keys(rooms).some((roomId) => roomChannel(roomId) === channelName)) {
      return res.status(403).json({ error: 'Channel is not allowed.' });
    }
    res.json(authorizeChannel(socketId, channelName));
  });

  return router;
}
