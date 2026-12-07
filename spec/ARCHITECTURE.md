# DRAGON GROW — Technical Architecture

## 1. Architecture goals
- Deliver a responsive browser game with stylized 3D visuals and deterministic 2D-plane gameplay.
- Keep Offline Survival fully independent of the online backend.
- Add online modes through a server-authoritative architecture.
- Keep the static frontend deployable to GitHub Pages and embeddable in Blogger.
- Make game rules testable without rendering or network dependencies.
- Keep secrets and privileged logic out of the browser.

## 2. System boundary
### Frontend
- Static HTML/CSS/JavaScript application.
- Three.js for 3D models, lighting, camera, and effects where appropriate.
- Gameplay simulation on a 2D plane; no free 3D movement.
- LocalStorage or IndexedDB for local settings and local progress.
- Online client connects to HTTPS API and WSS game sessions.

### Backend
- Node.js service (framework to be selected after repository/toolchain inspection).
- WebSocket transport for real-time match state and player actions.
- Server-authoritative simulation for online matches.
- PostgreSQL for accounts, profiles, progression, match records, and leaderboard data.
- Optional Redis only if measured scale requires distributed matchmaking/pub-sub; not required for first deployment.

### Hosting
- Frontend: GitHub Pages or equivalent static host.
- Backend: separately hosted Node.js service with persistent process support, TLS/WSS, health checks, and environment variables.
- Database: managed or self-hosted PostgreSQL with backups.
- Hosting provider, region, price, and capacity are open decisions; do not provision paid services without explicit approval.

## 3. High-level architecture
```text
Browser (GitHub Pages / Blogger iframe)
  ├── UI and input layer
  ├── Three.js renderer (3D models, orthographic camera)
  ├── 2D gameplay rules (offline)
  ├── Local save adapter
  └── Online client
        ├── HTTPS API
        └── WSS session
              └── Node.js authoritative game server
                    ├── Matchmaking / room manager
                    ├── Simulation and validation
                    ├── Mode rules
                    └── Persistence adapter
                          └── PostgreSQL
```

## 4. Frontend modules
- `app/bootstrap`: asset loading, startup, feature detection.
- `app/ui`: menus, settings, HUD, results, accessible labels.
- `game/input`: normalized touch, keyboard, and mouse input.
- `game/renderer`: Three.js scene, orthographic camera, animation mixer, effects.
- `game/simulation`: 2D-plane movement, collision, health, XP, growth, abilities.
- `game/entities`: dragon, food, enemy, projectile, boss.
- `game/world`: world bounds, hazards, spawn points, object pooling.
- `game/ai`: deterministic offline AI state machines.
- `game/progression`: levels, evolution, rewards.
- `game/persistence`: versioned local save adapter.
- `online/client`: authentication state, matchmaking, WebSocket protocol, interpolation/reconciliation.
- `shared/config`: balance values and schema-safe shared constants.
- `shared/protocol`: message types and validation schemas shared by client/server where practical.

Keep rendering separate from simulation so unit tests can run headlessly.

## 5. Rendering and 2D gameplay
- Use Three.js with an orthographic camera for a consistent 2D gameplay plane.
- Dragon and environment assets may be GLB/GLTF with skeletal or object animation.
- Gameplay coordinates are 2D world coordinates `(x, y)`; render depth is controlled separately.
- No physics engine is required for MVP; use deterministic movement and collision primitives (circle/capsule/rectangle as appropriate).
- Keep hitboxes independent of decorative mesh geometry.
- Dragon scale changes visual size and a bounded gameplay radius; clamp maximum effective combat advantage.
- Use object pooling for food, particles, and short-lived effects.
- Use spatial hashing/grid for collision broad-phase when entity counts justify it.
- Use delta-time clamping and fixed-step simulation for stable behavior.
- Do not run online authoritative simulation solely on the client.

## 6. Simulation rules
### Offline
- Local fixed-step simulation with deterministic update order.
- Input is sampled and normalized.
- AI uses bounded state machines: wander, seek food, flee, pursue, attack, recover.
- Local random seed may be stored per run for reproducible debugging.
- Save only stable progression/settings; handle corrupted or outdated save data safely.

