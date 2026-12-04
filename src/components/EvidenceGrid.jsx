function EvidenceCard({ clip }) {
  return (
    <li className="evidence-card">
      <h3>{clip.title}</h3>
      <p>{clip.location} · {clip.duration}</p>
      {clip.flagged && <small>Flagged for review</small>}
    </li>
  );
}

export function EvidenceGrid({ clips, page, pageSize = 6, onPageChange }) {
  const totalPages = Math.max(1, Math.ceil(clips.length / pageSize));
  const currentPage = Math.min(Math.max(page, 1), totalPages);
  const startIndex = (currentPage - 1) * pageSize;
  const visibleItems = clips.slice(startIndex, startIndex + pageSize);

  return (
    <>
      {visibleItems.length > 0 ? (
        <ul className="evidence-grid" aria-label="Evidence clips">
          {visibleItems.map((clip) => <EvidenceCard key={clip._id} clip={clip} />)}
        </ul>
      ) : (
        <p className="evidence-empty">
          No evidence clips to display.
        </p>
      )}

      <nav className="evidence-pagination" aria-label="Evidence pages">
        <button
          type="button"
          disabled={currentPage === 1}
          onClick={() => onPageChange(currentPage - 1)}
        >
          Previous
        </button>
        <p role="status">Page {currentPage} of {totalPages}</p>
        <button
          type="button"
          disabled={currentPage === totalPages}
          onClick={() => onPageChange(currentPage + 1)}
        >
          Next
        </button>
      </nav>
    </>
  );
}
