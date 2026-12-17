import { createHash, randomUUID } from 'node:crypto';
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import mongoose from 'mongoose';
import { MongoMemoryReplSet } from 'mongodb-memory-server-core';
import { createApp } from '../server/app.js';
import { Reel } from '../server/models/Reel.js';
import { migrateLegacyLikes, seedReels } from '../server/seed.js';

let mongo;
let server;
let baseURL;

before(async () => {
  mongo = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  await mongoose.connect(mongo.getUri());
  await seedReels();
  await new Promise((resolve, reject) => {
    server = createApp().listen(0, '127.0.0.1', resolve);
    server.once('error', reject);
  });
  baseURL = `http://127.0.0.1:${server.address().port}/api/v2/reels`;
});

after(async () => {
  if (server) await new Promise((resolve) => server.close(resolve));
  await mongoose.disconnect();
  if (mongo) await mongo.stop();
});

test('uses numeric defaults and rejects negative endorsement counts on the model', () => {
  assert.equal(new Reel().endorsements, 0);
  const errors = new Reel({ endorsements: -1 }).validateSync();
  assert.equal(errors.errors.endorsements.kind, 'min');
});

test('migrates legacy string likes and preserves an existing numeric count', async () => {
  const ids = Array.from({ length: 4 }, () => new mongoose.Types.ObjectId());
  try {
    await Reel.collection.insertMany([
      { _id: ids[0], likes: '12' },
      { _id: ids[1], likes: 'invalid' },
      { _id: ids[2], likes: '-4' },
      { _id: ids[3], likes: '90', endorsements: 7 },
    ]);
    await migrateLegacyLikes();
    await migrateLegacyLikes();
    const rows = await Reel.collection.find({ _id: { $in: ids } }).sort({ _id: 1 }).toArray();
    assert.deepEqual(rows.map((row) => row.endorsements), [12, 0, 0, 7]);
    assert.ok(rows.every((row) => !Object.hasOwn(row, 'likes')));
  } finally {
    await Reel.deleteMany({ _id: { $in: ids } });
  }
});

test('validates the ID before querying and returns 404 for absent reels', async () => {
  const bad = await fetch(`${baseURL}/bad-id/endorse`, { method: 'PATCH' });
  assert.equal(bad.status, 400);
  assert.deepEqual(await bad.json(), { error: 'Invalid reel ID.' });

  const missing = await fetch(`${baseURL}/${new mongoose.Types.ObjectId()}/endorse`, { method: 'PATCH', headers: { 'X-Voter-ID': randomUUID() } });
  assert.equal(missing.status, 404);
  assert.deepEqual(await missing.json(), { error: 'Reel not found.' });
});

test('preserves all 60 simultaneous endorsements and returns post-update counts', async () => {
  const id = '000000000000000000000001';
  const payloads = await Promise.all(Array.from({ length: 60 }, async () => {
    const response = await fetch(`${baseURL}/${id}/endorse`, { method: 'PATCH', headers: { 'X-Voter-ID': randomUUID() } });
    assert.equal(response.status, 200);
    return response.json();
  }));

  const stored = await Reel.findById(id).lean();
  assert.equal(stored.endorsements, 60);
  assert.deepEqual(
    payloads.map(({ endorsements }) => endorsements).sort((a, b) => a - b),
    Array.from({ length: 60 }, (_, index) => index + 1),
  );

  await seedReels();
  const reels = await fetch(baseURL).then((response) => response.json());
  assert.equal(reels.length, 3);
  assert.equal(reels[0].endorsements, 60);
});

test('rejects a missing voter identifier', async () => {
  const res = await fetch(baseURL + '/000000000000000000000002/endorse', { method: 'PATCH' });
  assert.equal(res.status, 400);
});

test('concurrent retries create one signature and one increment', async () => {
  const id = '000000000000000000000003';
  const before = await Reel.findById(id);
  const headers = { 'X-Voter-ID': randomUUID() };
  const requests = Array.from({length: 5}, () => fetch(baseURL + '/' + id + '/endorse', {method: 'PATCH', headers}));
  const responses = await Promise.all(requests);
  const voterHash = createHash('sha256').update(JSON.stringify(['127.0.0.1', headers['X-Voter-ID']])).digest('hex');
  assert.equal(await mongoose.model('AppealSignature').countDocuments({reelId: id, voterHash}), 1);
  assert.deepEqual(responses.map(r => r.status).sort(), [200,409,409,409,409]);
  assert.equal((await Reel.findById(id)).endorsements, before.endorsements + 1);
});
