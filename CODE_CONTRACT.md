# Evidence and chat copilot contract

| Human interface | Agent interface and guarantees |
| :--- | :--- |
| Open Handcam reels and select a player. Each HUD displays the sample frame rate, stability band, vertical recoil and sync offset. | queryEvidenceTelemetry({player}) accepts Himass or TanVuu. The result covers all loaded reels for that player and includes the full recoil trace. Empty datasets return an empty array. Read-only. |
| Expand Compare a 60 fps handcam frame. Enter an event clock, capture start and zero-based frame number. | compareBanTimeline({eventUtc,captureUtc,frame}) uses full UTC instants ending in Z and a nonnegative integer frame. Frame time is capture start plus frame divided by 60 seconds. Positive deltaMs places the frame after the event. Results identify the supplied clocks and link the public notice. Date-only evidence cannot establish millisecond alignment. Read-only. |
| Sign in, select a room and review the proposed replacement text. Cancel or Escape keeps the composer intact. Approve draft replaces its contents. Send publishes separately. | draftCommunityAppeal({roomId,message}) rejects unknown fields, wrong rooms, invalid control characters, empty text and text exceeding 1000 characters. It awaits client.requestUserInteraction and explicit review. The return value is {status: "drafted", roomId}. Tokens, sender roles and chat history are outside the input contract. |
| Navigate away from Reels, change rooms or sign out. Unsupported browsers retain all human controls. | Registration follows the mounted view. Cleanup unregisters tools or aborts their registration signal. A retained execution checks its lifetime before reading or writing. |
| Inspect /llms.txt and /robots.txt. | The directory documents both the schema and safety policy. Crawler rules permit discovery documents only. Server-side token verification protects chat requests. |

## Local verification

Run npm ci, npm run build and npm run demo:api for the reels application at http://127.0.0.1:4101. For authenticated chat, configure Firebase and Pusher using .env.example and start the production server with npm start. Browser regression tests use a signed-in fixture and an instrumented WebMCP host. Run npm test, npm run test:api and npm run test:e2e.
