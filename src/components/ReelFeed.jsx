import { useEffect, useRef, useState } from 'react';
import { ReelCard } from './ReelCard.jsx';
import './reels.css';

import { useEvidenceMcp } from '../hooks/useEvidenceMcp.js';
import { TimelineComparison } from './TimelineComparison.jsx';

export function ReelFeed() {
  const [result, setResult] = useState({ status: 'loading', reels: [] });
  const [attempt, setAttempt] = useState(0);
  const [player, setPlayer] = useState('All');
  const [stage, setStage] = useState('All');
  const visible = result.reels.filter(reel =>
    (player === 'All' || reel.playerTags?.includes(player)) && (stage === 'All' || reel.stage === stage));
  useEvidenceMcp(result.reels);
  const viewport = useRef(null);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const response = await fetch('/api/v2/reels', { signal: controller.signal });
        if (!response.ok) throw new Error('Could not load the reels.');
        const reels = await response.json();
        if (!Array.isArray(reels)) throw new Error('Invalid reel data.');
        if (!controller.signal.aborted) setResult({ status: 'ready', reels });
      } catch {
        if (!controller.signal.aborted) setResult({ status: 'error', reels: [] });
      }
    }

    void load();
    return () => controller.abort();
  }, [attempt]);

  function navigate(index) {
    const target = viewport.current.children[index];
    viewport.current.scrollTo({ top: target.offsetTop });
    target.querySelector('button').focus({ preventScroll: true });
  }

  function retry() {
    setResult({ status: 'loading', reels: [] });
    setAttempt(attempt + 1);
  }

  return (
    <section className="reel-feed" aria-labelledby="reel-feed-title">
      <h1 id="reel-feed-title">Handcam reels</h1>
      <TimelineComparison />
      <details><summary>Case timeline and sample data</summary>
        <p>On September 23, 2026, PUBG announced sanctions following its Asia Stars investigation. These training reels use synthetic recoil and timing traces.</p>
        <a href="https://pubg.com/vi/news/11155">Read the official investigation findings</a>
      </details>
      <div className="reel-filters">
        <div><label htmlFor="filter-player">Player</label> <select id="filter-player" value={player} onChange={event => setPlayer(event.target.value)}>
          {['All','Himass','TanVuu'].map(name => <option key={name}>{name}</option>)}
        </select></div>
        <div><label htmlFor="filter-stage">Stage</label> <select id="filter-stage" value={stage} onChange={event => setStage(event.target.value)}>
          {['All','Group stage','Finals'].map(name => <option key={name}>{name}</option>)}
        </select></div>
      </div>
      {result.status === 'loading' && <p role="status">Loading sample reels…</p>}
      {result.status === 'error' && (
        <div className="reel-notice">
          <p role="alert">Reels could not be loaded.</p>
          <button type="button" onClick={retry}>Retry loading reels</button>
        </div>
      )}
      {result.status === 'ready' && visible.length === 0 && <p>No reels match these filters.</p>}
      {visible.length > 0 && (
        <div className="reel-viewport" ref={viewport} tabIndex={0} role="region" aria-label="Vertical reel player">
          {visible.map((reel, index) => (
            <ReelCard key={reel._id} reel={reel} index={index} count={visible.length} onNavigate={navigate} />
          ))}
        </div>
      )}
    </section>
  );
}
