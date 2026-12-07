# DRAGON GROW — Product Specification

## 1. Project identity
- **Product:** DRAGON GROW
- **Publisher:** GAMERKie
- **Tagline:** Eat. Grow. Evolve. Rule the Sky.
- **Genre:** Dragon growth, survival, action, evolution
- **Visual/gameplay direction:** polished stylized 3D characters and environments rendered in a 2D gameplay plane
- **Primary platforms:** modern mobile and desktop web browsers
- **Delivery:** static HTML5 frontend suitable for GitHub Pages and Blogger iframe embedding; separately hosted online backend
- **Languages:** English-first UI architecture; keep user-facing strings centralized so Hindi can be added later

## 2. One-sentence goal
Let players begin as a small dragon, collect food and elemental energy, grow and evolve, survive hostile creatures and hazards, defeat bosses, and compete or cooperate with up to 29 other real players online.

## 3. Intended users and scenarios
- Casual browser-game players on phones, tablets, and desktop computers.
- Solo players who want a complete offline survival experience without an internet connection.
- Online players who want open-world survival, battle arena, or cooperative boss challenges.
- Returning players who expect their local progress to persist offline and their authenticated profile/progression to synchronize online.

## 4. Core product pillars
1. **Immediate fun:** responsive movement, satisfying food collection, clear growth feedback.
2. **Visible evolution:** body scale, wings, horns, effects, and abilities visibly change.
3. **Readable combat:** telegraphed attacks, fair collision rules, cooldowns, and clear damage feedback.
4. **Three distinct online modes:** open-world survival, battle arena, and cooperative world/boss play.
5. **Accessible browser delivery:** no mandatory installation; touch and keyboard/mouse support.

## 5. Core gameplay loop
1. Select Offline or Online.
2. Select a dragon/loadout and mode where applicable.
3. Spawn in a world or arena.
4. Move to collect food, crystals, and mission objectives.
5. Earn XP and elemental energy.
6. Avoid hazards, hunt suitable enemies, and use abilities.
7. Reach evolution thresholds and choose an available evolution.
8. Complete a run, defeat a boss, or win a match.
9. Receive results and rewards; save progress.

## 6. Game modes

### 6.1 Offline Survival
- Fully playable with no network connection after the game assets are loaded.
- One human player versus locally simulated AI creatures.
- Endless survival run with food, hazards, roaming enemies, growth, and staged evolution.
- A local run can be paused and resumed only if the browser supports reliable local persistence; otherwise clearly offer a fresh run.
- Local best score and unlocked cosmetic/evolution progress are stored locally.
- Offline scores are explicitly labelled **Local** and are never submitted as verified online leaderboard scores.

### 6.2 Online Open World Survival
- One match room supports **up to 30 total human players**.
- Players explore a shared world, collect resources, grow, evolve, and compete for survival/score.
- The match ends on its configured duration or when its end condition is reached; exact duration is a server configuration, not hard-coded in the client.
- AI wildlife and environmental hazards may populate the world.
- Players can attack or avoid one another according to server-authoritative combat rules.
- Respawn policy, if enabled for a room, is defined by room configuration and shown before joining.
- No claim of persistent seamless MMO world: this is an instanced match room.

### 6.3 Online Battle Arena
- One match room supports **up to 30 total human players**.
- A bounded arena with a shrinking danger zone or other clearly telegraphed pressure mechanic.
- Players collect resources and fight; last surviving player or highest valid score at match timeout wins, according to the selected queue rules.
- Matchmaking should prefer similar progression/power where sufficient population exists; never delay indefinitely—use a configurable queue timeout and disclose relaxed matching.
- Match rewards are server-calculated.

### 6.4 Online Cooperative World / Boss
- One co-op room supports **up to 30 total human players**.
- Players cooperate against world threats and a boss encounter.
- Shared objective progress; individual contribution stats may be displayed but must not unfairly determine rewards.
- Boss attacks are telegraphed and synchronized by the server.
- Victory/defeat and rewards are calculated by the server.

