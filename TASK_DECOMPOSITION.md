# Lab 5 Work Breakdown Structure

## Exercise 0.1 - Pure useReducer and Split Context

### Objective

Build an interactive React demonstration of a pure reducer and separate contexts for application state and dispatch. The application opens in dark mode on Reels. Users can change the theme and active section independently.

### State contract

- Initial state is `{ theme: 'dark', activeTab: 'reels' }`.
- `TOGGLE_THEME` alternates between `dark` and `light` while retaining `activeTab`.
- `SET_ACTIVE_TAB` accepts a `tab` value of `reels` or `activity` and retains `theme`.
- An unknown action, an unsupported tab, or selection of the current tab returns the original state object.
- `AppProvider` calls `useReducer`. `AppStateContext` provides state, and `AppDispatchContext` provides the reducer's dispatch function directly.
- A provider effect synchronizes `document.documentElement.dataset.theme` with the current theme. The reducer works in Node without the DOM.

### T01 - Set up the application

Configure Vite, React, Node tests, and Playwright Chromium. Create an English HTML document, an application entry point using `createRoot` and `StrictMode`, a dependency lockfile, and scripts for development, build, and verification.

**Acceptance:** Dependencies install from the lockfile, and the build generates a browser entry point. Generated output and local dependencies are ignored by Git.

### T02 - Implement the reducer and split contexts

Depends on T01. Implement the state contract and give theme synchronization to the provider. Supply the bare dispatch function to consumers that only send actions.

**Acceptance:** Node tests cover both theme transitions, tab changes, immutable input, and state identity for ignored actions. A Chromium fixture confirms that a dispatch-only consumer renders once while the state consumer observes two theme changes.

### T03 - Build the interactive view

Depends on T02. Create a theme button, a navigation group for Reels and Activity, an active section, and a readout of the current values. Use English labels, visible keyboard focus, and responsive CSS.

**Acceptance:** Reels is selected on startup. Clicking the theme button changes the state readout, the root attribute, and the computed color scheme together. Tab and Enter can reach and select Activity. The theme persists when switching sections. The page fits at 375 px.

### T04 - Verify behavior and write the audit

Depends on T02 and T03. Run three controlled reproductions using draft application code with a reducer side effect, inverted theme synchronization, and an incorrect JSX prop. Run the same checks against the corrected implementation. Review all five full-stack patterns requested for the lab.

**Acceptance:** Each audit entry records its prompt, generated code, reproduction and observed failure, root cause, corrected diff, and retest result. Record the outcome of the unit suite, browser suite, production build, and five-pattern review. Use short hyphens in Markdown.

### T05 - Review, commit, and push

Depends on T04. Review tracked changes, the four Markdown files, and the remote configuration. Commit focused units of work, then push to `24520637/lab5_web`.

**Acceptance:** The remote branch resolves to the same commit as local `HEAD`, and the working tree is clean.

See [AI_PROMPT_LOG.md](AI_PROMPT_LOG.md) for the planning prompt and the execution prompts for T01 through T05.

## Exercise 0.2 - Zero-Effect Pagination and Container Queries

### Evidence grid contract

- Evidence records have a unique `_id`, a title, a location, a duration, and a flagged status. The demonstration uses local sample records.
- The library owns the loaded records, flagged filter, and requested page. It starts with an empty array and page 1. Loading sample records and changing the filter reset the page to 1.
- `EvidenceGrid` takes `clips`, `page`, an optional `pageSize` defaulting to 6, and `onPageChange`. It derives the effective page, page count, and visible records during render. Empty results have one logical page with disabled pagination.
- The evidence container drives the column count. Target one column below 30 rem, two from 30 rem, and three from 48 rem.

### T06 - Implement evidence state and pagination

Depends on T03. Add the sample library, controls, empty states, render-time pagination, and cards keyed by record ID. Mount the exercise alongside Exercise 0.1.

**Acceptance:** Load 13 clips, navigate six, six, and one clip across three pages, and return to earlier pages. Filter from the last page and return to page 1. Confirm the empty view, disabled boundaries, and DOM identity for a retained record after filtering.

### T07 - Implement container-responsive styling

Depends on T06. Reuse the app theme, replace rigid widths with a named inline-size container, use container query units for card padding, and use the dynamic viewport height for the page shell. Size evidence controls to at least 44 CSS pixels in both directions.

**Acceptance:** Confirm the column count at desktop and at 375 px. Change the container width at a fixed desktop viewport and confirm the grid responds. Check for horizontal overflow and visible keyboard focus on mobile.

### T08 - Verify, audit, and deliver Exercise 0.2

Depends on T06 and T07. Reproduce legacy faults in temporary drafts, rerun the checks on corrected code, and record the findings and five-pattern review in the shared audit. Verify Exercise 0.1 as part of the full suite. Record the exercise prompts in the shared prompt log and push focused commits to `EX-0`.

**Acceptance:** At least three confirmed draft failures have exact faulty code, prompt, tests, corrected diff, and retest results. The production build passes and the local and remote commit IDs match.
