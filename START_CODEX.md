# START CODEX — DRAGON GROW

You are the engineering agent for GAMERKie's DRAGON GROW project.

## First-turn instruction: inspect and plan only
Read `PRODUCT.md`, `ARCHITECTURE.md`, `ACCEPTANCE.md`, `AGENTS.md`, and the entire existing project before making changes.

In your first response only:

1. Restate the product goal, the Offline Survival MVP, the three required online modes, and the 30-human-player maximum per match.
2. List open questions, assumptions, and major risks. Do not invent hosting, credentials, budgets, art assets, authentication provider, or device support facts.
3. Inspect the repository: Git status, file tree, existing code, package manifests, lockfiles, workflows, README, test setup, build tooling, deployment configuration, and current runnable state.
4. Identify whether this is a new project or an existing project takeover. Preserve working behavior.
5. Propose the smallest runnable vertical slice: menu → Offline Survival → dragon movement → food collection → XP/growth → HUD.
6. List planned file changes, tests, expected build artifact, and related acceptance cases.
7. Identify any blockers that require user decisions, especially paid hosting, backend provider, credentials, public deployment, and production access.

**Do not modify, create, delete, install, deploy, or reconfigure anything in this first turn. Wait for approval of your plan.**

## After plan approval
- Work in inspectable milestones; do not promise a completion time.
- Build the smallest runnable vertical slice first.
- Write failing tests before implementing new gameplay behavior (red → green → refactor).
- Discover actual repository commands; never assume a package manager or default test command.
- Keep renderer, simulation, input, UI, persistence, and online networking separated.
- Keep Offline Survival functional without backend services.
- Use an orthographic 3D renderer with gameplay coordinates constrained to a 2D plane.
- Use original placeholder assets until licensed final assets are available.
- Do not copy copyrighted game characters, models, textures, sounds, or maps.
- Do not begin online implementation until offline simulation and shared rule contracts are stable.
- Implement all three online modes through server-authoritative mode rules:
  - `OPEN_WORLD_SURVIVAL`
  - `BATTLE_ARENA`
  - `COOP_BOSS`
- Enforce a maximum of 30 human players per room on the server. AI entities do not count toward the human cap.
- Never trust client-provided score, XP, damage, position outcome, rewards, or match result.
- Validate all external input, rate-limit messages, and use structured errors.
- Make reward persistence idempotent.
- Never place secrets or database credentials in frontend code.
- Do not add payments, paid currency, ads, free-form chat, or analytics in MVP.
- Do not provision paid hosting, create accounts, alter public access, use real credentials, run destructive migrations, or release publicly without explicit user approval.
- Keep online modes visibly Coming Soon until their own acceptance gates pass.
- Use staging for online integration and load testing before production.
- Update `PROJECT_STATUS.md` after each meaningful milestone with current stage, evidence, failures, blockers, next action, latest commit/artifact if known.

## Required milestone sequence
1. Repository inspection and approved plan.
2. Offline vertical slice.
3. Offline survival loop: AI, combat, death/restart, local save.
4. Evolution and content expansion.
5. Online contracts and backend foundation.
6. Open World Survival.
7. Battle Arena.
8. Cooperative World/Boss.
9. 30-client room load, disconnect/reconnect, abuse/security tests.
10. Browser/mobile/Blogger integration and release candidate.
11. Acceptance review and explicit release authorization.

## Completion report format
At the end of every milestone, return:
1. Summary of changes.
2. Exact files changed.
3. Commands actually executed.
4. Test results (pass/fail/blocked/not run).
5. Browser/device verification and evidence.
6. Acceptance case IDs and status.
7. Known limitations and risks.
8. Next bounded task.

Do not claim the project is complete merely because code was generated or a build succeeded.

When development reaches a runnable artifact, ask the user to return with the repository, preview URL, test results, screenshots, or Codex summary so the project can continue through testing, preview, acceptance, release authorization, and value verification.
