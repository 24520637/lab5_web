import { useState } from 'react';
import { sampleClips } from '../data/sampleClips.js';
import { EvidenceGrid } from './EvidenceGrid.jsx';
import './evidence.css';
import { useEvidenceMcp } from '../hooks/useEvidenceMcp.js';

export function EvidenceLibrary() {
  const [clips, setClips] = useState([]);
  const [flaggedOnly, setFlaggedOnly] = useState(false);
  const [page, setPage] = useState(1);
  const loaded = clips.length > 0;
  useEvidenceMcp(clips);
  const matchingClips = flaggedOnly ? clips.filter((clip) => clip.flagged) : clips;

  function toggleSampleClips() {
    setClips(loaded ? [] : sampleClips);
    setFlaggedOnly(false);
    setPage(1);
  }

  function toggleFlaggedOnly() {
    setFlaggedOnly(!flaggedOnly);
    setPage(1);
  }

  return (
    <section className="evidence-container" aria-labelledby="evidence-heading">
      <header className="evidence-header">
        <div>
          <h2 id="evidence-heading">Evidence library</h2>
          <p className="result-count">{matchingClips.length} clips</p>
        </div>
        <div className="evidence-actions">
          <button className="archive-action" type="button" onClick={toggleSampleClips}>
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
