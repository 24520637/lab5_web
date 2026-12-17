import { useEffect, useRef, useState } from 'react';
import { historyLimit, messageLimit, rooms } from '../../shared/chat.js';
import { useRealtimeRoom } from '../hooks/useRealtimeRoom.js';
import './messaging.css';
import { AgentApproval } from './AgentApproval.jsx';

const timeFormat = new Intl.DateTimeFormat('en', { hour: 'numeric', minute: '2-digit' });
const connectionLabels = { connecting: 'Connecting', live: 'Live', offline: 'Disconnected' };

function mergeMessages(current, incoming) {
  const byId = new Map(current.map((message) => [message._id, message]));
  for (const message of incoming) byId.set(message._id, message);
  return [...byId.values()].sort((a, b) =>
    Date.parse(a.createdAt) - Date.parse(b.createdAt) || a._id.localeCompare(b._id),
  ).slice(-historyLimit);
}

function Room({ roomId, services, user }) {
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [pending, setPending] = useState(false);
  const [sendError, setSendError] = useState('');
  const [historyError, setHistoryError] = useState('');
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [revision, setRevision] = useState(0);

  const status = useRealtimeRoom(roomId, {
    connect: () => services.connect(user),
    onMessage: (message) => setMessages((current) => mergeMessages(current, [message])),
    onSubscribed: () => setRevision((value) => value + 1),
  });

  useEffect(() => {
    const controller = new AbortController();
    services.list(user, roomId, controller.signal).then((history) => {
      if (controller.signal.aborted) return;
      setMessages((current) => mergeMessages(current, history));
      setHistoryError('');
      setLoadingHistory(false);
    }, () => {
      if (controller.signal.aborted) return;
      setHistoryError('Message history could not be loaded.');
      setLoadingHistory(false);
    });
    return () => controller.abort();
  }, [services, user, roomId, revision]);

  async function send(event) {
    event.preventDefault();
    const text = draft.trim();
    if (pending || !text) return;
    setPending(true);
    setSendError('');

    try {
      const saved = await services.send(user, roomId, text);
      setMessages((current) => mergeMessages(current, [saved]));
      setDraft('');
    } catch {
      setSendError('Sending could not be confirmed. Check the room before retrying.');
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="message-room" aria-labelledby="room-heading">
      <AgentApproval roomId={roomId} onDraft={setDraft} />
      <header className="room-heading">
        <h2 id="room-heading">{rooms[roomId]}</h2>
        <span className="room-connection" data-state={status} role="status">{connectionLabels[status]}</span>
      </header>
      {status === 'offline' && <p className="room-notice">Live connection lost. Messages are refreshed when it reconnects.</p>}
      {historyError && (
        <div className="room-notice">
          <p role="alert">{historyError}</p>
          <button type="button" onClick={() => { setLoadingHistory(true); setRevision((value) => value + 1); }}>
            Retry history
          </button>
        </div>
      )}
      <div className="room-content" tabIndex={0} role="log" aria-live="polite" aria-label="Room messages">
        {loadingHistory && messages.length === 0 && <p>Loading messages…</p>}
        {!loadingHistory && !historyError && messages.length === 0 && <p>No messages yet.</p>}
        <ol className="message-list">
          {messages.map((message) => (
            <li key={message._id}>
              <div className="message-meta">
                <strong>{message.senderName}</strong>
                {message.role === 'moderator' && <span>Moderator</span>}
                <time dateTime={message.createdAt}>{timeFormat.format(new Date(message.createdAt))}</time>
              </div>
              <p>{message.text}</p>
            </li>
          ))}
        </ol>
      </div>
      <form className="message-composer" onSubmit={send}>
        <label htmlFor="message-text">Message</label>
        <div>
          <textarea
            id="message-text"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            maxLength={messageLimit}
            rows={2}
            readOnly={pending}
            required
          />
          <button type="submit" disabled={pending || !draft.trim()}>{pending ? 'Sending…' : 'Send'}</button>
        </div>
        {sendError && <p role="alert">{sendError}</p>}
      </form>
    </section>
  );
}

function AccountMessaging({ services }) {
  const [session, setSession] = useState({ loading: true, user: null });
  const [authError, setAuthError] = useState('');
  const [busy, setBusy] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const toggle = useRef(null);
  const [roomId, setRoomId] = useState('general');

  useEffect(() => services.observeUser(
    (user) => setSession({ loading: false, user }),
    () => {
      setSession({ loading: false, user: null });
      setAuthError('The sign-in service is unavailable.');
    },
  ), [services]);

  async function runAuth(action) {
    setBusy(true);
    setAuthError('');
    try {
      await action();
    } catch {
      setAuthError('The sign-in request could not be completed. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  if (session.loading) return <p role="status">Checking your session…</p>;

  return (
    <>
      {authError && <p role="alert">{authError}</p>}
      {session.user ? (
        <>
          <div className="chat-account">
            <p>Signed in as <strong>{session.user.displayName || 'Member'}</strong></p>
            <button type="button" disabled={busy} onClick={() => void runAuth(services.signOut)}>Sign out</button>
          </div>
          <div className="messaging-layout">
            <button type="button" className="room-toggle" aria-controls="room-list" aria-expanded={drawerOpen} ref={toggle} onClick={() => setDrawerOpen(!drawerOpen)}>Choose room</button>
            <nav id="room-list" data-open={drawerOpen} className="chat-rooms" aria-label="Chat rooms">
              {Object.entries(rooms).map(([id, label]) => (
                <button key={id} type="button" aria-pressed={roomId === id} onClick={() => {
                  setRoomId(id);
                  setDrawerOpen(false);
                  if (toggle.current?.offsetWidth) toggle.current.focus();
                }}>
                  {label}
                </button>
              ))}
            </nav>
            <Room key={`${session.user.uid}:${roomId}`} roomId={roomId} services={services} user={session.user} />
          </div>
        </>
      ) : (
        <div className="messaging-signin">
          <p>Sign in to join an archive discussion.</p>
          <button type="button" disabled={busy} onClick={() => void runAuth(services.signIn)}>
            Sign in with Google
          </button>
        </div>
      )}
    </>
  );
}

export function Messaging({ services }) {
  return (
    <section className="messaging" aria-labelledby="messaging-heading">
      <h1 id="messaging-heading">Archive chat</h1>
      <p>Verify #JusticeForHimassTanVuu evidence in Community Appeal Hub, or discuss tactics for Khiem &amp; Huong Giang in Hen Ho Nhung Khong Yeu.</p>
      {services ? <AccountMessaging services={services} /> : (
        <div className="messaging-signin">
          <p>Messaging is unavailable because the sign-in and realtime services are not configured.</p>
        </div>
      )}
    </section>
  );
}
