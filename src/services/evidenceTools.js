import { fpsStatus } from '../components/fpsStatus.js';

export const clockFields = {
  eventUtc: { type: 'string', format: 'date-time' },
  captureUtc: { type: 'string', format: 'date-time' },
  frame: { type: 'integer', minimum: 0 },
};

function instant(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{3})?Z$/.test(value)) throw new Error('Use a full UTC time ending in Z.');
  const time = Date.parse(value);
  if (Number.isFinite(time) && new Date(time).toISOString() !== value.replace(/(\d\d)Z$/, (end, seconds) => value.includes('.') ? end : seconds + '.000Z')) throw new Error('Invalid calendar date.');
  if (!Number.isFinite(time)) throw new Error('Enter a valid UTC timestamp.');
  return time;
}

export function compareBanTimeline({ eventUtc, captureUtc, frame }) {
  if (!Number.isSafeInteger(frame) || frame < 0) throw new Error('Invalid frame.');
  const frameTime = instant(captureUtc) + frame * 1000 / 60;
  return { frameUtc: new Date(frameTime).toISOString(), deltaMs: Math.round(frameTime - instant(eventUtc)),
    provenance: 'Caller-supplied clocks', noticeDate: '2026-09-23', source: 'https://pubg.com/vi/news/11155' };
}

export function queryEvidenceTelemetry(reels, {player}) {
  return reels.filter(reel => reel.playerTags?.includes(player)).map(({_id, player, telemetry}) => ({
    _id, player, fps: telemetry?.fps ?? null, stability: fpsStatus(telemetry?.fps),
    verticalRecoilDeg: [...(telemetry?.verticalRecoilDeg ?? [])], syncOffsetMs: telemetry?.syncOffsetMs ?? null,
    provenance: 'Synthetic training telemetry',
  }));
}
