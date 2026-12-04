import { useEffect, useEffectEvent, useState } from 'react';
import { chatEvent, roomChannel } from '../../shared/chat.js';

export function useRealtimeRoom(roomId, { connect, onMessage, onSubscribed }) {
  const [status, setStatus] = useState('connecting');
  const connectRoom = useEffectEvent(() => connect());
  const deliver = useEffectEvent(onMessage);
  const reconcile = useEffectEvent(onSubscribed);

  useEffect(() => {
    setStatus('connecting');
    let active = true;
    const name = roomChannel(roomId);
    const client = connectRoom();
    const channel = client.subscribe(name);
    const receive = (message) => {
      if (active && message.roomId === roomId) deliver(message);
    };
    const subscribed = () => {
      if (!active) return;
      setStatus('live');
      reconcile();
    };
    const subscriptionError = () => {
      if (active) setStatus('offline');
    };
    const connectionChanged = ({ current }) => {
      if (active && current !== 'connected') {
        setStatus(current === 'connecting' ? 'connecting' : 'offline');
      }
    };

    channel.bind(chatEvent, receive);
    channel.bind('pusher:subscription_succeeded', subscribed);
    channel.bind('pusher:subscription_error', subscriptionError);
    client.connection.bind('state_change', connectionChanged);

    return () => {
      active = false;
      channel.unbind_all();
      client.connection.unbind('state_change', connectionChanged);
      client.unsubscribe(name);
      client.disconnect();
    };
  }, [roomId]);

  return status;
}
