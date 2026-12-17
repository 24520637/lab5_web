import { useState } from 'react';
import { compareBanTimeline } from '../services/evidenceTools.js';

export function TimelineComparison() {
  const [result, setResult] = useState('');
  function compare(event) {
    event.preventDefault();
    const input = Object.fromEntries(new FormData(event.currentTarget));
    try {
      const comparison = compareBanTimeline({...input,frame:Number(input.frame)});
      setResult(comparison.frameUtc + ' · Frame minus event: ' + comparison.deltaMs + ' ms');
    } catch (error) { setResult(error.message); }
  }
  return <details><summary>Compare a 60 fps handcam frame</summary>
    <p>Enter the UTC times from your log and recording. The public sanction notice provides a date only.</p>
    <form onSubmit={compare}>
      <label>Ban log time (UTC) <input required name="eventUtc" placeholder="YYYY-MM-DDTHH:mm:ssZ" /></label>
      <label>Recording start (UTC) <input required name="captureUtc" placeholder="YYYY-MM-DDTHH:mm:ssZ" /></label>
      <label>Frame number <input required type="number" min="0" step="1" name="frame" /></label>
      <button type="submit">Compare times</button>
    </form><output aria-live="polite">{result}</output></details>;
}
