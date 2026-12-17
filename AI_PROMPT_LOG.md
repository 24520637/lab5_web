# Homework 3 AI Prompt Log

## P0 - Create the WBS

Read PROJECT_RULES.md. Inspect the room registry, MongoDB message schema, change stream, retry position, Express authentication middleware, Pusher client and current keyboard controls. Write TASK_DECOMPOSITION.md for a two-room community chat. Assign each change to its owning module, state dependencies and specify observable acceptance checks. Cover unauthorized HTTP requests, private-channel signing, repeated incoming messages, old-room cleanup and sign-out. Include a 600px container breakpoint, contrast of at least 4.5:1, 44px controls and an accessibility score of at least 95. Separate the deployed URL and live verification from local evidence. Keep the production configuration reproducible without publishing credentials.

## T1 - Room identity and authorization

Read PROJECT_RULES.md and TASK_DECOMPOSITION.md before editing. Define exactly two rooms, retaining stable room IDs for persisted messages. Share their allowlist across navigation, message validation, channel authorization and insert filtering. Reject a retired room even for a signed-in user. Verify that sender identity comes from a verified Firebase ID token. Record the observed failure and retest each corresponding production change.

## T2 - Responsive room navigation

Read PROJECT_RULES.md and TASK_DECOMPOSITION.md before editing. Use a named inline-size container. Show an expandable room list at widths up to 600px and persistent room navigation above 600px. Keep aria-expanded synchronized, preserve keyboard focus when the drawer closes, and provide readable bubbles and 44px touch targets. Record the observed failure and retest each corresponding production change.

## T3 - Socket lifetime and accessibility evidence

Read PROJECT_RULES.md and TASK_DECOMPOSITION.md before editing. Exercise 21 consecutive deliveries in one room. Count WebSocket opens, message frames and closes. Switch rooms and sign out, inspect cleanup and capture evidence. Measure bubble contrast and mobile and desktop Lighthouse accessibility. Distinguish fixture, replica-set and production results. Record the observed failure and retest each corresponding production change.

## T4 - Production service and handoff

Read PROJECT_RULES.md and TASK_DECOMPOSITION.md before editing. Serve the Vite build and Express API on the hosting platform port. Require a MongoDB replica set, Firebase Admin identity and Pusher server credentials for production chat. Document browser build variables and server secrets separately, health checks, API responses and public smoke tests. Report deployment as verified only after reaching a live service. Record the observed failure and retest each corresponding production change.

## F1 - Repair room access after retirement

Read PROJECT_RULES.md and TASK_DECOMPOSITION.md. Remove the retired room from the shared allowlist. Scope the change-stream filter to fullDocument.roomId. Verify a retired-room history request returns 404 and that a directly inserted out-of-scope message is skipped before the next allowed insert.

## F2 - Repair incorrect room navigation

Read PROJECT_RULES.md and TASK_DECOMPOSITION.md. Keep the general and review storage IDs but correct their display names. Assert the accessible room navigation contains exactly the two required labels in order.

## F3 - Repair missing container drawer

Read PROJECT_RULES.md and TASK_DECOMPOSITION.md. Use a named chat container and a disclosure button controlling the navigation. At 600px test both aria-expanded values and focus after selection. At 601px test that the navigation stays visible.
