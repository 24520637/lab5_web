import { getApps, initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import Pusher from 'pusher-js';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};
const key = import.meta.env.VITE_PUSHER_KEY;
const cluster = import.meta.env.VITE_PUSHER_CLUSTER;

async function request(user, path, { body, signal } = {}) {
  const token = await user.getIdToken();
  const response = await fetch(`/api/v2/chat/${path}`, {
    method: body ? 'POST' : 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    signal,
  });

  const result = await response.json();
  if (!response.ok) throw new Error(result.error ?? 'The chat request could not be completed.');
  return result;
}

export function createChatServices() {
  if (!key || !cluster || Object.values(firebaseConfig).some((value) => !value)) return null;

  const firebase = getApps().find((app) => app.name === 'archive-chat') ??
    initializeApp(firebaseConfig, 'archive-chat');
  const auth = getAuth(firebase);

  return {
    observeUser: (next, onError) => onAuthStateChanged(auth, next, onError),
    signIn: () => signInWithPopup(auth, new GoogleAuthProvider()),
    signOut: () => signOut(auth),
    list: (user, roomId, signal) => request(user, `rooms/${roomId}/messages`, { signal }),
    send: (user, roomId, text, signal) => request(user, `rooms/${roomId}/messages`, { body: { text }, signal }),
    connect(user) {
      return new Pusher(key, {
        cluster,
        forceTLS: true,
        channelAuthorization: {
          customHandler({ socketId, channelName }, callback) {
            request(user, 'channel-auth', {
              body: { socket_id: socketId, channel_name: channelName },
            }).then((data) => callback(null, data), (error) => callback(error, null));
          },
        },
      });
    },
  };
}