### 6.5 Mode distinction
All three modes are required in the product, but should be released in staged milestones:
- First playable release: Offline Survival.
- Online beta: Open World Survival and Battle Arena after server stability gates pass.
- Co-op release: Cooperative World/Boss after boss synchronization and load testing pass.
The mode selection UI may show unreleased modes as **Coming Soon** until their acceptance gates pass. Do not present nonfunctional buttons as available.

## 7. Players per match
- Hard cap: **30 human player slots per match room**, including the local player.
- A room may start below capacity if its configured minimum is met.
- AI entities do not count toward the 30 human-player cap.
- The client must display current human player count and room capacity.
- Server enforces capacity; client-side checks are not sufficient.
- Initial load tests must include 1, 10, 20, and 30 concurrent human clients per room.

## 8. Dragon progression

### 8.1 Initial playable character
One original emerald-green baby dragon with animated head, neck, torso, legs, wings, and tail. The first prototype may use a temporary original placeholder model, but no copyrighted character or ripped asset.

### 8.2 Evolution stages
Proposed progression thresholds; tune through playtesting:
1. Baby Dragon — start
2. Forest Dragon — level 5
3. Fire Dragon — level 12
4. Ice Dragon — level 20
5. Thunder Dragon — level 30
6. Shadow Dragon — level 45
7. Ancient Dragon — level 60
8. Legendary Dragon — level 80

MVP only needs Baby, Forest, and Fire stages. Evolution must be a meaningful visual and gameplay milestone, not just a scale multiplier.

### 8.3 Growth inputs
- Berries: small XP gain.
- Meat: medium XP gain.
- Fire crystals: fire energy.
- Ice crystals: ice energy.
- Golden fruit: rare evolution resource.
- Magic orbs: temporary ability charge.

All XP, resource amounts, level thresholds, and reward tables must be defined in shared configuration and validated by the server in online modes.

### 8.4 Progression and fairness
- Dragon size affects visual scale and a bounded set of gameplay values.
- Avoid runaway size advantage: cap combat-stat scaling and use matchmaking/arena balancing.
- Cosmetic purchases or unlocks must not create pay-to-win advantages.
- No paid currency or payment processing is in MVP.

## 9. Abilities
Initial design:
- Fire Breath: short-range cone attack with cooldown.
- Thunder Dash: quick movement burst with collision/terrain validation.
- Dragon Shield: temporary damage reduction or immunity with cooldown.

Later abilities:
- Ice Blast, Energy Magnet, Sky Roar, Mega Evolution.
Abilities need readable effects, cooldown indicators, server validation online, and accessible touch targets.

## 10. Worlds and content
Planned worlds:
1. Emerald Forest — starter world.
2. Volcano Kingdom — lava hazards and fire creatures.
3. Frozen Valley — ice hazards and ice creatures.
4. Thunder Highlands — storm hazards and floating islands.
5. Shadow Realm — late-game threats and rare resources.

MVP includes one Emerald Forest arena/world. Other worlds are later content and must not block the first playable release.

## 11. Enemies and bosses
- Small creatures: passive or flee.
- Medium creatures: patrol or pursue within a bounded radius.
- Large creatures: defend territory and telegraph attacks.
- Bosses: distinct phases, telegraphed attacks, health bar, clear vulnerability windows, server-authoritative state online.
MVP: at least two simple AI enemy behaviours and one basic boss prototype may be deferred until the offline loop is stable.

## 12. Main screens
- Loading / publisher splash.
- Main menu.
- Mode selection.
- Dragon selection / cosmetics.
- World or queue selection.
- Gameplay HUD.
- Evolution choice / evolution animation.
- Pause/settings.
- Matchmaking and connection status.
- Results / rewards.
- Leaderboard.
- Profile / account entry (online only).
- Shop shell for cosmetics only; no real-money checkout in MVP.

## 13. Controls
### Mobile
- Left virtual joystick for movement.
- Right-side ability buttons: Fire, Dash, Shield.
- Buttons must have safe spacing, touch feedback, and configurable opacity/position if practical.
- Landscape is the recommended layout; portrait should show a clear rotate-device prompt or a deliberately supported adaptive layout.

