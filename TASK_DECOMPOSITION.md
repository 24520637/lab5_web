# Homework 1 task decomposition

## T1 - Rules and configuration

Carry forward the existing rules. Add the secret penalty, ignored environment files, mandatory agent interaction, socket cleanup and derived-state constraints. Inventory runtime settings and commit an empty template.

Acceptance: Git ignores real environment files and tracks the template.

Dependency: existing project.

## T2 - Petition storage and retry semantics

Design a Mongoose 8 signature model with a unique reelId and voterHash pair. Validate the anonymous browser identifier, hash the JSON array of server-observed IP and normalized anonymous UID with SHA-256 and commit the signature and counter increment in one replica-set transaction. Exercise duplicate and independent concurrent requests.

Acceptance: A replay returns 409. Different voters each add one. Failed writes roll back.

Dependency: T1.

## T3 - Telemetry and review controls

Extend seeded reels with player tags, stage, FPS, vertical recoil in degrees and signed synchronization offset in milliseconds. Classify FPS as NOMINAL [59.4,60], MARGINAL [55,59], DESYNC below 55, or UNCLASSIFIED outside the specified bands. Label simulation values, cite the dated case source, and render an accessible HUD. Combine player and stage filters during render. Preserve cancellation, keyboard playback and stable card keys.

Acceptance: Known player and stage combinations show the expected cards, including an empty result.

Dependency: T2.

## T4 - Agent approval and socket defense

Inspect every agent mutation. Require the host interaction method before posting and keep explicit review of destination and text. Fail closed when unsupported. Exercise the mounted realtime hook across fifteen messages and inspect the connection lifetime.

Acceptance: Cancel, missing interaction and stale room prevent sending. Fifteen deliveries retain one connection.

Dependency: T1.

## T5 - Regression tests and failure audit

Check the API responses for distinct signatures, duplicate requests and missing voter identity. Confirm that the displayed source and telemetry units match the stored data. Run builds and regression tests. Record three observed defects with snippets, causes, exact fixes and retests.

Acceptance: The regression suite passes and each audit entry links its failure to a correction and retest.

Dependency: T2, T3 and T4.
