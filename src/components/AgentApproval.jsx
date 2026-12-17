import { useEffect, useRef } from 'react';
import { Send } from 'lucide-react';
import { rooms, messageLimit } from '../../shared/chat.js';
import { registerTool } from '../hooks/useEvidenceMcp.js';
import styles from './approval.module.css';

export function AgentApproval({ roomId, user, services }) {
  const dialog = useRef(null);
  const preview = useRef(null);
  useEffect(() => {
    const lifetime = new AbortController();
    const modal = dialog.current;
    let busy = false;
    registerTool({
      name: 'sendSupportMessage',
      description: 'Ask the signed-in reviewer to approve one message to the current room.',
      inputSchema: {
        type: 'object', additionalProperties: false, required: ['roomId', 'message'],
        properties: { roomId: { const: roomId, type: 'string' }, message: { type: 'string', minLength: 1, maxLength: messageLimit } },
      },
      annotations: { readOnlyHint: false, consequentialHint: true },
      async execute(input, client = {}) {
        const message = typeof input?.message === 'string' ? input.message.trim() : '';
        if (!message || input.roomId !== roomId || input.message.length > messageLimit ||
            Object.keys(input).some(key => key !== 'roomId' && key !== 'message')) {
          throw new Error('Invalid room or message.');
        }
        if (busy) throw new Error('A message is already awaiting approval.');
        const signal = client.signal ? AbortSignal.any([client.signal, lifetime.signal]) : lifetime.signal;
        signal.throwIfAborted();
        busy = true;
        let decision;
        function review() {
          signal.throwIfAborted();
          if (decision) return decision;
          preview.current.textContent = message;
          modal.returnValue = '';
          modal.showModal();
          modal.querySelector('button').focus();
          decision = new Promise((resolve) => {
            const cancel = () => modal.close('cancel');
            signal.addEventListener('abort', cancel, { once: true });
            modal.addEventListener('close', () => {
              signal.removeEventListener('abort', cancel);
              resolve(modal.returnValue === 'approve');
            }, { once: true });
          });
          return decision;
        }
        try {
          if (typeof client.requestUserInteraction !== 'function') throw new Error('Host approval is unavailable.');
          const reason = 'Review a message to ' + rooms[roomId] + ': ' + message;
          const result = await client.requestUserInteraction(Object.assign(review, { reason }));
          if (result === false) throw new Error('Message canceled.');
          if (!await review()) throw new Error('Message canceled.');
          signal.throwIfAborted();
          const saved = await services.send(user, roomId, message, signal);
          return { id: saved._id, roomId };
        } finally {
          if (modal.open) modal.close('cancel');
          busy = false;
        }
      },
    }, lifetime);
    return () => lifetime.abort();
  }, [roomId, user, services]);

  return <dialog ref={dialog} className={styles.approval} aria-labelledby="approval-title" aria-describedby="approval-preview">
    <h2 id="approval-title">Send to {rooms[roomId]}?</h2>
    <p>Review the message requested by your assistant.</p>
    <blockquote id="approval-preview" ref={preview} />
    <form method="dialog">
      <button value="cancel" type="submit">Cancel</button>
      <button value="approve" type="submit"><Send size={16} aria-hidden="true" /> Approve and send</button>
    </form>
  </dialog>;
}
