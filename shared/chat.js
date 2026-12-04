export const rooms = Object.freeze({
  general: 'General',
  review: 'Evidence review',
  coordination: 'Coordination',
});

export const messageLimit = 1000;
export const historyLimit = 100;
export const chatEvent = 'chat-message';

export function roomChannel(roomId) {
  return `private-room-${roomId}`;
}
