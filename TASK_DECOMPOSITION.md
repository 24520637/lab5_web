# Exercise 0.1 Work Breakdown Structure

## Objective

Build an interactive React demonstration of a pure reducer and separate contexts for application state and dispatch. The application opens in dark mode on Reels. Users can change the theme and active section independently.

## State contract

- Initial state is `{ theme: 'dark', activeTab: 'reels' }`.
- `TOGGLE_THEME` alternates between `dark` and `light` while retaining `activeTab`.
- `SET_ACTIVE_TAB` accepts a `tab` value of `reels` or `activity` and retains `theme`.
- An unknown action, an unsupported tab, or selection of the current tab returns the original state object.
- `AppProvider` calls `useReducer`. `AppStateContext` provides state, and `AppDispatchContext` provides the reducer's dispatch function directly.
- A provider effect synchronizes `document.documentElement.dataset.theme` with the current theme. The reducer works in Node without the DOM.

## T01 - Set up the application

Configure Vite, React, Node tests, and Playwright Chromium. Create an English HTML document, an application entry point using `createRoot` and `StrictMode`, a dependency lockfile, and scripts for development, build, and verification.

**Acceptance:** Dependencies install from the lockfile, and the build generates a browser entry point. Generated output and local dependencies are ignored by Git.

## T02 - Implement the reducer and split contexts

Depends on T01. Implement the state contract and give theme synchronization to the provider. Supply the bare dispatch function to consumers that only send actions.

**Acceptance:** Node tests cover both theme transitions, tab changes, immutable input, and state identity for ignored actions. A Chromium fixture confirms that a dispatch-only consumer renders once while the state consumer observes two theme changes.

## T03 - Build the interactive view

Depends on T02. Create a theme button, a navigation group for Reels and Activity, an active section, and a readout of the current values. Use English labels, visible keyboard focus, and responsive CSS.

**Acceptance:** Reels is selected on startup. Clicking the theme button changes the state readout, the root attribute, and the computed color scheme together. Tab and Enter can reach and select Activity. The theme persists when switching sections. The page fits at 375 px.

## T04 - Verify behavior and write the audit

Depends on T02 and T03. Run three controlled reproductions using draft application code with a reducer side effect, inverted theme synchronization, and an incorrect JSX prop. Run the same checks against the corrected implementation. Review all five full-stack patterns requested for the lab.

**Acceptance:** Each audit entry records its prompt, generated code, reproduction and observed failure, root cause, corrected diff, and retest result. Record the outcome of the unit suite, browser suite, production build, and five-pattern review. Use short hyphens in Markdown.

## T05 - Review, commit, and push

Depends on T04. Review tracked changes, the four Markdown files, and the remote configuration. Commit focused units of work on `EX-0.1`, then push to `24520637/lab5_web`.

**Acceptance:** The remote branch resolves to the same commit as local `HEAD`, and the working tree is clean.

See [AI_PROMPT_LOG.md](AI_PROMPT_LOG.md) for the planning prompt and the execution prompts for T01 through T05.
