# Homework 1 AI Prompt Log

## P0 - Create the WBS

Read PROJECT_RULES.md before planning. Inspect the reel schema, seed migration, Express router, video lifecycle, evidence filters, agent handler and current tests. Write an English TASK_DECOMPOSITION.md for #JusticeForHimassTanVuu. Identify existing behavior that can be retained and name the component, schema or route that owns each change.

Divide the work into independently testable packages. For each package give its prerequisites, implementation paths, input and output contract, failure cases and observable acceptance evidence. Order database index creation before accepting writes. Specify the anonymous client UID and server-observed IP as separate inputs, serialize the pair unambiguously and hash it using SHA-256. Store only the digest with the reel ID. Use a replica-set transaction to insert the signature and increment the reel counter together. Describe concurrent retries, rollback, invalid identifiers, missing reels and duplicate-key error 11000 with HTTP 409.

Plan the 100dvh vertical snap feed and 75 percent visibility threshold. Specify autoplay rejection handling, background pause, callback cancellation and unmount cleanup. Distinguish the encoded 60 fps frame clock from simulated telemetry FPS. Define NOMINAL at 59.4 through 60.0, MARGINAL at 55 through 59, and DESYNC below 55. Explicitly document the unassigned fractional gap and invalid readings. Include checks at every threshold. Display recoil in degrees and signed synchronization offset in milliseconds.

Specify player and stage filters as pure render-time derivations. Abort obsolete fetches, preserve stable reel IDs and include empty, loading and retry states. List keyboard operation, visible focus, readable status text, reduced motion and mobile reflow checks. Preserve the split context, room-scoped socket subscription and required human approval for agent mutations.

Finish with a verification matrix linking each requirement to a test or manual inspection. Include repeated and concurrent signature requests, one socket across fifteen messages, and an audit workflow recording the prompt, generated snippet, observed failure, root cause, corrected diff and retest. Keep credentials out of commits and use an environment template. Keep the prompt log specific to this homework.

## T1 - Rules and configuration

Read PROJECT_RULES.md and TASK_DECOMPOSITION.md first. Carry forward the existing rules. Add the secret penalty, ignored environment files, mandatory agent interaction, socket cleanup and derived-state constraints. Inventory runtime settings and commit an empty template. Verify this acceptance condition: Git ignores real environment files and tracks the template. Inspect the diff and record observed failures before correcting them.

## T2 - Petition storage and retry semantics

Read PROJECT_RULES.md and TASK_DECOMPOSITION.md first. Design a Mongoose 8 signature model with a unique reelId and voterHash pair. Validate the anonymous browser identifier, hash the JSON array of server-observed IP and normalized anonymous UID with SHA-256 and commit the signature and counter increment in one replica-set transaction. Exercise duplicate and independent concurrent requests. Verify this acceptance condition: A replay returns 409. Different voters each add one. Failed writes roll back. Inspect the diff and record observed failures before correcting them.

## T3 - Telemetry and review controls

Read PROJECT_RULES.md and TASK_DECOMPOSITION.md first. Extend seeded reels with player tags, stage, FPS, vertical recoil in degrees and signed synchronization offset in milliseconds. Classify FPS as NOMINAL [59.4,60], MARGINAL [55,59], DESYNC below 55, or UNCLASSIFIED outside the specified bands. Label simulation values, cite the dated case source, and render an accessible HUD. Combine player and stage filters during render. Preserve cancellation, keyboard playback and stable card keys. Verify this acceptance condition: Known player and stage combinations show the expected cards, including an empty result. Inspect the diff and record observed failures before correcting them.

## T4 - Agent approval and socket defense

Read PROJECT_RULES.md and TASK_DECOMPOSITION.md first. Inspect every agent mutation. Require the host interaction method before posting and keep explicit review of destination and text. Fail closed when unsupported. Exercise the mounted realtime hook across fifteen messages and inspect the connection lifetime. Verify this acceptance condition: Cancel, missing interaction and stale room prevent sending. Fifteen deliveries retain one connection. Inspect the diff and record observed failures before correcting them.

## T5 - Regression tests and failure audit

Read PROJECT_RULES.md and TASK_DECOMPOSITION.md first. Check the API responses for distinct signatures, duplicate requests and missing voter identity. Confirm that the displayed source and telemetry units match the stored data. Run builds and regression tests. Record three observed defects with snippets, causes, exact fixes and retests. Verify this acceptance condition: The regression suite passes and each audit entry links its failure to a correction and retest. Inspect the diff and record observed failures before correcting them.

## F1 - Missing identity

Read PROJECT_RULES.md and TASK_DECOMPOSITION.md. Reproduce a PATCH without a voter ID against the initial router. Require a version 4 UUID before opening a transaction, normalize its casing and hash it before insertion. Preserve the existing invalid reel response. Verify HTTP 400 and exercise a valid request.

## F2 - Concurrent replay

Read PROJECT_RULES.md and TASK_DECOMPOSITION.md. Send five concurrent requests with one voter identifier to one reel. Compare every status and read the persisted count. Use a unique compound index plus a transaction covering both collections. Return 409 for a duplicate key and retest distinct voters under load.

## F3 - Missing host consent

Read PROJECT_RULES.md and TASK_DECOMPOSITION.md. Execute sendSupportMessage with a valid room and text but no requestUserInteraction method. Assert rejection before a modal or network write. Keep keyboard cancellation and explicit approval working on a supported host.

## F4 - Accessible filter names

Read PROJECT_RULES.md and TASK_DECOMPOSITION.md. Inspect why the filter cannot be selected by its exact visible label. Associate a separate label and stable select ID for each control. Rerun the combined player, stage and duplicate signature scenario without weakening its locator.
