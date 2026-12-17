# Homework 3 work breakdown

## T1 - Room identity and authorization

Define exactly two rooms, retaining stable room IDs for persisted messages. Share their allowlist across navigation, message validation, channel authorization and insert filtering. Reject a retired room even for a signed-in user. Verify that sender identity comes from a verified Firebase ID token.

Dependency: existing HW2 chat.

## T2 - Responsive room navigation

Use a named inline-size container. Show an expandable room list at widths up to 600px and persistent room navigation above 600px. Keep aria-expanded synchronized, preserve keyboard focus when the drawer closes, and provide readable bubbles and 44px touch targets.

Dependency: T1.

## T3 - Socket lifetime and accessibility evidence

Exercise 21 consecutive deliveries in one room. Count WebSocket opens, message frames and closes. Switch rooms and sign out, inspect cleanup and capture evidence. Measure bubble contrast and mobile and desktop Lighthouse accessibility. Distinguish fixture, replica-set and production results.

Dependency: T1 and T2.

## T4 - Production service and handoff

Serve the Vite build and Express API on the hosting platform port. Require a MongoDB replica set, Firebase Admin identity and Pusher server credentials for production chat. Document browser build variables and server secrets separately, health checks, API responses and public smoke tests. Report deployment as verified only after reaching a live service.

Dependency: T1 through T3.
