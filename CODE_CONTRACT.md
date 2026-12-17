# Multi-room chat contract

| Interface | Contract and verification |
| :--- | :--- |
| Room navigation | general is Community Appeal Hub. review is Hen Ho Nhung Khong Yeu. Up to 600px of container width, Choose room exposes the list and reports its state with aria-expanded. Above 600px both rooms remain visible. |
| Google sign-in | The browser uses modular Firebase Auth. Express verifies the bearer ID token before history reads, writes and channel authorization. Missing and invalid tokens return 401. The server supplies sender identity and role. |
| GET /api/v2/chat/rooms/{roomId}/messages | Returns up to 100 recent messages in chronological order. An unknown room returns 404. |
| POST /api/v2/chat/rooms/{roomId}/messages | Accepts text of 1 to 1000 characters after trimming. Returns the persisted MongoDB message with HTTP 201. Empty or oversized text returns 400. |
| POST /api/v2/chat/channel-auth | Accepts a socket ID and private channel for one of the two allowed rooms. Unsupported channels return 403. |
| MongoDB and Pusher | A replica-set change stream watches inserts for the two allowed room IDs. Publish chat-message to private-room-{roomId}. Advance the resume token after successful publication. The client reconciles by persisted message ID. Switch and sign-out release the previous subscription and connection. |
| Local evidence | Chrome received 21 distinct chat frames through one connection with zero reconnects before switching rooms. The fixture used the production Messaging component, room hook, Pusher JS, MongoDB change stream and local channel transport with a test identity. Mobile and desktop Lighthouse accessibility both scored 100. Measured bubble text contrast was 12.86:1 in light mode and 13.19:1 in dark mode. All visible chat controls measured at least 44 by 44 pixels in the mobile check. |
| Repository | https://github.com/24520637/lab5_web/tree/HW-3 |
| Public deployment | Pending hosting and service-account provisioning. Local measurements cover the signed-in chat fixture. Production Google sign-in, cross-browser delivery and public endpoint checks require the live origin. |

## Hosting

The Render Blueprint builds the React client and runs the Express service from HW-3. Supply server variables and public Vite build settings from .env.example through the hosting dashboard. Configure a MongoDB replica set and database user with change stream access. Use one Firebase project for browser and Admin credentials, enable the Google provider, authorize the deployed domain and mount firebase-admin.json as a secret file. Configure one Pusher Channels app for the server and browser. Rebuild after changing Vite settings.

Before accepting a deployment, check the public reels endpoint, confirm unauthenticated room history returns 401 and sign in with two Google sessions. Send 21 messages, inspect Network, switch rooms, sign out and repeat Lighthouse on the public origin.

[Chrome Network](docs/hw3/evidence/network-21.png) · [Desktop chat](docs/hw3/evidence/desktop-room.png) · [Mobile drawer](docs/hw3/evidence/mobile-drawer.png) · [Mobile Lighthouse](docs/hw3/evidence/lighthouse-mobile.png) · [Desktop Lighthouse](docs/hw3/evidence/lighthouse-desktop.png)
