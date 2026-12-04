import { useContext, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import {
  AppDispatchContext,
  AppProvider,
  AppStateContext,
} from '../../src/context/AppProvider.jsx';

function DispatchProbe() {
  const dispatch = useContext(AppDispatchContext);
  const button = useRef(null);
  const renders = useRef(0);

  useEffect(() => {
    renders.current += 1;
    button.current.dataset.renders = String(renders.current);
  });

  return (
    <button ref={button} type="button" onClick={() => dispatch({ type: 'TOGGLE_THEME' })}>
      Toggle theme
    </button>
  );
}

function StateProbe() {
  const { theme } = useContext(AppStateContext);
  return <output>{theme}</output>;
}

createRoot(document.getElementById('root')).render(
  <AppProvider>
    <DispatchProbe />
    <StateProbe />
  </AppProvider>,
);
