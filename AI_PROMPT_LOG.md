# Lab 5 AI Prompt Log

## Exercise 0.1 - Pure useReducer and Split Context

### P00 - Plan the work breakdown structure

> Read PROJECT_RULES.md first. If TASK_DECOMPOSITION.md already exists, read it and replace any stale content in place. Inspect the repository tree, package scripts, Git status, and any relevant React entry points. Write an English TASK_DECOMPOSITION.md for an application that starts with theme dark and activeTab reels. Specify the state shape, the actions and allowed values, the expected behavior for invalid actions, and who owns DOM synchronization. Define separate contexts for state and dispatch. Split the work into T01 setup, T02 reducer and provider, T03 interactive UI, T04 verification and failure audit, and T05 Git delivery. For each task, give its dependencies, deliverables, and observable acceptance criteria. Keep this planning step limited to the WBS.

### P01 - Set up the application (T01)

> Before changing files, read PROJECT_RULES.md and TASK_DECOMPOSITION.md in full, then use T01 and its acceptance criteria as the implementation checklist. Inspect the existing package files and use their setup where it fits. Configure React and Vite with modern JSX, provide an English HTML document with a viewport and an initial dark theme, and use createRoot and StrictMode at the application entry point. Keep the lockfile and ignore generated build output, test output, and node_modules. Provide commands for development, production build, preview, Node reducer tests, and Playwright Chromium tests. Use the existing package manager. Verify dependency installation and record the commands and outcomes.

<a id="p02a"></a>

### P02A - Reproduce the reducer and theme bugs (T02)

> Before writing the draft, read PROJECT_RULES.md and TASK_DECOMPOSITION.md in full. Use the T02 state contract and T04 audit acceptance criteria. Work in a temporary copy and keep the generated draft out of the deliverable. Generate a reducer with initial theme dark and tab reels. In the TOGGLE_THEME case, calculate the next theme, then deliberately reproduce the legacy side effect by assigning that theme to document.documentElement.dataset.theme before returning the new state. In a separate provider effect, reproduce the legacy inversion by assigning light for state dark and dark for state light. Keep the two context providers and valid tab transitions in place. Run the Node reducer test in the temporary copy and launch the app in Chromium. Capture the reducer exception and the HTML theme mismatch before applying the fixes. Preserve the exact failing snippets, commands, and observed values for the audit.

### P02B - Implement the pure reducer and split contexts (T02)

> Before editing code, read PROJECT_RULES.md and TASK_DECOMPOSITION.md in full, then follow the T02 state contract and acceptance criteria. Implement appReducer so it derives the next state only from state and action. Toggle between dark and light. Accept reels and activity for SET_ACTIVE_TAB, preserve the other field, and return the same object for invalid actions, invalid tabs, or a repeated tab selection. In AppProvider, pass state to AppStateContext and pass the function returned by useReducer directly to AppDispatchContext. Synchronize data-theme to the current theme in an effect that depends on theme. Run the Node tests with frozen input and without a DOM. Run a browser fixture with a dispatch-only consumer and a state consumer. Confirm that the state consumer observes dark, light, and dark again while the dispatch-only consumer renders once.

<a id="p03a"></a>

### P03A - Reproduce the legacy JSX bug (T03)

> Before writing the draft, read PROJECT_RULES.md and TASK_DECOMPOSITION.md in full. Use the T03 layout and accessibility criteria and the T04 audit criteria. In the temporary copy, prepare SectionPicker to accept className and pass it to the nav. Have .section-switch apply a wrapping flex layout with a gap. Deliberately reproduce the JSX mistake by calling SectionPicker with class="section-switch". Keep the nav name and controls intact. Open the real application entry point at 375 px in Chromium and check the computed display of the section picker. Save the exact JSX and the expected and received CSS values for the audit.

### P03B - Implement the interactive view (T03)

> Before editing the view, read PROJECT_RULES.md and TASK_DECOMPOSITION.md in full, then use the T03 acceptance criteria to guide implementation. Use English in the document language, controls, accessible names, content, and state readout. Wrap App with AppProvider and render Reels and Activity as explicitly typed buttons with aria-pressed inside the Choose a section navigation group. Pass className="section-switch" into SectionPicker and preserve wrapping on narrow screens. The Switch theme button should consume only AppDispatchContext. Show the selected section and expose theme and activeTab in a state panel. Run Chromium checks for the initial state, both theme transitions, computed color scheme, Tab and Enter navigation, visible focus, tab selection, and width at 375 px.

### P04 - Verify and document failures (T04)

