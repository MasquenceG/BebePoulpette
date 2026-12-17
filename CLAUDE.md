# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

BebePoulpette is a cozy Tamagotchi-style web game (React + TypeScript + Vite + SCSS), deployed as a static site on Azure Static Web Apps. The player raises "bebePoulpette", a baby octopus, through life stages by feeding, cleaning, disciplining, and playing minigames with it.

## Environment constraint: Docker only, no local Node

**No Node/npm is installed on the host machine, and none should be.** Everything runs inside a Docker container. Do not suggest installing Node, running `npm install` on the host, or any local toolchain — always go through Docker.

- Start dev server: `docker compose -f docker-compose.dev.yml up --build` (also bound to the VS Code task "🐙 Lancer BebePoulpette (Docker)", `Ctrl+Maj+B`). Opens on **http://localhost:5173** with HMR via file polling (bind mount on Windows doesn't propagate native fs events, hence `VITE_USE_POLLING=true`).
- Stop: `docker compose -f docker-compose.dev.yml down`.
- `node_modules` lives in a named Docker volume, not the bind mount — deps install inside the container on start (`Dockerfile.dev`), never on the host.
- To run any npm script (build, lint, test), exec it inside the running container or via a one-off `docker compose run`, not directly.

## Commands (run inside the container)

- `npm run build` — `tsc --noEmit && vite build` → outputs to `dist/`.
- `npm run lint` — ESLint over the whole repo.
- `npm run format` — Prettier write.
- `npm run test:e2e` — Playwright tests (see `tests/`). Playwright's browser binaries are not preinstalled in the dev image — e2e runs typically use the `mcr.microsoft.com/playwright` image instead, joined to the same Docker network as the `web` service, hitting it by its container name (`bebepoulpette-dev`) rather than `localhost`. Vite's `server.allowedHosts` in `vite.config.ts` must list that container name or such requests get a 403.
- To exercise `IS_DEBUG`-gated features (the dev panel) from a browser or test, navigate to any path containing `/debug` (e.g. `http://localhost:5173/debug`) — works in dev and prod builds alike, it's a pathname check, not an env var.

## Architecture

### State: single reducer, two write paths

All game state lives in one `GameState` object (`src/game/types.ts`) updated by one pure reducer (`src/game/state/gameReducer.ts`) via `GameAction` (`src/game/state/actions.ts`). `GameProvider` (`src/game/state/GameProvider.tsx`) wires `useReducer` + two contexts (`GameStateContext`, `GameDispatchContext`, in `src/game/state/contexts.ts`), consumed through `useGameState()` / `useGameDispatch()` (`src/hooks/useGame.ts`).

Time advances the pet in exactly two places, both delegating to `advancePet` (`src/game/engine/advance.ts` → `applyDecay` + `applyAging`):
- **`TICK`**: dispatched every `TICK_INTERVAL_MS` by `useGameLoop` (one `setInterval`, plus an immediate re-tick on tab visibility change). Degradation is computed from the real elapsed `Δms` since `lastTickAt`, not from tick count — so the interval's exact cadence doesn't affect game balance.
- **`APPLY_OFFLINE`**: dispatched once on mount by `GameProvider`, catches up time elapsed since `lastSeenAt` (last time the app was open), capped by `OFFLINE_CAP_MS`. Idempotent by construction (resets `lastSeenAt` to `now`), so React StrictMode's double-invoke in dev is harmless.

`timeScale` (default 1, real-time) multiplies elapsed game time in both paths — this is what the dev panel's time-acceleration sliders control, and why gameplay tuning must work in terms of real elapsed time, not tick count.

### Persistence

