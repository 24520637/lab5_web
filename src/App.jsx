import { useContext } from 'react';
import { EvidenceLibrary } from './components/EvidenceLibrary.jsx';
import { ThemeToggle } from './components/ThemeToggle.jsx';
import { AppDispatchContext, AppStateContext } from './context/AppProvider.jsx';
import { tabLabels } from './context/appReducer.js';

function ArchiveNavigation({ className }) {
  const { activeTab } = useContext(AppStateContext);
  const dispatch = useContext(AppDispatchContext);

  return (
    <nav className={className} aria-label="Choose a section">
      {Object.entries(tabLabels).map(([tab, label]) => (
        <button
          key={tab}
          type="button"
          aria-pressed={activeTab === tab}
          onClick={() => dispatch({ type: 'SET_ACTIVE_TAB', tab })}
        >
          {label}
        </button>
      ))}
    </nav>
  );
}

function ArchiveView() {
  const { activeTab } = useContext(AppStateContext);

  if (activeTab === 'reels') return <EvidenceLibrary />;

  return (
    <section className="activity-panel" aria-labelledby="activity-heading">
      <h2 id="activity-heading">Activity</h2>
      <dl>
        <div><dt>Archive scope</dt><dd>Himass and TanVuu</dd></div>
        <div><dt>Data source</dt><dd>Local sample archive</dd></div>
        <div><dt>Record status</dt><dd>Illustrative entries for the dashboard demo</dd></div>
      </dl>
    </section>
  );
}

export default function App() {
  return (
    <main className="dashboard">
      <header className="dashboard-header">
        <a className="brand" href="./" aria-label="Evidence archive home">
          <span className="brand-mark" aria-hidden="true">▦</span>
          Evidence Archive
        </a>
        <ThemeToggle />
      </header>

      <section className="archive-banner" aria-labelledby="archive-heading">
        <div>
          <p className="case-tag">#JusticeForHimassTanVuu</p>
          <h1 id="archive-heading">Evidence Dashboard</h1>
          <p>Browse a sample archive for the Himass and TanVuu case.</p>
        </div>
        <p className="archive-source">Demo records</p>
      </section>

      <ArchiveNavigation className="section-switch" />
      <ArchiveView />
    </main>
  );
}
