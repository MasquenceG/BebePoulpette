# Claude Code execution Plan: Build a Tamagotchi Mini-Game Suite Emulator

This document outlines a step-by-step implementation plan for an agent to build a text-based/terminal-based or simple structural arcade suite containing the top 10 ranked Tamagotchi mini-games.

## Project Vision & Architecture
Build a unified retro arcade runner in Python or clean structural terminal logic that replicates the mechanics, rhythms, and point systems of the 10 greatest Tamagotchi mini-games ever created, ranked from 10 to 1.

---

## Phase 1: Core Framework Setup
- [ ] **Task 1.1:** Initialize project repository and environment configuration.
- [ ] **Task 1.2:** Build a unified global state manager (`GotchiState`) to keep track of:
  - `GotchiPoints` (Currency earned from mini-games)
  - `HappinessMeter` (0 to 100%)
  - Selected Tamagotchi character model.
- [ ] **Task 1.3:** Create a standard main selection menu loop allowing the user to navigate and select games ranked 10 to 1.

---

## Phase 2: Implementation of Games 10 down to 6

### [ ] Game 10: Flag (Vintage Gen 1 / Connection V1)
- **Mechanics:** High-stakes Simon Says / reaction test.
- **Agent Action:** Create an event loop that flashes a "Black" or "White" indicator. The player must press matching left/right inputs within a shrinking timeout window. Maxes out happiness rapidly on success.

### [ ] Game 9: Fast Food (Tamagotchi Uni)
- **Mechanics:** Three-button pattern matching / order assembly line.
- **Agent Action:** Implement a conveyor belt buffer queue where burger/drink ingredients scroll leftwards. The player must input exact sequences to fulfill orders, scaling up point payout modifiers on streaks.

### [ ] Game 8: Dolphin Escape (Tamagotchi Some / Meets / On)
- **Mechanics:** 3-lane infinite runner / obstacle avoidance.
- **Agent Action:** Program a 3-lane grid (`[ ] [ ] [ ]`). Spawn random item drops (`+Points`) and obstacle hazards over time ticks. The player uses keys to dodge lanes.

### [ ] Game 7: Slot (Connection V2)
- **Mechanics:** Pseudo-random RNG reel matching.
- **Agent Action:** Standard slot machine configuration with 3 spinning arrays. Add a timing element or high-speed stop mechanic allowing blind mashing rewards for rapid farming.

### [ ] Game 6: Coffee Cup / Balloon (Tamagotchi Pix)
- **Mechanics:** Rhythm clicker / balance maintenance.
- **Agent Action:** Simulate a touch bar meter. The player taps rapidly to keep a shifting cursor balanced perfectly in a green target zone to inflate the balloon or spin the coffee cup without spilling.

---

## Phase 3: Implementation of Games 5 down to 1

### [ ] Game 5: Cloud Jump (Connection V4.5)
- **Mechanics:** Vertical scroll platformer (Doodle Jump style).
- **Agent Action:** Design a procedural grid of moving or stationary "clouds". The character bounces upwards automatically; the player inputs horizontal adjustments to ensure landing coordinates align with a cloud.

### [ ] Game 4: Dance / Move (Tamagotchi Smart / Connection)
- **Mechanics:** Visual audio-cue rhythmic alignment.
- **Agent Action:** Render scrolling arrows or symbols towards a static hit zone. The player must tap exactly when the symbol overlaps, triggering custom terminal chime sequences on perfect sync.

### [ ] Game 3: Heading (Connection V1 / V3)
- **Mechanics:** Dynamic physics horizontal interceptor.
- **Agent Action:** Model a falling ball coordinate (`x, y`) bouncing off bounding walls. The player moves a paddle/head indicator horizontally along the baseline (`y=0`) to redirect the ball upwards.

### [ ] Game 2: Punching Meteorite (Tamagotchi Connection Re-release)
- **Mechanics:** Frame-perfect reactive reflex strike.
- **Agent Action:** Create a vertical countdown progress bar representing a descending meteorite. At exactly frame 0, require a single key hit. Provide massive multiplier rewards for frame-perfect hits, minimal for misses.

### [ ] Game 1: GET 🎵 (Connection V3)
- **Mechanics:** Triple-lane catch catch rhythm masterclass.
- **Agent Action:** Setup 3 vertical falling note streams (`A`, `S`, `D`). The player moves a bucket or presses specific lane keys to catch descending musical note objects (`🎵`). Perfect performance compiles a completed catch track tune and awards maximum Gotchi Points.

---

## Phase 4: Integration, Testing & Balancing
- [ ] **Task 4.1:** Verify Gotchi Point economy curves—ensure Game 9 and Game 2 provide optimal point-grinding efficiency.
- [ ] **Task 4.2:** Conduct game loop regression tests to verify happiness state changes apply perfectly across all 10 modules.
- [ ] **Task 4.3:** Polish terminal UI/ASCII animations for clean, retro-accurate visuals.
