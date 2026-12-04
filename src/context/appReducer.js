export const initialAppState = Object.freeze({
  theme: 'dark',
  activeTab: 'reels',
});

export const tabLabels = Object.freeze({ reels: 'Reels', activity: 'Activity', archive: 'Evidence archive', chat: 'Messaging' });

export function appReducer(state, action) {
  switch (action.type) {
    case 'TOGGLE_THEME': {
      const theme = state.theme === 'dark' ? 'light' : 'dark';
      return { ...state, theme };
    }
    case 'SET_ACTIVE_TAB':
      if (!Object.hasOwn(tabLabels, action.tab) || state.activeTab === action.tab) {
        return state;
      }
      return { ...state, activeTab: action.tab };
    default:
      return state;
  }
}
