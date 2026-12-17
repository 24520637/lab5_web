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
