# Sprint 1 AI Failure Audit

The seven entries below are confirmed failures from isolated AI draft variants of the combined dashboard. Each variant introduced one deliberate legacy mistake. The final application passed the corresponding checks.

## 01 - Reducer writes to the document

**Prompt:** [P05A](AI_PROMPT_LOG.md#p05a). **File:** `src/context/appReducer.js`.

**Generated code:**

```js
const theme = state.theme === 'dark' ? 'light' : 'dark';
document.documentElement.dataset.theme = theme;
return { ...state, theme };
```

**Detection and cause:** `npm test` failed on the first theme toggle with `ReferenceError: document is not defined`. The reducer was relying on a browser global and writing state outside React.

**Corrected diff:**

```diff
 const theme = state.theme === 'dark' ? 'light' : 'dark';
- document.documentElement.dataset.theme = theme;
 return { ...state, theme };
```

**Retest:** The reducer passed both theme transitions in Node, preserving the active tab and original frozen state.

## 02 - The provider applies the opposite theme

**Prompt:** [P05A](AI_PROMPT_LOG.md#p05a). **File:** `src/context/AppProvider.jsx`.

**Generated code:**

```js
useEffect(() => {
  document.documentElement.dataset.theme = theme === 'dark' ? 'light' : 'dark';
}, [theme]);
```

**Detection and cause:** The Chromium theme test expected `data-theme="dark"` on first load and received `light`. The effect inverted a value the reducer had already calculated.

**Corrected diff:**

```diff
-  document.documentElement.dataset.theme = theme === 'dark' ? 'light' : 'dark';
+  document.documentElement.dataset.theme = theme;
```

**Retest:** The root attribute and computed color scheme followed dark, light, and dark across startup and two button clicks.

## 03 - The navigation loses its flex layout

**Prompt:** [P05A](AI_PROMPT_LOG.md#p05a). **File:** `src/App.jsx`.

**Generated code:**

```jsx
<ArchiveNavigation class="section-switch" />
```

**Detection and cause:** The 375 px keyboard test expected computed `display: flex` and got `block`. The component only forwards `className` to its nav, so the supplied `class` prop left the CSS class unapplied.

**Corrected diff:**

```diff
-<ArchiveNavigation class="section-switch" />
+<ArchiveNavigation className="section-switch" />
```

**Retest:** The nav uses flex layout and keyboard users can select both sections. Activity hides the archive and the theme persists after returning to Reels.

## 04 - The uninitialized clip list breaks the first render

**Prompt:** [P05B](AI_PROMPT_LOG.md#p05b). **File:** `src/components/EvidenceLibrary.jsx`.

**Generated code:**

```jsx
const [clips, setClips] = useState();
```

**Detection and cause:** The Chromium load and clear test failed because the expected empty-state message never appeared. On the first render, the later expression `clips.length` read from the undefined initial value.

**Corrected diff:**

```diff
-const [clips, setClips] = useState();
+const [clips, setClips] = useState([]);
```

**Retest:** The archive opens with its empty state and disabled pagination. Loading shows the first six cards, and clearing restores the empty state.

## 05 - A stale slice survives a page change

**Prompt:** [P05B](AI_PROMPT_LOG.md#p05b). **File:** `src/components/EvidenceGrid.jsx`.

**Generated code:**

```jsx
const [visibleItems, setVisibleItems] = useState([]);
useEffect(() => {
  setVisibleItems(clips.slice(startIndex, startIndex + pageSize));
}, [clips, pageSize]);
```

**Detection and cause:** The pagination test successfully reached page 2 but still showed *Opening rotation* where it expected *Compound approach*. The effect only watched the array and page size, so changing the slice offset left the cached result stale.

**Corrected diff:**

```diff
-const [visibleItems, setVisibleItems] = useState([]);
-useEffect(() => {
-  setVisibleItems(clips.slice(startIndex, startIndex + pageSize));
-}, [clips, pageSize]);
+const visibleItems = clips.slice(startIndex, startIndex + pageSize);
```

The correction also removes the unused `useEffect` and `useState` imports.

**Retest:** The test verified six, six, and one card across the three pages, navigation in both directions, and the filter reset to page 1.

## 06 - Index keys change the identity of a retained card

**Prompt:** [P05B](AI_PROMPT_LOG.md#p05b). **File:** `src/components/EvidenceGrid.jsx`.

**Generated code:**

```jsx
{visibleItems.map((clip, index) => <EvidenceCard key={index} clip={clip} />)}
```

**Detection and cause:** After enabling *Flagged only*, *Roadside encounter* moved from second to first. Comparing its old and new DOM nodes returned `false`. React had keyed the slot position instead of the record.

**Corrected diff:**

```diff
-{visibleItems.map((clip, index) => <EvidenceCard key={index} clip={clip} />)}
+{visibleItems.map((clip) => <EvidenceCard key={clip._id} clip={clip} />)}
```

**Retest:** The retained card moved to the first position and the same DOM-node comparison returned `true`.

## 07 - A rigid container overflows the mobile viewport

**Prompt:** [P05B](AI_PROMPT_LOG.md#p05b). **File:** `src/components/evidence.css`.

**Generated code:**

```css
.evidence-container {
  container: evidence / inline-size;
  width: 800px;
}
```

**Detection and cause:** At a 375 px viewport, Chromium measured a document scroll width of 816 px. The declared evidence container width prevented it from shrinking with the shell.

**Corrected diff:**

```diff
 .evidence-container {
   container: evidence / inline-size;
-  width: 800px;
 }
```

**Retest:** Document scroll width was 375 px. The grid showed three columns at desktop, two when the container was narrowed at the same viewport, and one at mobile. Every evidence button measured at least 44 by 44 CSS pixels.

## Five-pattern review

1. **Reactive WebSocket loop:** The application has no WebSocket, Pusher, or message subscriptions. Its provider effect only synchronizes the current theme.
2. **Deprecated Firebase namespaces:** No Firebase dependency or namespace calls were found.
3. **Obsolete Mongoose callbacks:** No Mongoose dependency, callback query, or deprecated connection option was found.
4. **Outdated UI dependencies:** No `react-ticker`, `react-virtualized-legacy`, or `@material-ui/core` dependencies or imports were found.
5. **Unguarded WebMCP writes:** No `navigator.modelContext` registrations or WebMCP write handlers were found. Evidence UI actions only update local React state.

## React DevTools Profiler checkpoint

Captured the development dashboard in Chromium using the installed React Developer Tools 8.0.0 profiling backend. After loading the 13 demonstration clips, the recorded sequence was page 1 to 2, page 2 to 3, and page 3 to 2.

- Page 1 to 2: EvidenceGrid rendered. ThemeToggle did not render.
- Page 2 to 3: EvidenceGrid rendered. ThemeToggle did not render.
- Page 3 to 2: EvidenceGrid rendered. ThemeToggle did not render.

The capture identified `ThemeToggle` in the initial tree. Its component ID appeared in zero of the three page-shift commits. Each commit recorded `EvidenceGrid`. To repeat interactively, start recording in the React DevTools Profiler after loading the sample clips, perform those three page shifts, stop recording, and inspect the three commits.

## Final checks

- `npm test`: 3 of 3 passed.
- `npm run test:e2e`: 7 of 7 Chromium tests passed.
- `npm run build`: production bundle built successfully.

## Exercise 1 - Handcam reels and atomic endorsements

Each issue below was reproduced in an isolated AI draft of Exercise 1. The corrected branch passed the same checks.

### E1-01 - Offscreen video keeps playing

**Failure prompt:** [E1P04](AI_PROMPT_LOG.md#e1p04).

**Generated code in `ReelCard.jsx`:**

```js
const syncPlayback = () => {
  if (inView.current && !document.hidden && !manuallyPaused.current) {
    void play(video);
  }
};
```

**Detection and cause:** The Chromium rapid-scroll test failed its final playback vector assertion. The first video had been started on entry, and the draft had no pause branch on exit.

**Corrected diff:**

```diff
     void play(video);
+  } else {
+    video.pause();
   }
```

**Retest:** Rapidly scrolled from the first reel through the feed. Chromium reached the required playback vector `[false, false, true]`. The last video advanced and moving back paused it.

### E1-02 - A removed Mongoose callback turns endorsements into server errors

**Failure prompt:** [E1P04](AI_PROMPT_LOG.md#e1p04).

**Generated code in `server/routes/reels.js`:**

```js
const updated = await Reel.findById(id, () => {});
```

**Detection and cause:** The API integration test expected HTTP 200 and received a server error. Express logged `MongooseError`. Calling the same API directly returned `Model.findById() no longer accepts a callback`. Mongoose 8 rejects the obsolete signature.

**Corrected diff:**

```diff
-const updated = await Reel.findById(id, () => {});
+const updated = await Reel.findByIdAndUpdate(
+  id,
+  { $inc: { endorsements: 1 } },
+  { new: true, runValidators: true },
+).lean();
```

**Retest:** The real API returned HTTP 200 for all valid writes and separate tests confirmed 400 for invalid IDs and 404 for missing reels.

### E1-03 - Read-then-write drops simultaneous endorsements

**Failure prompt:** [E1P04](AI_PROMPT_LOG.md#e1p04).

**Generated code in `server/routes/reels.js`:**

```js
const previous = await Reel.findById(id).lean();
const updated = previous && await Reel.findByIdAndUpdate(
  id,
  { $set: { endorsements: previous.endorsements + 1 } },
  { new: true, runValidators: true },
).lean();
```

**Detection and cause:** Sixty simultaneous requests succeeded, but only one endorsement was stored in the draft run. The separate read and write let concurrent requests read the same initial count and overwrite each other.

**Corrected diff:**

```diff
-const previous = await Reel.findById(id).lean();
-const updated = previous && await Reel.findByIdAndUpdate(
+const updated = await Reel.findByIdAndUpdate(
   id,
-  { $set: { endorsements: previous.endorsements + 1 } },
+  { $inc: { endorsements: 1 } },
   { new: true, runValidators: true },
 ).lean();
```

**Retest:** MongoDB 8.2.6 stored 60 endorsements from 60 requests. Responses returned each post-update count from 1 to 60 once. A fresh GET returned 60 after reseeding. Two separate browser clients also received distinct post-update counts, and a reload showed the persisted total.

### Exercise 1 full-stack review

1. **Reactive WebSocket loop:** No socket or message-dependent subscription was introduced. The media observer disconnects on unmount.
2. **Deprecated Firebase v8 namespaces:** No Firebase dependency or API was introduced.
3. **Obsolete Mongoose callbacks:** Reproduced in E1-02. The final routes use awaited queries and the connection uses no obsolete flags.
4. **Dead UI dependencies:** Reels use native buttons, CSS scroll snap, and a CSS marquee. No legacy Material UI or ticker package was introduced.
5. **Unguarded WebMCP writes:** The application does not expose WebMCP tools. The browser issues an endorsement only after a button activation.

### Exercise 1 verification

- Reducer tests: 3 of 3 passed.
- Express and real MongoDB API tests: 4 of 4 passed.
- Chromium tests: 11 of 11 passed.
- Production build and smoke: Express served the built app and returned HTTP 206 for a media range request. An endorsement from the built app updated the count.
- FFprobe reported a 60/1 average frame rate for all three clips. A one-second headless Chromium sample presented 59 frames. The latter is a sample from the test machine.
