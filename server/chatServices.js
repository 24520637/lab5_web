import { applicationDefault, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import Pusher from 'pusher';

export function loadChatServices(env = process.env) {
  const keys = ['FIREBASE_PROJECT_ID', 'PUSHER_APP_ID', 'PUSHER_KEY', 'PUSHER_SECRET', 'PUSHER_CLUSTER'];
  if (keys.every((key) => !env[key])) return null;
  const missing = keys.filter((key) => !env[key]);
  if (missing.length) throw new Error(`Missing chat configuration: ${missing.join(', ')}`);

  const firebase = initializeApp({
    projectId: env.FIREBASE_PROJECT_ID,
    credential: applicationDefault(),
  });
  const auth = getAuth(firebase);
  const pusher = new Pusher({
    appId: env.PUSHER_APP_ID,
    key: env.PUSHER_KEY,
    secret: env.PUSHER_SECRET,
    cluster: env.PUSHER_CLUSTER,
    useTLS: true,
    timeout: 5000,
  });

  return {
    verifyIdToken: (token) => auth.verifyIdToken(token),
    authorizeChannel: (socketId, channel) => pusher.authorizeChannel(socketId, channel),
    publish: (channel, event, message) => pusher.trigger(channel, event, message),
  };
}
