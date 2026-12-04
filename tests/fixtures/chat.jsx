import { createRoot } from 'react-dom/client';
import { Messaging } from '../../src/components/Messaging.jsx';
import { chatEvent, roomChannel } from '../../shared/chat.js';
import '../../src/styles.css';

const metrics = { created: 0, disconnected: 0, unbound: 0, unsubscribed: 0, active: 0, reads: 0 };
const listeners = new Set();
const subscriptions = new Map();
const history = new Map();
let nextId = 0;
let user = null;

function createMessage(roomId, text) {
  nextId += 1;
  return {
    _id: String(nextId).padStart(24, '0'),
    roomId,
    text,
    senderUid: 'fixture-user',
    senderName: 'Demo Reviewer',
    role: 'member',
    createdAt: new Date(Date.now() + nextId).toISOString(),
  };
}

function setUser(value) {
  user = value;
  for (const listener of listeners) listener(user);
}

const services = {
  observeUser(listener) {
    listeners.add(listener);
    listener(user);
    return () => listeners.delete(listener);
  },
  async signIn() { setUser({ displayName: 'Demo Reviewer', uid: 'fixture-user' }); },
  async signOut() { setUser(null); },
  async list(_user, roomId) {
    metrics.reads += 1;
    return [...(history.get(roomId) ?? [])];
  },
  async send(_user, roomId, text) {
    const message = createMessage(roomId, text);
    history.set(roomId, [...(history.get(roomId) ?? []), message]);
    subscriptions.get(roomChannel(roomId))?.events.get(chatEvent)?.(message);
    return message;
  },
  connect() {
    metrics.created += 1;
    metrics.active += 1;
    const stateHandlers = new Map();

    return {
      connection: {
        bind: (event, fn) => stateHandlers.set(event, fn),
        unbind: (event) => stateHandlers.delete(event),
      },
      subscribe(name) {
        const events = new Map();
        subscriptions.set(name, { events, stateHandlers });
        queueMicrotask(() => events.get('pusher:subscription_succeeded')?.());
        return {
          bind: (event, fn) => events.set(event, fn),
          unbind_all() {
            metrics.unbound += 1;
            events.clear();
          },
        };
      },
      unsubscribe(name) {
        metrics.unsubscribed += 1;
        subscriptions.delete(name);
      },
      disconnect() {
        metrics.disconnected += 1;
        metrics.active -= 1;
      },
    };
  },
};

window.chatFixture = {
  metrics,
  receive(roomId, text) {
    const message = createMessage(roomId, text);
    subscriptions.get(roomChannel(roomId))?.events.get(chatEvent)?.(message);
  },
  disconnect(roomId) {
    subscriptions.get(roomChannel(roomId))?.stateHandlers.get('state_change')?.({ current: 'unavailable' });
  },
  reconnect(roomId, missedText) {
    const message = createMessage(roomId, missedText);
    history.set(roomId, [...(history.get(roomId) ?? []), message]);
    subscriptions.get(roomChannel(roomId))?.events.get('pusher:subscription_succeeded')?.();
  },
};

createRoot(document.getElementById('root')).render(<main className="dashboard"><Messaging services={services} /></main>);
