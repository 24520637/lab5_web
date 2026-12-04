import { memo, useContext } from 'react';
import { EvidenceLibrary } from './components/EvidenceLibrary.jsx';
import { AppDispatchContext, AppStateContext } from './context/AppProvider.jsx';
import { tabLabels } from './context/appReducer.js';

const ThemeButton = memo(function ThemeButton() {
  const dispatch = useContext(AppDispatchContext);

  return (
    <button className="theme-button" type="button" onClick={() => dispatch({ type: 'TOGGLE_THEME' })}>
      Switch theme
    </button>
  );
});

function SectionPicker({ className }) {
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

function StateReadout() {
  const { theme, activeTab } = useContext(AppStateContext);

  return (
    <aside className="readout" aria-labelledby="state-heading">
      <h2 id="state-heading">Current state</h2>
      <dl aria-live="polite">
        <div>
          <dt>theme</dt>
          <dd><code>{theme}</code></dd>
        </div>
        <div>
          <dt>activeTab</dt>
          <dd><code>{activeTab}</code></dd>
        </div>
      </dl>
    </aside>
  );
}

function ActiveSection() {
  const { activeTab } = useContext(AppStateContext);

  return (
    <section className="active-section" aria-labelledby="active-section-heading">
      <h2 id="active-section-heading">{tabLabels[activeTab]}</h2>
      <p>{activeTab === 'reels' ? 'This section opens when the app loads.' : 'Activity is the active section.'}</p>
    </section>
  );
}

export default function App() {
  return (
    <main className="workspace">
      <header className="intro">
        <p>Lab 5 / Exercise 0.1</p>
        <h1>Pure useReducer<br />&amp; Split Context</h1>
      </header>

      <div className="controls">
        <SectionPicker className="section-switch" />
        <ThemeButton />
      </div>

      <div className="panels">
        <ActiveSection />
        <StateReadout />
      </div>

      <EvidenceLibrary />
    </main>
  );
}