`usePersistence` (`src/hooks/usePersistence.ts`) auto-saves to `localStorage` (`src/game/persistence/storage.ts`), debounced 800ms on every state change, plus flushed immediately on `visibilitychange`/`beforeunload`. Loading goes through `migrate()` (`src/game/persistence/schema.ts`), which softly upgrades older save shapes (missing fields get defaults) and returns `null` on unrecoverable data, in which case `loadOrCreate` falls back to a fresh `createInitialState`. **Any new field added to `PetState`/`GameState` needs a corresponding migration branch in `schema.ts`** or existing saves will silently drop it or reset.

### Engine (`src/game/engine/`)

Pure functions, no React, no state mutation — `gameReducer` and hooks are the only callers:
- `decay.ts` — stat degradation over elapsed time (`clampStat` keeps 0–100).
- `evolution.ts` — aging, life-stage transitions, `evolutionScore` accumulation (drives adult variant quality).
- `advance.ts` — composes decay + aging into one `advancePet` call.
- `neglect.ts` — detects prolonged neglect (used both by the reducer during `TICK` and by `useNeglectCheck` for UI warnings).
- `offline.ts` — computes how much *game* time to credit for real time spent away, respecting `timeScale` and the offline cap.
- `mood.ts` — derives a display `Emotion` from current stats/state.
- `events.ts` — spawns special events (birthday, gift) opportunistically during `TICK`.

### Minigames

Each minigame under `src/minigames/<Name>/` is a self-contained component implementing `MinigameProps` (`onComplete`, `onCancel`, optional `onPetReact`) from `src/minigames/types.ts`. `src/minigames/registry.ts` is the single source of truth listing every `MinigameDefinition` (id, name, icon, `Component`, `computeReward`) — adding a minigame means creating the folder and adding one entry here; `GamesPage`/`ActiveGame` (`src/components/minigames/GamesPage.tsx`) render whatever's registered generically. `computeReward` maps a minigame's raw `{score, maxScore}` into a `MinigameReward` (`happiness`/`love`/`currency` deltas) applied via the `MINIGAME_REWARD` action.

Minigame completion flow: game calls `onComplete(result)` → `GamesPage` computes the reward, dispatches `MINIGAME_REWARD`, triggers a pet reaction, then auto-returns to the games list after a short delay. Don't assume a manual "back" tap is the only way out of a minigame screen when writing tests or reasoning about UI state — victory auto-navigates away.

### Dev panel / debug mode

`IS_DEBUG` (`src/game/config.ts`) is `true` whenever the URL path contains `/debug`. `DevPanel` (`src/components/dev/DevPanel.tsx`) renders only then, exposing time-scale control, stat sliders, and `DEV_*` actions (add dirt, force sickness, skip life stage, grant currency, etc.) — useful for reaching a specific game state quickly (e.g. skipping past the `egg` stage, which hides most UI) instead of waiting out real degradation timers.

### Deployment (Azure DevOps, no Docker)

Two pipelines, both using the same pre-configured Azure DevOps service connection — Docker is dev-only, production deploys build on a hosted agent:
- `pipelines/infra-deploy.yml` — provisions the Static Web App via Bicep (`infra/main.bicep`).
- `pipelines/app-deploy.yml` — runs `npm run build` on the agent, deploys `dist/` to the Static Web App.

Variables to adapt at the top of each pipeline file: `azureServiceConnection`, `resourceGroup`, `staticWebAppName`, `location`.

### Deployment (GitHub Pages)

Repo `MasquenceG/BebePoulpette` (public). `.github/workflows/deploy-pages.yml` builds on every push to `master` with `BASE_PATH=/BebePoulpette/` and publishes to https://masquenceg.github.io/BebePoulpette/ (`index.html` copied to `404.html` so `/debug` loads directly).

**Base path rule**: `vite.config.ts` reads `base` from `BASE_PATH` (default `/`). Never hardcode a root-absolute URL to a `public/` file in code: prefix with `import.meta.env.BASE_URL` (see `eatingSound.ts`). Every `masquenceg.github.io` project shares one origin, so `localStorage` keys stay namespaced (`bebepoulpette:*`) and storage is never cleared globally.