### Online
- Server owns canonical player positions, velocities, health, cooldowns, collisions, XP, resources, evolution, match state, and results.
- Client sends input intent, not claimed outcomes (e.g. movement vector and ability request; never “I hit player X for 100 damage”).
- Server validates input bounds, rate limits, cooldowns, world bounds, and legal state transitions.
- Server broadcasts snapshots/deltas. Client interpolates remote players and may predict local movement only if reconciled against server state.
- Use server monotonic tick/time for match logic.
- Disconnect grace period and reconnect token policy must be configured; reconnect tokens are short-lived, single-use, and stored securely.

## 7. Online modes and room model
- `OPEN_WORLD_SURVIVAL`: shared instanced world, max 30 human players.
- `BATTLE_ARENA`: bounded competitive arena, max 30 human players.
- `COOP_BOSS`: shared co-op world/boss encounter, max 30 human players.
- Every room has immutable `roomId`, `mode`, `capacity=30`, `createdAt`, `status`, `rulesetVersion`, and `serverRegion`.
- Room state transitions: `WAITING → COUNTDOWN → ACTIVE → RESULTS → CLOSED`.
- Reject joins when room is full, active-join policy disallows entry, client version is incompatible, or authentication/session validation fails.
- AI entities are separate from human capacity.
- Room manager must prevent a player from occupying two active slots in the same match.
- Mode-specific rules are isolated behind a mode rules interface; do not copy/paste the core simulation.

## 8. Suggested WebSocket contract
All messages include `protocolVersion`, `type`, and a validated payload. Use JSON initially for clarity; profile before considering binary encoding.

### Client → server
- `AUTH_SESSION`: short-lived access token or guest session token.
- `QUEUE_JOIN`: `{ mode, regionPreference? }`.
- `QUEUE_LEAVE`: `{ queueId }`.
- `ROOM_JOIN`: `{ roomId }`.
- `PLAYER_INPUT`: `{ sequence, moveX, moveY, aimX, aimY, buttons }`.
- `ABILITY_REQUEST`: `{ abilityId, inputSequence }` if separate from input stream.
- `PING`: `{ clientTime }`.
- `ROOM_LEAVE`: `{ roomId }`.

### Server → client
- `AUTH_OK` / `AUTH_ERROR`.
- `QUEUE_STATUS`: queue state and estimated status only if supported by measured data.
- `ROOM_FOUND`: room summary.
- `ROOM_STATE`: state, mode, currentPlayers, capacity, start status.
- `WORLD_SNAPSHOT`: tick, serverTime, entities, local authoritative state.
- `PLAYER_EVENT`: validated event such as damage, evolution, elimination.
- `MATCH_RESULTS`: matchId, result, reward summary.
- `ERROR`: structured `{ code, message, retryable }`.
- `PONG`: `{ serverTime }`.

Never trust client-provided player count, XP, damage, rewards, winner, or match result.

## 9. HTTP API outline
Use a consistent JSON response/error format and validate all external input.
- `GET /health` — service health (no sensitive diagnostics).
- `GET /api/v1/config` — public game config and protocol version.
- `POST /api/v1/sessions/guest` — create limited guest session if guest online play is enabled.
- `POST /api/v1/sessions` — account session (provider TBD).
- `DELETE /api/v1/sessions/current` — revoke current session.
- `GET /api/v1/profile` — current player profile.
- `GET /api/v1/leaderboards/:season` — paginated leaderboard.
- `GET /api/v1/matches/:matchId` — own match result, subject to authorization.
- `POST /api/v1/matches/:matchId/claim` — only if a claim workflow is required; idempotent and server-verified.
All errors use `{ "error": { "code": "...", "message": "...", "details": {} } }`; never expose stack traces.

## 10. Data model (initial proposal)
- `users`: `id`, `provider`, `providerSubject`, `createdAt`, `status`.
- `player_profiles`: `userId`, `displayName`, `selectedDragon`, `createdAt`, `updatedAt`.
- `player_progress`: `userId`, `level`, `xp`, `unlockedForms`, `unlockedCosmetics`, `version`, `updatedAt`.
- `matches`: `id`, `mode`, `rulesetVersion`, `startedAt`, `endedAt`, `status`, `region`.
- `match_players`: `matchId`, `userId`, `placement`, `score`, `contribution`, `rewardSummary`, `resultId`.
- `leaderboard_entries`: `season`, `userId`, `score`, `updatedAt`.
- `cosmetic_catalog`: `id`, `type`, `rarity`, `assetKey`, `isAvailable`.
Add unique constraints for provider identity, `(matchId,userId)`, and idempotent `resultId` as appropriate.
Do not store passwords directly; use a vetted identity provider or secure password-auth implementation if selected later.

