# Sprint 1 AI Prompt Log

## P01 - Implement the application state

> Read PROJECT_RULES.md in full before editing. Build a pure appReducer with initial theme dark and activeTab reels. Implement TOGGLE_THEME and SET_ACTIVE_TAB for reels and activity. Return the original object for an unsupported or unchanged action. In AppProvider, expose state and the useReducer dispatch function through separate React contexts. Synchronize the root data-theme attribute in an effect that depends only on theme. Test the reducer in Node with frozen state and verify both theme directions and tab changes.

## P02 - Build the integrated dashboard shell

> Read PROJECT_RULES.md in full before editing. Build a single English evidence dashboard for the #JusticeForHimassTanVuu archive. Keep the data clearly labeled as illustrative. Use one header with a ThemeToggle that only consumes dispatch, one navigation group for Reels and Activity, the evidence library as the default view, and an Activity view showing the archive scope and data source. Expose the selected section with aria-pressed, render a semantic main region, and use a visible keyboard focus indicator. Verify that the theme remains selected when the user changes sections.

## P03 - Implement the evidence library

> Read PROJECT_RULES.md in full before editing. Start the loaded clip collection with useState([]), add an explicit action to load 13 local sample records, and let the user clear the archive or filter flagged records. Each record must have a unique _id, title, player, source, duration, and flag. Reset the requested page when loading, clearing, or changing the filter. In EvidenceGrid, derive the page count, bounded page, and visible items in render with a default page size of six. Use clip._id for the React key. Render clear empty feedback, an announced page position, and disabled boundary buttons. Verify that the first two pages have six cards each, the last has one card, the filter resets to page 1, and a retained clip keeps its DOM node when filtering changes its position.

## P04 - Style and profile the dashboard

> Read PROJECT_RULES.md in full before editing. Style a responsive archive with dark and light palettes, a fluid shell with a 100dvh minimum height, 44 by 44 CSS pixel controls, and a named inline-size container around the evidence grid. Use a one-column default, two columns from a 30 rem container width, three from 48 rem, and cqi units for responsive card padding. Use Chromium to measure overflow at 375 px and shrink the container at a fixed desktop viewport to isolate container behavior. Start the React DevTools Profiler after loading the clips, then click Next, Next, and Previous. Confirm that each commit includes EvidenceGrid and that zero of the three commits include ThemeToggle.

<a id="p05a"></a>

## P05A - Reproduce the state and JSX failures

> Read PROJECT_RULES.md in full before editing any draft. Create an isolated temporary copy for each failure. In one copy, make the reducer write document.documentElement.dataset.theme before returning. In a second copy, make the provider map dark to light and light to dark. In a third copy, pass class to ArchiveNavigation even though the component accepts className. Run the matching Node or Chromium test after each edit and record the exact code, failed assertion or exception, root cause, corrected diff, and passing retest on the integrated dashboard.

<a id="p05b"></a>

## P05B - Reproduce the archive and responsive failures

> Read PROJECT_RULES.md in full before editing any draft. Use separate temporary copies for four fault variants. Drop the empty-array initializer for clips. Next, mirror the page slice through a state-setting effect with dependencies on clips and pageSize but no startIndex. Next, use the index as the card key even though filtering changes card order. Finally, add an 800 px width to the evidence container. Run each matching Chromium check on its variant. Capture the observed values before correction and repeat the checks on the integrated dashboard. Keep temporary draft code out of the commit.

## P06 - Final verification, audit, and delivery

> Read PROJECT_RULES.md in full before reviewing or staging. Run the complete unit and Chromium suites and build for production. Record only confirmed application defects with a linked prompt, exact generated code, reproduction, root cause, corrected diff, and retest. Rerun the five-pattern review for WebSocket effects, Firebase namespaces, Mongoose callbacks and options, obsolete UI packages, and unconfirmed WebMCP writes. Document the actual React DevTools capture. Keep the documentation in English, use short hyphens, and omit the separate WBS. Make at least two focused commits on EX-0, push them, and verify the remote commit against the local HEAD.

## Exercise 1 - Vertical reels and atomic endorsements

### E1P01 - Implement the API and numeric migration

> Read PROJECT_RULES.md in full. Add an Express 5 API backed by Mongoose 8. Define Reel metadata and numeric endorsements with a default of zero and minimum of zero. Migrate legacy string likes into endorsements, retaining any existing numeric count. Seed stable demo records without resetting existing counts. Implement a GET list and PATCH /api/v2/reels/:id/endorse. Validate the identifier, return 404 for a missing reel, and increment using one awaited findByIdAndUpdate with $inc and the post-update result. Route unexpected failures through Express and return a safe JSON error. Use a real isolated MongoDB in verification. Send 60 requests together, check all returned counts, and read the persisted value independently.

### E1P02 - Build handcam reels and playback controls

> Read PROJECT_RULES.md in full. Add an English vertical reel player to the existing Reels tab and keep the evidence grid accessible in its own tab. Use three local synthetic portrait clips at 60 frames per second. Set the player height to 100dvh with a 100vh fallback, snap one reel at a time on the vertical axis, and make each video cover its card. Observe each card with a 0.75 threshold and check the actual intersection ratio. Attempt muted inline playback for an eligible card, pause it when it leaves the threshold or the document is hidden, and clean up the observer and media on exit. Provide semantic controls for playback and moving between reels, expose autoplay failures with a manual retry, and use native CSS keyframes with reduced-motion support.

### E1P03 - Connect reel cards to the endorsement endpoint

> Read PROJECT_RULES.md in full. Fetch the reel list from the API and show loading, empty, and retry states. Wire each Endorse button to PATCH /api/v2/reels/:id/endorse. Disable it while the request is pending and show the count confirmed by the API. Report uncertain or failed writes inline. Verify a real write from two browser clients and confirm the final count after reloading. Add a browser test for a server failure and verify that the prior count stays visible.

<a id="e1p04"></a>

### E1P04 - Reproduce and verify three isolated draft faults

> Read PROJECT_RULES.md in full. Create temporary drafts to demonstrate three independent faults, with one change per copy. Remove the offscreen pause branch and run the rapid-scroll browser test. Replace the update with the removed Mongoose findById callback form and run the real API test. In a separate copy, read the current document and write current plus one with $set, then rerun the 60-request concurrency test. Record each generated fragment, failure, root cause, corrective diff, and successful retest. Keep all faulty copies out of the branch.

### E1P05 - Verify and deliver the exercise

> Read PROJECT_RULES.md in full. Run the reducer, API, and Chromium suites, then build for production. Verify the sample media frame rate and a real endorsement through the built app. Review the five requested full-stack bug patterns and record the results. Write English instructions and an evidence-based audit using short hyphens, then make focused commits, push EX-1, and verify its remote commit ID.
