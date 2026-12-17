# Homework 1 AI failure audit

The first three checks exercised AI-generated code carried into the first HW1 draft. The fourth exercised the new filter markup.

## 1 - A request without voter identity changes the counter

**Prompt:** T2 in AI_PROMPT_LOG.md. Repair prompt F1.

**Generated code:** The route read only `const { id } = req.params;` before validating the reel and updating it.

**Detection:** The missing-identifier API test sent PATCH without a header and expected 400. The server returned 200.

**Root cause:** The earlier counter contract identified a reel but did not identify a signer.

**Corrected diff excerpt:**

```diff
+const voter = req.get('X-Voter-ID');
+if (!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(voter ?? '')) {
+  return res.status(400).json({ error: 'A valid voter identifier is required.' });
+}
```

**Retest:** The missing-header check returned 400. Valid independent identifiers produced successful writes.

## 2 - Five retries count as five signatures

**Prompt:** T2. Repair prompt F2.

**Generated code:** `await Reel.findByIdAndUpdate(id, { $inc: { endorsements: 1 } }, { new: true, runValidators: true }).lean()`

**Detection:** Five parallel requests with identical headers returned five HTTP 200 responses.

**Root cause:** Atomic increments protect against lost updates but each replay still runs another increment.

**Corrected diff excerpt inside the transaction:**

```diff
+const reel = await Reel.findByIdAndUpdate(id, { $inc: { endorsements: 1 } }, { new: true, session }).lean();
+if (reel) await AppealSignature.create([{ reelId: id, voterHash }], { session });
+return reel;
```

**Retest:** One response was 200 and four were 409. The stored counter increased by one. Sixty distinct voters received all post-update counts from 1 to 60. The database enforces a unique index on reelId and voterHash. A duplicate insert rolls back the increment.

## 3 - A host without the required interaction API reaches review

**Prompt:** T4. Repair prompt F3.

**Generated code:** `if (client.requestUserInteraction) { ... }` followed by `if (!await review()) throw new Error('Message canceled.');`

**Detection:** With a valid proposal and no host interaction method, Chromium found one approval dialog when the required count was zero.

**Root cause:** The component treated host approval as optional and offered a local approval path on its own.

**Corrected diff excerpt:**

```diff
-if (client.requestUserInteraction) {
+if (typeof client.requestUserInteraction !== 'function') throw new Error('Host approval is unavailable.');
```

**Retest:** The unsupported host received the expected rejection with zero dialogs. Escape left the room empty. Keyboard approval on the supported test host sent one message.

## 4 - Option text interferes with an exact filter label

**Prompt:** T3. Repair prompt F4.

**Generated code:** `<label>Player <select value={player} ...>`

**Detection:** The Chromium acceptance test timed out waiting for getByLabel('Player', {exact:true}).

**Root cause:** The wrapping label included the select and its option text during label-text lookup.

**Corrected diff excerpt:**

```diff
-<label>Player <select value={player}
+<div><label htmlFor="filter-player">Player</label> <select id="filter-player" value={player}
```

**Retest:** The combined filter test selects both controls using their exact visible labels.

## Five-pattern review

The socket effect depends on roomId and releases the channel and socket on exit. Firebase uses modular imports. Mongoose uses promise-based operations. The reel marquee uses CSS. Agent writes require the host interaction method and explicit review.
