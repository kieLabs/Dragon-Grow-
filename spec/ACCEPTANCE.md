# DRAGON GROW — Acceptance and Test Plan

## 1. Scope
This plan covers the first playable Offline Survival release and the later three online modes. Passing the offline criteria does not imply online multiplayer is complete.

## 2. Target platform and artifact
- Frontend artifact: static browser build suitable for GitHub Pages and Blogger iframe.
- Online artifact: separately deployed Node.js backend plus configured PostgreSQL database.
- Target browsers/devices: current stable Chrome, Edge, Firefox, Safari; Android Chrome and iOS Safari; desktop Windows/macOS/Linux browsers.
- Exact reference devices and minimum browser versions: **To confirm before release**.
- Test environment: local development, staging backend, and production only after authorization.

## 3. Test data
- Fresh local profile and existing local profile.
- Dragon states: Baby, Forest, Fire.
- Food: berry, meat, fire crystal, golden fruit, magic orb.
- Enemies: passive, fleeing, pursuing, attacking.
- Online room populations: 1, 10, 20, and 30 human clients.
- Invalid payloads, expired session, duplicate result ID, disconnect/reconnect, incompatible protocol version.

## 4. Result vocabulary
- `Not tested`: no evidence collected.
- `Pass`: expected behavior demonstrated with evidence.
- `Fail`: expected behavior not demonstrated.
- `Blocked`: test cannot run because a documented prerequisite is missing.
No acceptance case may be marked Pass merely because code was written.

## 5. Offline MVP acceptance cases

### AC-001 — Game starts without backend
- Related module: Bootstrap / Offline mode
- Given: frontend assets are available locally or cached as required
- When: player opens the game with network disabled
- Then: main menu and Offline Survival can start without backend requests
- Must not: block offline play on account login or WebSocket connection
- Test data: network disabled, fresh browser profile
- Evidence: browser recording, network log, console log
- Result: Not tested

### AC-002 — Responsive menu and mode availability
- Related module: UI
- Given: game is opened on mobile and desktop viewport sizes
- When: player navigates the menu
- Then: controls remain visible, readable, and usable; unavailable online modes are clearly marked Coming Soon
- Must not: show nonfunctional modes as playable
- Test data: narrow mobile, tablet, desktop viewports
- Evidence: screenshots and interaction notes
- Result: Not tested

### AC-003 — Dragon movement
- Related module: Input / Simulation
- Given: a new offline run
- When: player uses joystick, WASD, or arrow keys
- Then: dragon moves smoothly in the 2D plane and remains within world bounds
- Must not: move diagonally faster than cardinal movement or escape world bounds
- Test data: all movement directions and diagonal input
- Evidence: automated unit tests and browser capture
- Result: Not tested

### AC-004 — Food collection and growth
- Related module: Food / Progression
- Given: dragon is near each food type
- When: dragon overlaps collectible food
- Then: food is collected once, disappears, and grants configured XP/energy
- Must not: grant duplicate rewards from one collectible
- Test data: each food type, simultaneous overlap, repeated collision frames
- Evidence: unit tests and gameplay recording
- Result: Not tested

### AC-005 — Evolution thresholds
- Related module: Evolution
- Given: XP reaches a configured threshold
- When: the threshold is crossed
- Then: eligible evolution becomes available and selection applies the correct form/stats
- Must not: skip stages, double-unlock, or lose earned progression
- Test data: just below, exact threshold, above threshold
- Evidence: progression unit tests and gameplay capture
- Result: Not tested

### AC-006 — Ability cooldown and bounds
- Related module: Powers
- Given: ability is ready
- When: player activates Fire, Dash, or Shield
- Then: ability effect occurs and cooldown is displayed
- Must not: activate before cooldown ends or exceed world/movement limits
- Test data: ready, cooldown, repeated rapid input
- Evidence: unit tests and browser recording
- Result: Not tested

### AC-007 — Collision, damage, death, restart
- Related module: Combat / Lifecycle
- Given: dragon collides with hazards or enemies
- When: damage reaches zero health
- Then: death/results screen appears and restart creates a clean new run
- Must not: retain stale enemies, duplicate rewards, or corrupt local progression
- Test data: hazard, enemy attack, repeated restart
- Evidence: unit tests and gameplay recording
- Result: Not tested

### AC-008 — Offline AI behavior
- Related module: AI
- Given: offline run with AI entities
- When: AI detects food, player, or threat
- Then: configured wander/seek/flee/pursue/attack behavior occurs within its detection rules
- Must not: teleport, leave world bounds, or run unbounded update loops
- Test data: seeded deterministic scenarios
- Evidence: AI unit tests and gameplay recording
- Result: Not tested

### AC-009 — Local save and recovery
- Related module: Persistence
- Given: player has local settings and progression
- When: browser reloads, storage is unavailable, or save data is malformed
- Then: valid save is restored or a safe default/recovery path is shown
- Must not: crash startup or silently trust malformed data
- Test data: valid, missing, old-version, malformed, quota/storage error
- Evidence: persistence tests and browser console
- Result: Not tested

### AC-010 — Touch and desktop input
- Related module: Input / UI
- Given: supported touch and desktop devices
- When: player uses touch joystick/buttons or keyboard/mouse
- Then: input is responsive, buttons do not block each other, and pause works
- Must not: scroll the page unintentionally during active touch gameplay
- Test data: Android, iOS, desktop
- Evidence: device recordings and test notes
- Result: Not tested