## 11. Persistence
- Offline: versioned local save schema; validate on load; keep a backup copy or recoverable previous version where practical.
- Online: PostgreSQL is source of truth for persistent profile, progression, and results.
- Match simulation state is ephemeral in room memory initially; persist final match summary.
- Never sync local offline score as an authoritative online score.
- Define retention, export, and deletion behavior before public account launch.

## 12. Accounts and roles
- Player: can access own profile, progression, match history, and permitted leaderboard data.
- Guest: limited online identity if implemented; guest migration policy remains open.
- Admin/operator: operational role only, not exposed in public client; no admin console in MVP.
- Authorization is enforced server-side for every private resource.
- Workspace isolation is not applicable; user/profile ownership isolation is required.

## 13. Security and privacy
- No secrets, database credentials, signing keys, or privileged API tokens in static frontend.
- Use HTTPS/WSS only in production.
- Validate schemas and size limits at every network boundary.
- Rate-limit session creation, matchmaking, input messages, and leaderboard requests.
- Prevent replay/duplicate reward claims with unique match result IDs and atomic database constraints.
- Sanitize display names; no free-form chat in MVP.
- Avoid collecting unnecessary personal data; define privacy notice and retention before public online launch.
- Keep operational logs free of access tokens and sensitive user data.
- Apply origin/CORS/frame policies deliberately; Blogger iframe embedding must be explicitly allowed for the intended domain.
- Use server-side anti-cheat checks; do not promise cheat-proof behavior.
- Do not add analytics or advertising SDKs until reviewed for privacy, performance, and policy compliance.

## 14. Performance and capacity
- Target 60 FPS on agreed reference devices; this is a goal requiring measurement.
- Use adaptive pixel ratio, reduced particles, simplified shadows, and quality presets.
- Avoid per-frame allocations in hot loops where possible.
- Profile real devices before optimizing prematurely.
- Server simulation tick rate and snapshot rate are configuration values to be load-tested; do not claim a fixed rate until verified.
- Test one room with 1, 10, 20, and 30 human clients.
- Measure CPU, memory, outbound bandwidth, latency, packet loss, and recovery under disconnect/reconnect.
- If one process cannot safely support target rooms, scale by room sharding before introducing Redis or distributed state.

## 15. Testing architecture
- Unit tests: movement normalization, XP thresholds, evolution, collision primitives, cooldowns, reward calculation, state transitions.
- Integration tests: API validation, persistence, room capacity, WebSocket authentication, idempotent result writes.
- Load tests: 1/10/20/30 clients per room.
- Browser tests: mobile touch, desktop keyboard/mouse, Blogger iframe, fullscreen, offline network-disabled mode.
- Security tests: invalid payloads, rate limits, forged score/reward, duplicate result, unauthorized profile access.

## 16. Build and deployment
- Inspect repository before choosing bundler or commands.
- Prefer a static frontend build that emits deployable files to a documented output directory.
- Backend deploys separately and requires environment variables supplied by the hosting environment.
- Use environment-specific public API base URL; public frontend config may contain public URL only, never secrets.
- Configure allowed iframe origins and CORS based on actual deployment domains.
- Keep staging and production separate.
- Use database migrations with backups and rollback plan.
- No production deployment, paid service creation, domain change, or public access change without explicit approval.

## 17. Backup and rollback
- Database: scheduled backups and tested restore procedure before public launch.
- Frontend: retain previous known-good release artifact/commit.
- Backend: versioned release and rollback instructions.
- Protocol: compatibility gate; incompatible client receives update-required message.
- Before schema migrations, backup and test migration/rollback on staging.

## 18. Open decisions and risks
- Backend provider, region, budget, deployment process.
- Authentication provider and guest-account migration.
- Final match duration, minimum players, respawn and late-join rules.
- Server tick/snapshot rates and capacity.
- Art pipeline and final GLB model licensing.
- Exact privacy, moderation, age rating, and retention policies.
- Whether a service worker/PWA is desired; not required for initial MVP.