### Desktop
- WASD or arrow keys: movement.
- Mouse: aim direction.
- Left click: Fire Breath.
- Space: Dash.
- Q: Shield.
- Escape: pause/menu.

## 14. Inputs and outputs
**Inputs:** touch/mouse/keyboard, selected mode, player identity where online, gameplay actions, server messages, local save data.
**Outputs:** rendered game state, health/XP/level, evolution state, match state, result summary, local/cloud progression, leaderboard entries.

## 15. MVP modules
1. Responsive menu, mode selection, and HUD.
2. 2D-plane movement with 3D-style dragon rendering and camera.
3. Food collection, XP, growth, and three-stage evolution.
4. Basic collision, health, death/restart, and local save.
5. Offline AI creatures and one polished Emerald Forest environment.
6. Input abstraction for touch and desktop.
7. Automated tests for deterministic gameplay rules.

## 16. Later phases
- Online identity and profile.
- Authoritative WebSocket game server.
- Open World Survival (30 human players).
- Battle Arena (30 human players).
- Cooperative World/Boss (30 human players).
- Five worlds, eight evolutions, more enemies and bosses.
- Cloud saves, leaderboards, missions, cosmetic collection.
- Audio polish, accessibility options, performance tuning, analytics with privacy review.

## 17. Explicitly excluded from MVP
- Real-money purchases, subscriptions, loot boxes, or paid currency.
- Voice chat or free-form player chat.
- User-generated content.
- Cross-game accounts or social graph.
- Persistent MMO world across matches.
- Mobile app-store packaging.
- Ads until gameplay and applicable ad-policy review are complete.
- Claims of 30-player readiness before real load tests pass.

## 18. Business and gameplay rules
- Server is authoritative for online movement validation, collisions, damage, XP, rewards, match results, and leaderboard writes.
- Client is authoritative only for local presentation/input prediction in offline play.
- A disconnect must not duplicate rewards or create multiple active sessions for the same player.
- Offline progression and online progression must be clearly distinguished. Do not automatically trust or upload offline scores.
- Match capacity is 30 human players maximum.
- Each mode has separate matchmaking/room rules.
- Rewards are granted once per completed match using an idempotent match-result identifier.
- All random gameplay outcomes that affect online fairness are generated or verified server-side.
- Avoid exposing internal server errors, secrets, or database details to the browser.

## 19. Target platform and delivery
- Browser frontend: current stable Chrome, Edge, Firefox, and Safari versions available at release; test actual target devices.
- Mobile: Android Chrome and iOS Safari responsive browser support.
- Desktop: Windows, macOS, and Linux browsers; no native installer required.
- Static frontend must be deployable to GitHub Pages and embeddable in Blogger using a responsive iframe.
- Online modes require a separately hosted backend with HTTPS/WSS and a database.
- Exact hosting provider, budget, domain, and service limits remain undecided.
- No backend or hosting service may be assumed to exist until configured and tested.

## 20. Installation and updates
- Players open the hosted game URL; no installation required.
- Blogger post embeds the hosted game using an iframe with responsive sizing and fullscreen support where allowed.
- Frontend updates are deployed as static assets. Use cache-safe filenames or versioning for changed assets.
- Online protocol changes must be compatible or explicitly versioned; reject incompatible clients with a user-friendly update message.

## 21. Success measures
- A new player can start an offline run without instructions.
- Movement, food collection, growth, evolution, death, and restart work reliably.
- Offline mode works with network disabled after required assets are available.
- No critical browser console errors during core play.
- Stable target frame rate is measured on named reference devices before release.
- Online modes are accepted only after 1/10/20/30-client room tests, disconnect/reconnect tests, server validation tests, and abuse tests.
- Blogger iframe works on mobile and desktop.
- No unverified claims of performance, security, or player capacity.

## 22. Assumptions to confirm
- Final art direction, dragon silhouette, and exact asset source.
- Backend hosting provider, budget, and database operations.
- Account provider and guest-to-account migration policy.
- Exact match durations, minimum players, respawn rules, map dimensions, and reward tables.
- Whether the game should support portrait gameplay or landscape-only.
- Privacy policy, age rating, analytics, and ad policy before public online launch.
