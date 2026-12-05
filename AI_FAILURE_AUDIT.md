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

## Exercise 2 - Realtime room messaging

### E2-01 - Message count restarts the socket

**Failure prompt:** [E2P04](AI_PROMPT_LOG.md#e2p04). **Files:** `src/components/Messaging.jsx`, `src/hooks/useRealtimeRoom.js`.

**Generated code:**

```jsx
useRealtimeRoom(roomId, {
  messageCount: messages.length,
  connect: () => services.connect(user),
  onMessage: (message) => setMessages((current) => mergeMessages(current, [message])),
  onSubscribed: () => setRevision((value) => value + 1),
});
```

```js
export function useRealtimeRoom(roomId, { connect, onMessage, onSubscribed, messageCount }) {
  // Subscription setup and cleanup
  useEffect(() => {
    // Existing effect body
  }, [roomId, messageCount]);
}
```

**Detection and cause:** Ran the Chromium connection lifecycle test on an isolated draft. After two incoming messages in the same room, the fixture observed 3 connections and 2 disconnects. It expected 1 connection and 0 disconnects. Each message changed the dependency and triggered teardown followed by a new subscription.

**Corrected diff:**

```diff
-    messageCount: messages.length,
     connect: () => services.connect(user),
```

```diff
-export function useRealtimeRoom(roomId, { connect, onMessage, onSubscribed, messageCount }) {
+export function useRealtimeRoom(roomId, { connect, onMessage, onSubscribed }) {
-  }, [roomId, messageCount]);
+  }, [roomId]);
```

**Verified production contract:** `roomId` is the connection effect's only dependency. Effect Events deliver to the current handlers. Cleanup runs `channel.unbind_all()`, unbinds the connection state handler, unsubscribes from the private room, and disconnects Pusher.

**Retest:** The same browser test counted 1 connection and 0 disconnects after two messages. Changing rooms left one live connection and called all cleanup methods for the previous room. Signing out left zero active connections.

### E2-02 - Firebase v8 namespace API fails with the modular SDK

**Failure prompt:** [E2P04](AI_PROMPT_LOG.md#e2p04). **File:** `src/services/chat.js`.

**Generated code in the isolated check:**

```js
import * as firebase from 'firebase/app';
import 'firebase/auth';

firebase.initializeApp({ apiKey: 'test-key', projectId: 'demo-archive-chat' });
firebase.auth();
```

**Detection and cause:** Executed the draft against the installed Firebase SDK. It stopped with `TypeError: firebase.auth is not a function`. The modular auth entry point exports functions and does not attach the Firebase v8 namespace method.

**Corrected diff:**

```diff
-import * as firebase from 'firebase/app';
-import 'firebase/auth';
+import { getApps, initializeApp } from 'firebase/app';
+import { getAuth, GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
```

**Verified production contract:** The production service calls `initializeApp(firebaseConfig, 'archive-chat')`, `getAuth(firebase)`, and `signInWithPopup(auth, new GoogleAuthProvider())`. Configuration comes from Vite's public environment. Each API request uses an ID token from the Firebase user.

**Retest:** The build passed. A real token issued by Firebase Auth Emulator through the modular client was accepted by the production Admin verifier. Express returned 201 for the message, 200 for private channel authorization, and 401 for a malformed token. The stored sender UID matched the Firebase account. The hosted Google popup requires external credentials and was outside the emulator test.

### E2-03 - Broadcast drops the persisted message ID

**Failure prompt:** [E2P04](AI_PROMPT_LOG.md#e2p04). **File:** `server/changeStream.js`.

**Generated code:**

```js
const { _id, ...message } = messageView(change.fullDocument);
await publish(roomChannel(message.roomId), chatEvent, message);
```

**Detection and cause:** The replica-set integration test compared the broadcast with the saved response and failed because the broadcast had no `_id`. Destructuring discarded the MongoDB document's ID before the publish call. The client needs that ID to reconcile API and realtime copies of the same message.

**Corrected diff:**

```diff
-const { _id, ...message } = messageView(change.fullDocument);
+const message = messageView(change.fullDocument);
 await publish(roomChannel(message.roomId), chatEvent, message);
```

**Verified production contract:** An insert is sent to `private-room-<roomId>` as `chat-message`. Both the API and broadcast use `{ _id, roomId, senderUid, senderName, role, text, createdAt }`, with a string `_id`. React uses the persisted ID for deduplication and list keys. The change stream advances its resume token only after a successful publish.

**Retest:** The real change-stream test received the exact saved message after one simulated publishing failure. The UI fixture received both an API response and its realtime copy and displayed one message.

### Exercise 2 full-stack review

1. **Reactive WebSocket loop:** Reproduced in E2-01. The final effect depends only on the room and cleans up its channel, connection handler, and socket.
2. **Deprecated Firebase v8 namespaces:** Reproduced in E2-02. The final browser and server use modular SDK entry points. Browser configuration holds only public client settings.
3. **Obsolete Mongoose callbacks:** No callback queries or obsolete connection flags were found in application code. Chat queries and insert streaming use awaited Mongoose operations.
4. **Dead UI dependencies:** The chat uses native inputs, controls, and CSS. No legacy ticker, virtualization, or Material UI package was introduced.
5. **Unguarded WebMCP writes:** No WebMCP tools were found. The authenticated composer sends messages after an explicit form submission.

### Exercise 2 verification

- Reducer tests: 3 of 3 passed.
- API tests: 8 of 8 passed, using real MongoDB processes for persistence and change streams.
- Chromium tests: 14 of 14 passed. Room lifecycle tests use a controlled transport fixture.
- Firebase Auth Emulator: the modular client and production Admin verifier accepted a real emulator token, rejected a malformed token, and authorized a private channel with the actual Pusher signer.
- Production bundle built successfully. Hosted Google sign-in and hosted Pusher delivery require project credentials and were not run.

### Runtime configuration

The frontend reads `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID`, `VITE_PUSHER_KEY`, and `VITE_PUSHER_CLUSTER`. Enable Google sign-in for the Firebase project and authorize the host used by the web app.

The API reads `MONGODB_URI`, `FIREBASE_PROJECT_ID`, `PUSHER_APP_ID`, `PUSHER_KEY`, `PUSHER_SECRET`, and `PUSHER_CLUSTER`. Firebase Admin uses Application Default Credentials, for example through the server-only `GOOGLE_APPLICATION_CREDENTIALS` path. MongoDB must be a replica set or sharded cluster for messaging. Keep all server secrets out of Vite configuration and set them in the runtime environment or the ignored `.env` file. Run `npm run dev:api` with `npm run dev` for development, or `npm run build` followed by `npm start` for the production bundle.

### Exercise references

![Exercise 2.1 realtime frontend requirements](docs/exercise-2/realtime-frontend.png)

![Exercise 2.2 realtime backend requirements](docs/exercise-2/realtime-backend.png)

![AI failure audit rubric](docs/exercise-2/failure-audit-rubric.png)

## Exercise 3 - WebMCP search and approved messages

### E3-01 - A retained search callback survives navigation

**Failure prompt:** [E3P01](AI_PROMPT_LOG.md#e3p01). **File:** `src/hooks/useEvidenceMcp.js`.

**Generated code:** `execute: async ({ player }) => search(player)`

**Detection and cause:** The browser test retained the search handle, left Evidence library and saw an empty registry. Calling the retained handle still returned records. Removing a name from the registry did not invalidate its closure.

**Corrected diff:**

```diff
-execute: async ({ player }) => search(player),
+execute: async (input) => {
+  controller.signal.throwIfAborted();
+  if (!input || Object.keys(input).length !== 1) throw new Error('Provide only a player name.');
+  return search(input.player);
+},
```

**Verified production contract:** Search remains available for the mounted library lifetime.

**Retest:** The same handle returned seven Himass records before navigation and rejected after navigation.

### E3-02 - A numeric message throws a JavaScript error

**Failure prompt:** [E3P02](AI_PROMPT_LOG.md#e3p02). **File:** `src/components/AgentApproval.jsx`.

**Generated code:** `const message = input.message?.trim();`

**Detection and cause:** Passing 10 as the message produced "input.message?.trim is not a function". Optional chaining handled missing values but still called a string method on a number.

**Corrected diff:**

```diff
-const message = input.message?.trim();
+const message = typeof input?.message === 'string' ? input.message.trim() : '';
```

**Verified production contract:** Only nonempty strings within the message length limit can reach approval.

**Retest:** The browser test received the expected "Invalid room or message." validation error.

### E3-03 - Extra input fields reach the approval dialog

**Failure prompt:** [E3P02](AI_PROMPT_LOG.md#e3p02). **File:** `src/components/AgentApproval.jsx`.

**Generated code:** `if (input.roomId !== roomId || !message || input.message.length > messageLimit) throw new Error('Invalid room or message.');`

**Detection and cause:** A direct tool invocation with an additional senderUid opened one dialog when the expected count was zero. The handler relied on the host to enforce additionalProperties. The server continued to derive the sender identity from the token.

**Corrected diff:**

```diff
-if (input.roomId !== roomId || !message || input.message.length > messageLimit) throw new Error('Invalid room or message.');
+if (!message || input.roomId !== roomId || input.message.length > messageLimit ||
+    Object.keys(input).some(key => key !== 'roomId' && key !== 'message')) {
+  throw new Error('Invalid room or message.');
+}
```

**Verified production contract:** The tool accepts roomId and message only.

**Retest:** The unsupported field produced the expected validation error and zero approval dialogs.

### Exercise 3 full-stack review

The room subscription remains scoped to roomId. Firebase uses modular imports and Mongoose uses async queries. The approval dialog uses a Tailwind CSS Module and lucide-react. Writes require explicit human approval before the authenticated request.

### Exercise 3 verification

The production build passed. All 3 reducer tests, 8 API tests and 18 Chromium tests passed. Keyboard tests covered initial Cancel focus, Escape dismissal and one approved send. The message log has an explicit polite live region. These checks cover selected WCAG 2.2 behaviors. A full conformance audit and screen reader evaluation remain open.

Two independent Chrome sessions exchanged ten messages through Express, a real MongoDB replica set and Change Streams, the Firebase Auth Emulator and a local Pusher-compatible WebSocket server. The tenth message used the registered agent handler through a test host and required approval. Chrome Network recorded one socket opened, zero closed and one active on the receiving page throughout all ten deliveries. The axe WCAG A/AA scan of the open approval dialog reported zero violations.

![Chrome Network WebSocket messages](docs/exercise-3/network-websocket.png)

![Human approval before sending](docs/exercise-3/agent-approval.png)

![Receiving chat after ten messages](docs/exercise-3/ten-messages.png)

Lighthouse on the local production dashboard with its reels API running measured Performance 99 on mobile and 100 on desktop. Both accessibility scores were 100.

![Mobile Lighthouse report](docs/exercise-3/lighthouse-mobile.png)

![Desktop Lighthouse report](docs/exercise-3/lighthouse-desktop.png)

### Exercise references

![Exercise reference - evidence tool](docs/exercise-3/evidence-tool.png)

![Exercise reference - approval requirements](docs/exercise-3/approval-requirements.png)

![Exercise reference - sprint requirements](docs/exercise-3/sprint-requirements.png)

### Additional Exercise 3 browser evidence

The browser test host captured the actual tools registered by the React components. Calling searchEvidenceClips returned seven loaded Himass records. Leaving the library removed the tool and invalidated the retained callback. The archive currently exposes sample clip metadata. Its records do not include measured FPS telemetry.

![DevTools console showing read-only search and unmount cleanup](docs/exercise-3/search-lifecycle.png)

Pressing Escape during an agent request returned "Message canceled." The room stayed empty and the message log retained its polite live region.

![DevTools console after keyboard cancellation](docs/exercise-3/cancel-live-region.png)

The application served its discovery document directly at /llms.txt.

![Tool schemas, limits and security policy at the public discovery endpoint](docs/exercise-3/llms-discovery.png)
