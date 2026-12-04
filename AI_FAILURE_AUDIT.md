# Exercise 0.1 AI Failure Audit

The AI generated three legacy defects on purpose in a temporary copy of the application. Each defect failed an existing check in the draft. The same checks passed against the corrected English application.

## 01 - Reducer writes to the DOM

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

## 02 - Provider applies the opposite theme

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

## 03 - Incorrect JSX prop drops the navigation layout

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

## Required full-stack review

Reviewed the application source, HTML entry point, package manifest, and lockfile. Checked installed direct dependencies with `npm ls`.

1. **Reactive WebSocket loop:** Not applicable. The app creates no WebSocket or Pusher subscription. Its provider effect depends on theme and writes the root theme attribute.
2. **Deprecated Firebase v8 namespaces:** Not applicable. There is no Firebase dependency, initialization call, or namespace API in the exercise.
3. **Obsolete Mongoose callbacks:** Not applicable. There is no Mongoose dependency, model query, or connection code in the exercise.
4. **Outdated UI dependencies:** No occurrences found. The UI uses React, native HTML controls, and CSS. The dependency files contain no `react-ticker`, `react-virtualized-legacy`, or `@material-ui/core`.
5. **Unguarded WebMCP writes:** Not applicable. There are no WebMCP tools or `navigator.modelContext` registrations. The app changes local UI state in response to button events.

## Final verification

- `npm test`: 3 of 3 tests passed.
- `npm run test:e2e`: 3 of 3 tests passed on Chromium, including the fixture that checks the dispatch-only consumer's render count.
- `npm run build`: production bundle built successfully.