### AC-011 — Rendering and performance measurement
- Related module: Renderer
- Given: named reference devices and a representative busy scene
- When: gameplay runs for a defined test interval
- Then: frame-time, memory, and load behavior are measured and compared to agreed release targets
- Must not: claim 60 FPS without measured evidence
- Test data: low/medium/high graphics settings
- Evidence: performance trace and device/browser details
- Result: Not tested

## 6. Online acceptance cases (release gates)

### AC-012 — Authentication and session validation
- Related module: Sessions
- Given: valid, expired, missing, and malformed session credentials
- When: client requests an online session
- Then: valid session is accepted and invalid session is rejected with a structured error
- Must not: expose tokens, stack traces, or internal details
- Test data: valid/expired/invalid credentials
- Evidence: API integration tests and redacted logs
- Result: Not tested

### AC-013 — 30-player room capacity
- Related module: Room manager
- Given: one room with 30 human slots
- When: 30 clients join and a 31st client attempts to join
- Then: first 30 are accepted according to room rules and the 31st is rejected or queued
- Must not: exceed 30 human players or count AI entities as humans
- Test data: 1, 10, 20, 30, and 31 clients
- Evidence: automated integration/load-test report
- Result: Not tested

### AC-014 — Mode separation
- Related module: Matchmaking / Mode rules
- Given: queues for Open World Survival, Battle Arena, and Cooperative World/Boss
- When: players join each queue
- Then: each player enters a room with the requested mode and correct mode-specific rules
- Must not: mix mode rules or silently change a requested mode
- Test data: all three mode values
- Evidence: integration tests and room logs
- Result: Not tested

### AC-015 — Server-authoritative movement and combat
- Related module: Simulation
- Given: online match
- When: clients send valid and invalid movement/ability inputs
- Then: server validates bounds, rate, cooldown, collision, damage, XP, and state transitions
- Must not: accept client-claimed damage, score, XP, reward, or winner
- Test data: malformed vectors, impossible movement, spam, forged hit/reward messages
- Evidence: server tests and security test report
- Result: Not tested

### AC-016 — Match results and idempotent rewards
- Related module: Results / Persistence
- Given: a completed match
- When: result persistence is retried or duplicate messages arrive
- Then: one authoritative result and one reward grant are stored
- Must not: duplicate rewards or allow one user to read another user's private result
- Test data: duplicate result ID and concurrent retries
- Evidence: database constraint tests and integration logs
- Result: Not tested

### AC-017 — Disconnect and reconnect
- Related module: Session / Room lifecycle
- Given: a player disconnects during an active match
- When: player reconnects within configured grace period or after expiry
- Then: valid reconnect restores the permitted session state; expired reconnect follows documented policy
- Must not: create duplicate player slots or duplicate rewards
- Test data: network loss, browser close, expired token, repeated reconnect
- Evidence: integration tests and gameplay recording
- Result: Not tested

### AC-018 — Cooperative boss synchronization
- Related module: Co-op / Boss
- Given: multiple players in a co-op room
- When: boss changes phase, attacks, takes damage, or is defeated
- Then: all clients converge on server-authoritative boss state and results
- Must not: allow clients to independently declare boss defeat or rewards
- Test data: 2, 10, and 30 clients; latency simulation
- Evidence: synchronized recordings and server logs
- Result: Not tested

### AC-019 — Leaderboard integrity
- Related module: Leaderboard
- Given: valid match results and forged client score submissions
- When: leaderboard is updated and queried
- Then: only server-verified results affect ranking
- Must not: accept offline scores as verified online scores
- Test data: valid result, forged score, unauthorized query
- Evidence: API and database tests
- Result: Not tested

### AC-020 — Protocol compatibility
- Related module: Online client/server protocol
- Given: supported and unsupported client protocol versions
- When: client connects
- Then: supported clients connect; incompatible clients receive an update-required response
- Must not: silently interpret unknown message formats
- Test data: current, older, and invalid protocol version
- Evidence: contract tests
- Result: Not tested

## 7. Blogger and deployment acceptance

### AC-021 — Static frontend build
- Related module: Build
- Given: clean checkout and documented toolchain
- When: documented build command runs
- Then: static output is generated without missing assets
- Must not: require backend secrets during static build
- Test data: clean environment
- Evidence: build log and artifact listing
- Result: Not tested

### AC-022 — Blogger iframe integration
- Related module: Embed / Responsive UI
- Given: deployed frontend and Blogger test post
- When: post opens on mobile and desktop
- Then: game fits the available frame and fullscreen works where browser policy permits
- Must not: expose backend secrets or break navigation
- Test data: mobile and desktop browsers
- Evidence: URLs, screenshots, console/network logs
- Result: Not tested

### AC-023 — Production security configuration
- Related module: Deployment
- Given: staging/prod configuration
- When: security checks run
- Then: HTTPS/WSS, CORS/frame allowlist, rate limits, secret handling, and safe error responses are verified
- Must not: ship development credentials or open unrestricted admin endpoints
- Test data: allowed and disallowed origins, invalid requests
- Evidence: configuration review and security test report
- Result: Not tested

## 8. Release gate
A public Offline MVP may be accepted when AC-001 through AC-010 and AC-021/AC-022 pass on agreed target devices, with AC-011 measured and documented.

Online release requires AC-012 through AC-020 and AC-023 to pass, including actual 30-client room load testing for each mode that is enabled. A mode that has not passed remains disabled or marked Coming Soon.

## 9. Known limitations until tested
- No verified frame-rate guarantee.
- No verified 30-player capacity.
- No selected production backend host.
- No selected authentication provider.
- No public privacy/retention policy yet.
- No production deployment authorization.
