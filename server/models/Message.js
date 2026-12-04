import mongoose from 'mongoose';
import { messageLimit, rooms } from '../../shared/chat.js';

const messageSchema = new mongoose.Schema({
  roomId: { type: String, required: true, enum: Object.keys(rooms) },
  senderUid: { type: String, required: true, maxlength: 128 },
  senderName: { type: String, required: true, trim: true, maxlength: 80 },
  role: { type: String, enum: ['member', 'moderator'], default: 'member', required: true },
  text: { type: String, required: true, trim: true, maxlength: messageLimit },
}, { timestamps: true, versionKey: false });

messageSchema.index({ roomId: 1, createdAt: -1, _id: -1 });

export const Message = mongoose.model('Message', messageSchema);

export function messageView({ _id, roomId, senderUid, senderName, role, text, createdAt }) {
  return { _id: _id.toString(), roomId, senderUid, senderName, role, text, createdAt };
}
