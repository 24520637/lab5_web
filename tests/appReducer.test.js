import assert from 'node:assert/strict';
import test from 'node:test';
import { appReducer, initialAppState } from '../src/context/appReducer.js';

test('toggles theme in both directions without a DOM or mutation', () => {
  const toggle = Object.freeze({ type: 'TOGGLE_THEME' });
  const light = appReducer(initialAppState, toggle);

  assert.deepEqual(light, { theme: 'light', activeTab: 'reels' });
  assert.deepEqual(appReducer(initialAppState, toggle), light);
  assert.deepEqual(appReducer(Object.freeze(light), toggle), initialAppState);
  assert.deepEqual(initialAppState, { theme: 'dark', activeTab: 'reels' });
});

test('changes the active tab while retaining the current theme', () => {
  const state = Object.freeze({ theme: 'light', activeTab: 'reels' });
  const activity = appReducer(state, { type: 'SET_ACTIVE_TAB', tab: 'activity' });

  assert.deepEqual(activity, { theme: 'light', activeTab: 'activity' });
  assert.deepEqual(appReducer(activity, { type: 'SET_ACTIVE_TAB', tab: 'reels' }), state);
});

test('keeps the old state identity for unsupported actions and unchanged tabs', () => {
  for (const action of [
    { type: 'UNKNOWN' },
    { type: 'SET_ACTIVE_TAB', tab: 'invalid' },
    { type: 'SET_ACTIVE_TAB', tab: 'toString' },
    { type: 'SET_ACTIVE_TAB', tab: 'reels' },
  ]) {
    assert.strictEqual(appReducer(initialAppState, action), initialAppState);
  }
});

import { fpsStatus } from '../src/components/fpsStatus.js';
test('classifies the specified FPS intervals without rounding', () => {
  assert.deepEqual([54.9,55,59,59.3,59.4,60,60.1].map(fpsStatus), ['DESYNC','MARGINAL','MARGINAL','UNCLASSIFIED','NOMINAL','NOMINAL','UNCLASSIFIED']);
});
