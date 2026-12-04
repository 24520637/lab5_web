import { useEffect, useRef, useState } from 'react';
import { ReelCard } from './ReelCard.jsx';
import './reels.css';

export function ReelFeed() {
  const [result, setResult] = useState({ status: 'loading', reels: [] });
  const [attempt, setAttempt] = useState(0);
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
      {result.status === 'loading' && <p role="status">Loading sample reels…</p>}
      {result.status === 'error' && (
        <div className="reel-notice">
          <p role="alert">Reels could not be loaded.</p>
          <button type="button" onClick={retry}>Retry loading reels</button>
        </div>
      )}
      {result.status === 'ready' && result.reels.length === 0 && <p>No reels are available.</p>}
      {result.reels.length > 0 && (
        <div className="reel-viewport" ref={viewport} tabIndex={0} role="region" aria-label="Vertical reel player">
          {result.reels.map((reel, index) => (
            <ReelCard key={reel._id} reel={reel} index={index} count={result.reels.length} onNavigate={navigate} />
          ))}
        </div>
      )}
    </section>
  );
}
