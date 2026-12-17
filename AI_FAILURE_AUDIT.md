# Homework 3 AI failure audit

The initial implementation reused generated chat code from the preceding homework. These failures were reproduced against the new acceptance tests before correction.

## 1 - Room access after retirement

**Failure prompt:** T1 in AI_PROMPT_LOG.md. Correction F1.

**Generated code:**

```
coordination: 'Coordination',
```

**Detection and root cause:** A verified test account requested history for coordination. The route returned 200 instead of 404 because the registry still admitted the retired room.

**Corrected diff excerpt:**

```diff
-  coordination: 'Coordination',
```

**Retest:** The same request returned 404. The replica-set test inserted a retired-room document followed by an allowed document and only the allowed event was published.

## 2 - Incorrect room navigation

**Failure prompt:** T2 in AI_PROMPT_LOG.md. Correction F2.

**Generated code:**

```
general: 'General',
review: 'Evidence review',
```

**Detection and root cause:** The browser assertion comparing the visible room buttons with the two assigned names failed. The shared navigation labels still described the earlier archive.

**Corrected diff excerpt:**

```diff
-  general: 'General',
-  review: 'Evidence review',
+  general: 'Community Appeal Hub',
+  review: 'Hen Ho Nhung Khong Yeu',
```

**Retest:** The desktop navigation matched both labels in order. Existing stored room IDs remained usable.

## 3 - Missing container drawer

**Failure prompt:** T2 in AI_PROMPT_LOG.md. Correction F3.

**Generated code:**

```
@media (max-width: 42rem) {
  .chat-rooms { flex-flow: row wrap; }
}
```

**Detection and root cause:** At a 600px chat width the browser could not find the Choose room toggle with aria-expanded=false. The existing media query depended on viewport size and only wrapped the buttons.

**Corrected diff excerpt:**

```diff
+@container chat (max-width: 600px) {
+  .room-toggle { display: block; justify-self: start; }
+  .chat-rooms[data-open="false"] { display: none; }
+}
```

**Retest:** At 600px, opening and selecting a room changed aria-expanded and restored focus. At 601px the navigation was visible and the toggle hidden.

## 4 - Google sign-in failed on the production host

**Failure prompt:** Deploy Homework 3 on Render and verify Google sign-in and realtime chat on the public URL. The generated deployment walkthrough left Firebase Authentication setup to manual steps without verifying the deployed configuration.

**Generated code involved:** The existing client starts Google OAuth with `signIn: () => signInWithPopup(auth, new GoogleAuthProvider())` in `src/services/chat.js`.

**Detection and root cause:** Clicking Sign in with Google on the Render deployment showed “The sign-in request could not be completed.” The Firebase console showed that Authentication had not been initialized. After initialization, Google was disabled and the Render host was absent from Authorized domains.

**Corrected configuration diff:**

```diff
- Google provider disabled
+ Google provider enabled with a project support email
+ Authorized domain lab5-community-chat.onrender.com
```

**Retest:** The project owner signed in on the deployed site. Two browser tabs using the authenticated session opened Community Appeal Hub and showed Live. The first tab sent 20 numbered test messages and the second displayed every message without a reload. This run did not capture the DevTools Network socket list, so it does not establish a WebSocket count.
