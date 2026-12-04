import { lazy, Suspense, useContext } from 'react';
import { ReelFeed } from './components/ReelFeed.jsx';
import { EvidenceLibrary } from './components/EvidenceLibrary.jsx';
import { ThemeToggle } from './components/ThemeToggle.jsx';
import { AppDispatchContext, AppStateContext } from './context/AppProvider.jsx';
import { tabLabels } from './context/appReducer.js';

const ChatView = lazy(() => import('./components/ConfiguredMessaging.jsx'));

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

  if (activeTab === 'reels') return <ReelFeed />;
  if (activeTab === 'archive') return <EvidenceLibrary />;
  if (activeTab === 'chat') return <Suspense fallback={<p role="status">Loading chat…</p>}><ChatView /></Suspense>;

  return (
    <section className="activity-panel" aria-labelledby="activity-heading">
      <h2 id="activity-heading">Activity</h2>
      <dl>
        <div><dt>Archive scope</dt><dd>#JusticeForHimassTanVuu</dd></div>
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

      <ArchiveNavigation className="section-switch" />
      <ArchiveView />
    </main>
  );
}
