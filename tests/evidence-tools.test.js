import {test} from 'node:test';
import assert from 'node:assert/strict';
import {compareBanTimeline,queryEvidenceTelemetry} from '../src/services/evidenceTools.js';
const input = {captureUtc:'2026-09-23T00:00:00Z', eventUtc:'2026-09-23T00:00:01Z', frame:60};
test('frame 60 aligns with the event',()=>assert.equal(compareBanTimeline(input).deltaMs,0));
test('rejects a date without a clock',()=>assert.throws(()=>compareBanTimeline({...input,eventUtc:'2026-09-23'})));
test('rejects fractional frames',()=>assert.throws(()=>compareBanTimeline({...input,frame:0.5})));
test('query returns isolated recoil samples',()=>{
  const samples=[1,2];
  const [row]=queryEvidenceTelemetry([{playerTags:['Himass'],telemetry:{verticalRecoilDeg:samples}}],{player:'Himass'});
  row.verticalRecoilDeg.pop();
  assert.deepEqual(samples,[1,2]);
});
