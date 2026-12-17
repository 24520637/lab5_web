import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { setTimeout as wait } from 'node:timers/promises';
import { after, before, test } from 'node:test';
import mongoose from 'mongoose';
import { MongoMemoryReplSet } from 'mongodb-memory-server-core';
import Pusher from 'pusher';
import { createApp } from '../server/app.js';
import { startMessageStream } from '../server/changeStream.js';
import { Message } from '../server/models/Message.js';

let replica;
let server;
let stopStream;
let base;
const delivered = [];
const sendAttempts = [];
const streamErrors = [];
const signingKey = 'test-key';
const signingSecret = 'test-secret';

before(async () => {
  replica = await MongoMemoryReplSet.create({
    replSet: { count: 1, storageEngine: 'wiredTiger' },
  });
  await mongoose.connect(replica.getUri());
  const pusher = new Pusher({ appId: '1', key: signingKey, secret: signingSecret, cluster: 'eu' });
  const chat = {
    async verifyIdToken(token) {
      if (token === 'valid-member') return { uid: 'member-id', name: 'Archive Member' };
      if (token === 'valid-moderator') return { uid: 'mod-id', name: 'Room Moderator', chatModerator: true };
      throw Object.assign(new Error('Invalid test token'), { code: 'auth/invalid-id-token' });
    },
    authorizeChannel: (socket, channel) => pusher.authorizeChannel(socket, channel),
    async publish(channel, event, message) {
      sendAttempts.push(message._id);
      if (message.text === 'Retry delivery' && sendAttempts.filter((id) => id === message._id).length === 1) {
        throw new Error('Transient test failure');
      }
      delivered.push({ channel, event, message: JSON.parse(JSON.stringify(message)) });
    },
    reportError: (error) => streamErrors.push(error.message),
  };

  stopStream = await startMessageStream(chat);
  server = createApp({ chat }).listen(0, '127.0.0.1');
  await new Promise((resolve, reject) => {
    server.once('listening', resolve);
    server.once('error', reject);
  });
  base = `http://127.0.0.1:${server.address().port}/api/v2/chat`;
});

after(async () => {
  if (server) await new Promise((resolve) => server.close(resolve));
  await stopStream?.();
  await mongoose.disconnect();
  await replica?.stop();
});

function request(path, { token = 'valid-member', body } = {}) {
  return fetch(base + path, {
    method: body ? 'POST' : 'GET',
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
}

async function eventually(check) {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (check()) return;
    await wait(50);
  }
  assert.fail('Timed out waiting for a change stream delivery.');
}

test('requires verified tokens for history, writes, and channel authorization', async () => {
  const route = '/rooms/general/messages';
  for (const [path, body] of [
    [route, undefined],
    [route, { text: 'Unauthorized' }],
    ['/channel-auth', { socket_id: '11.22', channel_name: 'private-room-general' }],
  ]) {
    const missing = await request(path, { token: '', body });
    assert.equal(missing.status, 401);
    const rejected = await request(path, { token: 'invalid', body });
    assert.equal(rejected.status, 401);
  }
  assert.equal(await Message.countDocuments(), 0);
});

test('signs only valid private room channels using the Pusher server SDK', async () => {
  const path = '/channel-auth';
  const invalidSocket = await request(path, { body: { socket_id: 'invalid', channel_name: 'private-room-general' } });
  assert.equal(invalidSocket.status, 400);
  for (const channel of ['room-general', 'private-room-unknown']) {
    const rejected = await request(path, { body: { socket_id: '11.22', channel_name: channel } });
    assert.equal(rejected.status, 403);
  }
  const allowed = await request(path, { body: { socket_id: '11.22', channel_name: 'private-room-review' } });
  const expected = createHmac('sha256', signingSecret).update('11.22:private-room-review').digest('hex');
  assert.equal(allowed.status, 200);
  assert.deepEqual(await allowed.json(), { auth: signingKey + ':' + expected });
});

test('validates text and rooms, then uses verified identity for stored messages', async () => {
  const route = '/rooms/general/messages';
  for (const text of ['  ', 'x'.repeat(1001), 12]) {
    const response = await request(route, { body: { text } });
    assert.equal(response.status, 400);
  }
  assert.equal((await request('/rooms/missing/messages')).status, 404);

  const response = await request(route, {
    body: { text: '  Evidence note  ', senderUid: 'other', senderName: 'Other', role: 'moderator', roomId: 'review' },
  });
  assert.equal(response.status, 201);
  const saved = await response.json();
  assert.equal(saved.text, 'Evidence note');
  assert.equal(saved.roomId, 'general');
  assert.equal(saved.senderUid, 'member-id');
  assert.equal(saved.senderName, 'Archive Member');
  assert.equal(saved.role, 'member');
  assert.match(saved._id, /^[a-f0-9]{24}$/);
  assert.ok(Number.isFinite(Date.parse(saved.createdAt)));

  const moderator = await request('/rooms/review/messages', {
    token: 'valid-moderator', body: { text: 'Review note' },
  });
  assert.equal((await moderator.json()).role, 'moderator');
  const list = await request(route);
  assert.deepEqual(await list.json(), [saved]);
});

test('broadcasts the persisted message ID and retries a failed publication from the stream', async () => {
  const route = '/rooms/review/messages';
  const response = await request(route, { body: { text: 'Retry delivery' } });
  assert.equal(response.status, 201);
  const expected = await response.json();
  await eventually(() => delivered.some(({ message }) => message.text === expected.text));
  const relevant = delivered.filter(({ message }) => message.text === expected.text);
  assert.deepEqual(relevant, [{ channel: 'private-room-review', event: 'chat-message', message: expected }]);
  assert.equal(sendAttempts.filter((id) => id === expected._id).length, 2);
  assert.deepEqual(streamErrors, ['Transient test failure']);
});

test('retired coordination room is rejected', async () => {
  assert.equal((await request('/rooms/coordination/messages')).status, 404);
});

test('stream skips unlisted rooms before publishing the next allowed insert', async () => {
  const row = {senderUid:'member', senderName:'Member', role:'member', createdAt:new Date()};
  await Message.collection.insertMany([{...row,roomId:'coordination',text:'Excluded insert'},
    {...row,roomId:'general',text:'Allowed insert'}]);
  await eventually(() => delivered.some(({message}) => message.text === 'Allowed insert'));
  assert.ok(!delivered.some(({message}) => message.text === 'Excluded insert'));
});