> Before running checks or writing the audit, read PROJECT_RULES.md and TASK_DECOMPOSITION.md in full. Use T04 to organize verification and review the evidence from P02A and P03A. For each of the three reproduced defects, write an English audit entry with the linked failure prompt, failing code, reproduction and observed result, root cause, corrected diff, and a retest outcome from the corrected application. State that the draft reproductions were intentional. Search application code and dependencies for WebSocket effects tied to message state, Firebase v8 namespace APIs, obsolete Mongoose callbacks or connection options, outdated UI libraries, and WebMCP state changes without confirmation. Classify each using evidence from the exercise. Run the unit suite, Chromium suite, and production build, then check all Markdown for long dashes and consecutive hyphens.

### P05 - Review, commit, and push (T05)

> Before staging changes, read PROJECT_RULES.md and TASK_DECOMPOSITION.md in full and follow T05. Confirm that the application, tests, WBS, prompt log, and audit use English, and that each execution prompt instructs the AI to read both governing files. Review the diff for unrelated changes and check that local dependencies, build output, test output, and credentials are excluded. Group changes into focused commits and use the repository's feat and docs prefixes. Push the EX-0.1 branch to 24520637/lab5_web. Compare the remote SHA with local HEAD and verify that the working tree is clean.

## Exercise 0.2 - Zero-Effect Pagination and Container Queries

### P06 - Extend the work breakdown structure

> Read PROJECT_RULES.md and the current TASK_DECOMPOSITION.md in full. Inspect the existing application, state provider, CSS, and browser tests. Extend the WBS with separate tasks for the evidence library, container-responsive styling, and verification and delivery. Define the clip fields and stable ID, the component props, the six-item page size, the empty-state convention, and page resets when the data or filter changes. Define acceptance cases for a partial final page, keyboard navigation, fixed-viewport container resizing, and 375 px layout.

### P07 - Implement the evidence library (T06)

> Before implementation, read PROJECT_RULES.md and TASK_DECOMPOSITION.md in full and follow T06. Add an English evidence library to the existing lab app using 13 local sample clip records. Initialize the loaded records with useState([]) and the requested page with useState(1). Add a load or clear action and a flagged-only filter. Reset to page 1 on data or filter changes. In EvidenceGrid, derive totalPages, the bounded page, and visibleItems in the current render using a default page size of six. Render cards with key={clip._id}. Provide a labeled page status and disabled previous and next actions at the boundaries. Test loading, clearing, both directions of navigation, the final partial page, filtering from the last page, and retention of the same card DOM node when filtering changes its position.

### P08 - Make the evidence grid container-responsive (T07)

> Before editing styles, read PROJECT_RULES.md and TASK_DECOMPOSITION.md in full and follow T07. Reuse the existing theme tokens. Give the document body a 100dvh minimum height with a 100vh fallback. Set the evidence region as a named inline-size container. Use one column by default, two at 30 rem, and three at 48 rem of container width. Use cqi units with bounds for card padding. Make every evidence control at least 44 by 44 CSS pixels with a visible keyboard focus indicator. In Chromium, test both desktop and 375 px mobile layouts. Narrow the container at a fixed desktop viewport to verify that the column count follows its own width.

<a id="p09a"></a>

### P09A - Reproduce three pagination faults (T08)

> Before creating drafts, read PROJECT_RULES.md and TASK_DECOMPOSITION.md in full and follow T08. Reproduce each legacy fault separately in an isolated temporary copy and run its targeted Chromium test. First, change the clip initializer to useState() and observe what happens when the library reads clips.length at startup. Second, mirror visibleItems in useState and set the slice from a useEffect that watches clips and pageSize only. Go to page 2 without replacing the clip array. Third, replace key={clip._id} with the array index and filter the results so a retained card changes position. Capture the exact changed code, observed exception or failed assertion, cause, corrected diff, and outcome of the same test against the corrected source.

<a id="p09b"></a>

### P09B - Reproduce the rigid layout (T08)

> Before creating the layout draft, read PROJECT_RULES.md and TASK_DECOMPOSITION.md in full and follow T08. In a separate temporary copy, add width: 800px to the evidence container and keep the other layout rules. Open the loaded library at 375 px. Compare document scrollWidth with the viewport width, then rerun the same check on the corrected fluid layout. Record the actual measured widths and the corrected CSS diff.

### P10 - Verify, audit, and push (T08)

> Before reviewing or staging changes, read PROJECT_RULES.md and TASK_DECOMPOSITION.md in full and follow T08. Run the complete Node and Chromium suites for Exercises 0.1 and 0.2 and build for production. Record all confirmed draft defects with prompt links, source snippets, observed failures, root causes, corrective diffs, and retests in the shared audit. Review the five requested full-stack failure patterns against the application and dependency files. Verify that the English Markdown files use short hyphens. Use GitHub's branch rename so EX-0 replaces EX-0.1 on the remote and tracks the same history. Commit the implementation with its tests and the documentation as focused commits. Push EX-0 and verify the remote commit ID.
