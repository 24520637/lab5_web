import { useState } from 'react';
import { sampleClips } from '../data/sampleClips.js';
import { EvidenceGrid } from './EvidenceGrid.jsx';
import './evidence.css';

export function EvidenceLibrary() {
  const [clips, setClips] = useState([]);
  const [page, setPage] = useState(1);
  const [flaggedOnly, setFlaggedOnly] = useState(false);
  const loaded = clips.length > 0;
  const matchingClips = flaggedOnly ? clips.filter((clip) => clip.flagged) : clips;

  function toggleSampleClips() {
    setClips(loaded ? [] : sampleClips);
    setPage(1);
    setFlaggedOnly(false);
  }

  function toggleFlaggedOnly() {
    setFlaggedOnly(!flaggedOnly);
    setPage(1);
  }

  return (
    <section className="evidence-container" aria-labelledby="evidence-heading">
      <header className="evidence-header">
        <h2 id="evidence-heading">Evidence library</h2>
        <div className="evidence-actions">
          <button type="button" onClick={toggleSampleClips}>
            {loaded ? 'Clear clips' : 'Load sample clips'}
          </button>
          <button
            type="button"
            aria-pressed={flaggedOnly}
            disabled={!loaded}
            onClick={toggleFlaggedOnly}
          >
            Flagged only
          </button>
        </div>
      </header>
      <EvidenceGrid clips={matchingClips} page={page} onPageChange={setPage} />
    </section>
  );
}
