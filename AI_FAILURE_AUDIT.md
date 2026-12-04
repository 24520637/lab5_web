# Lab 5 AI Failure Audit

## Exercise 0.1 - Controlled draft failures

The AI generated three legacy defects on purpose in a temporary copy of the application. Each defect failed an existing check in the draft. The same checks passed against the corrected English application.

### 01 - Reducer writes to the DOM

**Failure prompt:** [P02A](AI_PROMPT_LOG.md#p02a) asks the AI to reproduce a legacy reducer that writes the new theme directly to the document.

**Generated code in `src/context/appReducer.js`:**

```js
case 'TOGGLE_THEME': {
  const theme = state.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = theme;
  return { ...state, theme };
}
```

**Detection:** Ran `npm test` on the draft. The test named *toggles theme in both directions without a DOM or mutation* stopped on its first reducer call with `ReferenceError: document is not defined`. The other two reducer tests passed.

**Root cause:** The reducer writes to external state and depends on a browser global. Its behavior varies with the execution environment even when its inputs are identical.

**Fix:** Remove the DOM write from the reducer. The provider effect handles document synchronization.

```diff
 case 'TOGGLE_THEME': {
   const theme = state.theme === 'dark' ? 'light' : 'dark';
-  document.documentElement.dataset.theme = theme;
   return { ...state, theme };
 }
```

**Retest:** `npm test` passed all three cases on the corrected code. The test now confirms both theme transitions, repeatability with the same input, and preservation of the original state and active tab.

### 02 - Provider applies the opposite theme

**Failure prompt:** [P02A](AI_PROMPT_LOG.md#p02a) asks the AI to reproduce a provider effect that writes the opposite theme to the document.

**Generated code in `src/context/AppProvider.jsx`:**

```jsx
useEffect(() => {
  document.documentElement.dataset.theme = theme === 'dark' ? 'light' : 'dark';
}, [theme]);
```

**Detection:** Ran the browser tests in `tests/exercise.spec.js` against the draft. *HTML theme and CSS match state at startup and after each toggle* failed before the first click. Chromium found `data-theme="light"` where the test expected `data-theme="dark"`.

**Root cause:** The reducer already determines the current theme. The effect inverted that value a second time when copying it to the attribute used by the stylesheet.

**Fix:** Write the current theme directly to the attribute.

```diff
 useEffect(() => {
-  document.documentElement.dataset.theme = theme === 'dark' ? 'light' : 'dark';
+  document.documentElement.dataset.theme = theme;
 }, [theme]);
```

**Retest:** The same Chromium test passed after the fix. The root attribute and the computed CSS color scheme both follow dark, light, and dark across startup and two clicks. Reels remains selected when the theme changes.

### 03 - Incorrect JSX prop drops the navigation layout

**Failure prompt:** [P03A](AI_PROMPT_LOG.md#p03a) asks the AI to pass `class` to a React component whose prop is `className`.

**Generated code in `src/App.jsx`:**

```jsx
<SectionPicker class="section-switch" />
```

**Detection:** In the same draft Chromium run, *keyboard tab selection keeps the current theme and fits at 375px* found the navigation by its English accessible name, *Choose a section*. Its computed `display` was `block`, while the expected value was `flex`.

**Root cause:** `SectionPicker` reads `className` and forwards it to the native `nav`. The draft passed a different prop, so the nav never received `section-switch`. The CSS for spacing and flex wrapping therefore did not apply.

**Fix:** Pass the prop that the component forwards to the nav.

```diff
-<SectionPicker class="section-switch" />
+<SectionPicker className="section-switch" />
```

**Retest:** The same Chromium test passed after the fix. The navigation uses flex layout and shows visible keyboard focus. Tab and Enter select Activity, switching back to Reels retains the theme, and the page has no horizontal overflow at the tested viewport of 375 px.

### Required full-stack review

Reviewed the application source, HTML entry point, package manifest, and lockfile. Checked installed direct dependencies with `npm ls`.

1. **Reactive WebSocket loop:** Not applicable. The app creates no WebSocket or Pusher subscription. Its provider effect depends on theme and writes the root theme attribute.
2. **Deprecated Firebase v8 namespaces:** Not applicable. There is no Firebase dependency, initialization call, or namespace API in the exercise.
3. **Obsolete Mongoose callbacks:** Not applicable. There is no Mongoose dependency, model query, or connection code in the exercise.
4. **Outdated UI dependencies:** No occurrences found. The UI uses React, native HTML controls, and CSS. The dependency files contain no `react-ticker`, `react-virtualized-legacy`, or `@material-ui/core`.
5. **Unguarded WebMCP writes:** Not applicable. There are no WebMCP tools or `navigator.modelContext` registrations. The app changes local UI state in response to button events.

### Final verification

- `npm test`: 3 of 3 tests passed.
- `npm run test:e2e`: 3 of 3 tests passed on Chromium, including the fixture that checks the dispatch-only consumer's render count.
- `npm run build`: production bundle built successfully.

## Exercise 0.2 - Controlled draft failures

Each variant below was tested in a separate temporary copy. The corrected application passed the same four evidence tests.

### 01 - Uninitialized clips prevent the first render

**Failure prompt:** [P09A](AI_PROMPT_LOG.md#p09a) asks the AI to reproduce uninitialized list state.

**Generated code in `src/components/EvidenceLibrary.jsx`:**

```jsx
const [clips, setClips] = useState();
const [page, setPage] = useState(1);
const [flaggedOnly, setFlaggedOnly] = useState(false);
const loaded = clips.length > 0;
```

**Detection:** The Chromium test *starts empty and can load and clear evidence clips* found no empty-state message. Chromium separately reported `Cannot read properties of undefined (reading 'length')`.

**Root cause:** The initial value was `undefined` when the component first read `clips.length`.

**Corrected diff:**

```diff
-const [clips, setClips] = useState();
+const [clips, setClips] = useState([]);
```

**Retest:** The same test passed. It confirmed the first empty view and disabled paging, six cards after loading, and the restored empty view after clearing.

### 02 - Mirrored slice stays on the first page

**Failure prompt:** [P09A](AI_PROMPT_LOG.md#p09a) asks the AI to reproduce a pagination effect that omits the page-derived start index from its dependencies.

**Generated code in `src/components/EvidenceGrid.jsx`:**

```jsx
import { useEffect, useState } from 'react';

// In EvidenceGrid, after calculating startIndex:
const [visibleItems, setVisibleItems] = useState([]);
useEffect(() => {
  setVisibleItems(clips.slice(startIndex, startIndex + pageSize));
}, [clips, pageSize]);
```

**Detection:** *Shows the right slice as the page changes and resets after filtering* passed the `Page 2 of 3` status assertion but found *North gate opening* as the first card. The first card on page 2 should be *Elevator door hold*.

**Root cause:** The page update changed the slice offset while the clip array and page size retained their values. The effect did not refresh its cached slice.

**Corrected diff:**

```diff
-import { useEffect, useState } from 'react';
-const [visibleItems, setVisibleItems] = useState([]);
-useEffect(() => {
-  setVisibleItems(clips.slice(startIndex, startIndex + pageSize));
-}, [clips, pageSize]);
+const visibleItems = clips.slice(startIndex, startIndex + pageSize);
```

**Retest:** The same Chromium test passed. It confirmed slices of six, six, and one record, backward navigation, and reset to page 1 after filtering from the last page.

### 03 - Index keys replace retained card identity

**Failure prompt:** [P09A](AI_PROMPT_LOG.md#p09a) asks the AI to reproduce index keys in the list of evidence cards.

**Generated code in `src/components/EvidenceGrid.jsx`:**

```jsx
{visibleItems.map((clip, index) => <EvidenceCard key={index} clip={clip} />)}
```

**Detection:** *Preserves a retained card node when filtering changes its position* compared the DOM node for *Delivery vehicle arrival* before and after filtering. The card moved from second to first and the equality check returned `false`.

**Root cause:** The index identified a position in the slice. React reused the node at the new position for a different record.

**Corrected diff:**

```diff
-{visibleItems.map((clip, index) => <EvidenceCard key={index} clip={clip} />)}
+{visibleItems.map((clip) => <EvidenceCard key={clip._id} clip={clip} />)}
```

**Retest:** The same comparison returned `true`. The retained record kept its DOM node when the filter moved it to the first position.

### 04 - A rigid evidence container overflows mobile

**Failure prompt:** [P09B](AI_PROMPT_LOG.md#p09b) asks the AI to restore a rigid width for the evidence region.

**Generated code in `src/components/evidence.css`:**

```css
.evidence-container {
  container: evidence / inline-size;
  width: 800px;
}
```

**Detection:** *Reflows by container width and keeps 44px controls at 375px* measured `document.documentElement.scrollWidth` at 823 CSS pixels on a 375 px viewport.

**Root cause:** The explicit width prevented the evidence container from shrinking with the available inline space.

**Corrected diff:**

```diff
 .evidence-container {
   container: evidence / inline-size;
-  width: 800px;
 }
```

**Retest:** The test passed. Document width measured 375 px. The grid showed three columns at desktop, two in a narrowed container within the same desktop viewport, and one at mobile. Evidence buttons met the 44 px minimum dimensions, and the focused filter button had a visible outline.

### Exercise 0.2 full-stack review

1. **Reactive WebSocket loop:** No socket, subscription, or message-dependent effect in the application.
2. **Deprecated Firebase v8 namespaces:** No Firebase API calls or packages in the application.
3. **Obsolete Mongoose callbacks:** No Mongoose calls, packages, or legacy connection options in the application.
4. **Outdated UI dependencies:** No affected packages found. The evidence view uses React, HTML, and CSS.
5. **Unguarded WebMCP writes:** No model context registrations or WebMCP tools. The evidence controls only update local React state.

### Combined verification

- `npm test`: 3 of 3 passed.
- `npm run test:e2e`: 7 of 7 Chromium tests passed, including four evidence tests and the three Exercise 0.1 checks.
- `npm run build`: production bundle built successfully.
