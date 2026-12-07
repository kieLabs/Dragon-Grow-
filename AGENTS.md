# AGENTS — DRAGON GROW Engineering Rules

## 1. Read first
Before changing files, read completely:
1. `PRODUCT.md`
2. `ARCHITECTURE.md`
3. `ACCEPTANCE.md`
4. this file
5. existing source files, README files, package manifests, workflows, and Git status

If this is an existing repository, inspect and preserve working behavior. Do not assume a blank project.

## 2. Project purpose and scope
Build DRAGON GROW for GAMERKie: stylized 3D dragon visuals with 2D-plane gameplay, first as a polished Offline Survival MVP, then three real online modes (Open World Survival, Battle Arena, Cooperative World/Boss), each with a maximum of 30 human players per room.

Do not silently reduce the three-mode product requirement. Stage delivery honestly: unreleased online modes must be disabled or marked Coming Soon.

## 3. Target and artifacts
- Static browser frontend for GitHub Pages and Blogger iframe.
- Separate Node.js online backend and PostgreSQL database for online features.
- No native app package required.
- Hosting provider, credentials, paid services, and production domain are undecided.

## 4. Project map
Follow the existing repository if present. Suggested structure:
- `index.html`
- `css/`
- `js/` or `src/`
- `assets/`
- `server/`
- `tests/`
- `README.md`
- `README-HI.md`
- `PROJECT_STATUS.md`

Do not force this structure if the repository already has a sound architecture.

## 5. Engineering rules
- Inspect the actual stack and commands before installing or changing dependencies.
- Use small, reviewable milestones and a working vertical slice.
- For every new behavior, write a failing test first, implement the minimum, then refactor.
- Run focused tests during development and the full documented test suite before reporting completion.
- Separate rendering from deterministic gameplay simulation.
- Keep gameplay on a 2D plane; use 3D only for rendering/animation.
- Use stable interfaces and schema validation at external boundaries.
- Server-authoritative online rules: never trust client score, XP, damage, position claims, rewards, or winner.
- Keep secrets and privileged credentials out of frontend files and Git.
- Use HTTPS/WSS in production.
- Validate and rate-limit online messages.
- Use idempotent match result/reward persistence.
- Make offline mode independent of backend availability.
- Distinguish local offline scores from verified online scores.
- Keep touch targets accessible and desktop controls functional.
- Use original assets or assets with documented licenses. Do not rip assets or imitate protected characters.
- Avoid unnecessary frameworks, dependencies, physics engines, and premature distributed infrastructure.
- Do not add real-money purchases, ads, chat, or analytics in MVP.
- Do not claim a feature works unless it has been run and verified.

## 6. Commands
No repository has been inspected yet. Therefore all commands are **To confirm**.
- Install: To confirm from package manifest/lockfile.
- Development: To confirm from repository scripts.
- Build: To confirm from repository scripts.
- Unit/integration tests: To confirm from repository scripts.
- Lint/typecheck: To confirm from repository scripts.
- Backend tests: To confirm from server package manifest.
Never invent `npm test`, build, or deployment commands.

## 7. Smallest vertical slice
1. Inspect repo and report existing state.
2. Create a menu that starts Offline Survival.
3. Render one original placeholder baby dragon in an orthographic 2D-plane scene.
4. Implement normalized keyboard/touch movement and world bounds.
5. Add one collectible food item, XP, growth, and visible HUD update.
6. Add one deterministic unit test for each gameplay rule.
7. Verify in a real browser on desktop and mobile viewport.
8. Record build/test evidence in `PROJECT_STATUS.md`.

Do not begin online multiplayer before the offline core loop is stable and its contracts are testable.

## 8. Definition of done for each task
A task is done only when:
- required behavior is implemented;
- tests were written and run;
- relevant acceptance cases are updated with evidence;
- no prohibited scope changed;
- existing required behavior still works;
- known limitations are stated;
- `PROJECT_STATUS.md` records files changed, commands run, results, and next step.

## 9. Mandatory stop conditions
Stop and ask the user before:
- selecting or creating paid hosting/services;
- using real credentials or secrets;
- changing public access, domains, account provider, or production configuration;
- destructive data changes or database migrations without backup/approval;
- adding payments, ads, tracking, chat, or personal-data collection;
- changing the approved three-mode / 30-human-player product requirement;
- choosing materially different art/engine architecture;
- production deployment or public release;
- making privacy, legal, age-rating, or moderation claims without appropriate review.

## 10. Reporting
At each milestone report:
1. What changed.
2. Files changed.
3. Tests actually executed and exact outcomes.
4. Browser/device verification performed.
5. Acceptance cases passed/failed/blocked/not tested.
6. Known limitations.
7. Next bounded task.

Never report generated code as a tested or deployed game.
