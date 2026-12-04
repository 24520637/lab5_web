import { useContext } from 'react';
import { AppDispatchContext } from '../context/AppProvider.jsx';

export function ThemeToggle() {
  const dispatch = useContext(AppDispatchContext);

  return (
    <button className="theme-toggle" type="button" onClick={() => dispatch({ type: 'TOGGLE_THEME' })}>
      <span aria-hidden="true">◐</span> Switch theme
    </button>
  );
}
