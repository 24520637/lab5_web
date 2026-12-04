# Exercise 0.1 AI Prompt Log

## P00 - Plan the work breakdown structure

> Read PROJECT_RULES.md first. If TASK_DECOMPOSITION.md already exists, read it and replace any stale content in place. Inspect the repository tree, package scripts, Git status, and any relevant React entry points. Write an English TASK_DECOMPOSITION.md for an application that starts with theme dark and activeTab reels. Specify the state shape, the actions and allowed values, the expected behavior for invalid actions, and who owns DOM synchronization. Define separate contexts for state and dispatch. Split the work into T01 setup, T02 reducer and provider, T03 interactive UI, T04 verification and failure audit, and T05 Git delivery. For each task, give its dependencies, deliverables, and observable acceptance criteria. Keep this planning step limited to the WBS.

## P01 - Set up the application (T01)

> Before changing files, read PROJECT_RULES.md and TASK_DECOMPOSITION.md in full, then use T01 and its acceptance criteria as the implementation checklist. Inspect the existing package files and use their setup where it fits. Configure React and Vite with modern JSX, provide an English HTML document with a viewport and an initial dark theme, and use createRoot and StrictMode at the application entry point. Keep the lockfile and ignore generated build output, test output, and node_modules. Provide commands for development, production build, preview, Node reducer tests, and Playwright Chromium tests. Use the existing package manager. Verify dependency installation and record the commands and outcomes.

<a id="p02a"></a>

## P02A - Reproduce the reducer and theme bugs (T02)

> Before writing the draft, read PROJECT_RULES.md and TASK_DECOMPOSITION.md in full. Use the T02 state contract and T04 audit acceptance criteria. Work in a temporary copy and keep the generated draft out of the deliverable. Generate a reducer with initial theme dark and tab reels. In the TOGGLE_THEME case, calculate the next theme, then deliberately reproduce the legacy side effect by assigning that theme to document.documentElement.dataset.theme before returning the new state. In a separate provider effect, reproduce the legacy inversion by assigning light for state dark and dark for state light. Keep the two context providers and valid tab transitions in place. Run the Node reducer test in the temporary copy and launch the app in Chromium. Capture the reducer exception and the HTML theme mismatch before applying the fixes. Preserve the exact failing snippets, commands, and observed values for the audit.

## P02B - Implement the pure reducer and split contexts (T02)

> Before editing code, read PROJECT_RULES.md and TASK_DECOMPOSITION.md in full, then follow the T02 state contract and acceptance criteria. Implement appReducer so it derives the next state only from state and action. Toggle between dark and light. Accept reels and activity for SET_ACTIVE_TAB, preserve the other field, and return the same object for invalid actions, invalid tabs, or a repeated tab selection. In AppProvider, pass state to AppStateContext and pass the function returned by useReducer directly to AppDispatchContext. Synchronize data-theme to the current theme in an effect that depends on theme. Run the Node tests with frozen input and without a DOM. Run a browser fixture with a dispatch-only consumer and a state consumer. Confirm that the state consumer observes dark, light, and dark again while the dispatch-only consumer renders once.

<a id="p03a"></a>

## P03A - Reproduce the legacy JSX bug (T03)

> Before writing the draft, read PROJECT_RULES.md and TASK_DECOMPOSITION.md in full. Use the T03 layout and accessibility criteria and the T04 audit criteria. In the temporary copy, prepare SectionPicker to accept className and pass it to the nav. Have .section-switch apply a wrapping flex layout with a gap. Deliberately reproduce the JSX mistake by calling SectionPicker with class="section-switch". Keep the nav name and controls intact. Open the real application entry point at 375 px in Chromium and check the computed display of the section picker. Save the exact JSX and the expected and received CSS values for the audit.

## P03B - Implement the interactive view (T03)

> Before editing the view, read PROJECT_RULES.md and TASK_DECOMPOSITION.md in full, then use the T03 acceptance criteria to guide implementation. Use English in the document language, controls, accessible names, content, and state readout. Wrap App with AppProvider and render Reels and Activity as explicitly typed buttons with aria-pressed inside the Choose a section navigation group. Pass className="section-switch" into SectionPicker and preserve wrapping on narrow screens. The Switch theme button should consume only AppDispatchContext. Show the selected section and expose theme and activeTab in a state panel. Run Chromium checks for the initial state, both theme transitions, computed color scheme, Tab and Enter navigation, visible focus, tab selection, and width at 375 px.

## P04 - Verify and document failures (T04)

> Before running checks or writing the audit, read PROJECT_RULES.md and TASK_DECOMPOSITION.md in full. Use T04 to organize verification and review the evidence from P02A and P03A. For each of the three reproduced defects, write an English audit entry with the linked failure prompt, failing code, reproduction and observed result, root cause, corrected diff, and a retest outcome from the corrected application. State that the draft reproductions were intentional. Search application code and dependencies for WebSocket effects tied to message state, Firebase v8 namespace APIs, obsolete Mongoose callbacks or connection options, outdated UI libraries, and WebMCP state changes without confirmation. Classify each using evidence from the exercise. Run the unit suite, Chromium suite, and production build, then check all Markdown for long dashes and consecutive hyphens.

## P05 - Review, commit, and push (T05)

> Before staging changes, read PROJECT_RULES.md and TASK_DECOMPOSITION.md in full and follow T05. Confirm that the application, tests, WBS, prompt log, and audit use English, and that each execution prompt instructs the AI to read both governing files. Review the diff for unrelated changes and check that local dependencies, build output, test output, and credentials are excluded. Group changes into focused commits and use the repository's feat and docs prefixes. Push the EX-0.1 branch to 24520637/lab5_web. Compare the remote SHA with local HEAD and verify that the working tree is clean.
