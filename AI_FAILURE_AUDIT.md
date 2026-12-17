# Homework 2 AI failure audit

## 1 - Date precision

**Failure prompt:** T2 in AI_PROMPT_LOG.md. Repair prompt F1.

**Generated code:** `const time = Date.parse(value);`

**Detection and root cause:** The date-only test expected rejection but parsing supplied midnight. That invented precision for a public notice.

**Corrected diff excerpt:**

```diff
+  if (typeof value !== 'string' || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{3})?Z$/.test(value)) throw new Error('Use a full UTC time ending in Z.');
```

**Retest:** The originally failing assertion in tests/evidence-tools.test.js passed after correction.

## 2 - Fractional frame

**Failure prompt:** T2 in AI_PROMPT_LOG.md. Repair prompt F2.

**Generated code:** `if (frame < 0) throw new Error('Invalid frame.');`

**Detection and root cause:** The fractional-frame test accepted 0.5 because the range check did not enforce the integer schema.

**Corrected diff excerpt:**

```diff
-if (frame < 0)
+if (!Number.isSafeInteger(frame) || frame < 0)
```

**Retest:** The originally failing assertion in tests/evidence-tools.test.js passed after correction.

## 3 - Shared recoil trace

**Failure prompt:** T1 in AI_PROMPT_LOG.md. Repair prompt F3.

**Generated code:** `verticalRecoilDeg: telemetry?.verticalRecoilDeg ?? []`

**Detection and root cause:** Removing an item from the returned trace also removed it from the input record. The projection retained the source array reference.

**Corrected diff excerpt:**

```diff
-verticalRecoilDeg: telemetry?.verticalRecoilDeg ?? []
+verticalRecoilDeg: [...(telemetry?.verticalRecoilDeg ?? [])]
```

**Retest:** The originally failing assertion in tests/evidence-tools.test.js passed after correction.
