# Homework 2 work breakdown

## T1 - Telemetry query

Read loaded reel records and return a bounded projection of player, ID, FPS, stability class, recoil samples and signed sync offset. Declare the JSON input schema, reject unknown properties and never return mutable references to the underlying records. Match the HUD classification at the exact thresholds.

Prerequisite: HW1 telemetry feed.

Acceptance: Read tool matches the displayed reel without modifying state.

## T2 - Timeline comparison

Define a comparison between an event timestamp and the timestamp of a selected frame in a 60 fps recording. Carry clock provenance into the result. Validate UTC instants and a nonnegative safe integer frame. Explain the sign of the difference and distinguish the public sanction date from a precise server timestamp.

Prerequisite: T1 clip identity and provenance.

Acceptance: Frame 60 advances the capture clock by exactly one second. Invalid dates and indices reject.

## T3 - Community appeal

Replace the chat agent send operation with a draft-only operation. Validate room, text length, allowed keys and control characters before requesting host interaction. Preview the exact normalized text and destination, require explicit approval, and invalidate pending decisions on navigation. Keep publishing a separate human action.

Prerequisite: Existing signed-in room and native approval dialog.

Acceptance: Escape preserves the composer. Approval updates only its text.

## T4 - Discovery and verification

Publish a tool directory and strict crawler policy. Describe inputs, outputs, errors, side effects and teardown in a two-column contract. Use the browser to check both interfaces, keyboard consent and the unsupported-host path. Capture Lighthouse profiles and DevTools evidence. Document failing snippets and verify each correction.

Prerequisite: T1 to T3.

Acceptance: Browser tests, policy endpoints and evidence can be inspected on this branch.
