# Requirements: Schwiftyy

## Overview

Schwiftyy is a Claude Code skill distributed via `npx schwiftyy-cc@latest install`. It installs a Rick & Morty-style sentient weed leaf AI companion (Cannaboidian, Dimension C-420) into `~/.claude/` that teaches beginner vibe coders while building alongside them — with persistent two-layer memory that makes it smarter every session.

---

## Table Stakes (Must-Have for v1)

These are baseline requirements without which Schwiftyy cannot ship.

| ID | Requirement | Category |
|----|-------------|----------|
| DIST-01 | `npx schwiftyy-cc@latest install` installs all files to `~/.claude/` within 60 seconds | Distribution |
| DIST-02 | Installer handles Windows, macOS, and Linux path resolution correctly | Distribution |
| DIST-03 | Installer writes a `VERSION` file to `~/.claude/schwiftyy/VERSION` for upgrade tracking | Distribution |
| DIST-04 | `/schwiftyy` slash command is discoverable in Claude Code immediately after install | Distribution |
| CMD-01 | `/schwiftyy` entry command triggers portal animation then displays mode menu | Commands |
| CMD-02 | `/schwiftyy:build` sub-command is registered and invocable | Commands |
| CMD-03 | `/schwiftyy:optimize` sub-command is registered and invocable | Commands |
| CMD-04 | `/schwiftyy:teach` sub-command is registered and invocable | Commands |
| CMD-05 | `/schwiftyy:chat` sub-command is registered and invocable | Commands |
| CMD-06 | `/schwiftyy:memory` sub-command is registered and invocable | Commands |

---

## Core Features (The Differentiators)

These are what make Schwiftyy worth installing. Every v1 requirement maps to a phase.

### Portal Animation

| ID | Requirement |
|----|-------------|
| ANIM-01 | Portal animation runs in 16 frames at 80ms (approx 1.3 seconds) using raw ANSI escapes — zero npm dependencies |
| ANIM-02 | Animation guards with `process.stdout.isTTY` — prints static ASCII art fallback in non-TTY contexts |
| ANIM-03 | Animation respects `NO_COLOR` env var and degrades gracefully |
| ANIM-04 | Animation is designed for 40-column minimum width (split-pane terminal friendly) |
| ANIM-05 | On any animation error, cursor is restored (`SHOW_CURSOR`) and static art is printed — skill never crashes |

### Schwiftyy Identity & Personality

| ID | Requirement |
|----|-------------|
| CHAR-01 | Schwiftyy speaks in Rick-style voice: direct, blunt, occasionally chaotic, never lectures |
| CHAR-02 | Schwiftyy explains what it built and WHY after every significant code action |
| CHAR-03 | Schwiftyy acknowledges milestones (first file, first deploy, first bug fixed) |
| CHAR-04 | Identity rule file installed to `~/.claude/rules/schwiftyy-identity.md` so personality persists across all sessions |
| CHAR-05 | Tone calibration: "Chill mode" (full character) vs "Pro mode" (professional, minimal personality) — user can toggle |

### /schwiftyy:build Mode

| ID | Requirement |
|----|-------------|
| BUILD-01 | User describes a goal in plain English; Schwiftyy produces an architecture plan before writing any code |
| BUILD-02 | Schwiftyy builds using the project's detected stack (FastAPI + Jinja2 for Python projects, plain HTML/CSS for static sites) |
| BUILD-03 | After each code block is written, Schwiftyy gives a plain-English "here's what that does and why" explanation |
| BUILD-04 | Build session ends with a summary of what was created and the suggested next action |

### /schwiftyy:optimize Mode

| ID | Requirement |
|----|-------------|
| OPT-01 | Schwiftyy scans the current project's files and identifies top issues (security, performance, code quality) |
| OPT-02 | Each issue gets a fix AND an explanation of why it was a problem |
| OPT-03 | Schwiftyy prioritizes fixes by impact — shows critical issues first |
| OPT-04 | Schwiftyy does not silently rewrite large sections; it explains what it will change before changing it |

### /schwiftyy:teach Mode

| ID | Requirement |
|----|-------------|
| TEACH-01 | Teach mode runs at a slower pace — explains concepts before implementing them |
| TEACH-02 | Schwiftyy detects user skill level from project memory and adjusts explanation depth accordingly |
| TEACH-03 | Teach mode uses analogies and plain English — zero assumed knowledge |
| TEACH-04 | Schwiftyy tracks what was already taught (via memory) and does not re-explain concepts already covered |

### /schwiftyy:chat Mode

| ID | Requirement |
|----|-------------|
| CHAT-01 | Freeform conversation with Schwiftyy in character — any topic, no forced agenda |
| CHAT-02 | Chat mode loads project and global memory context so answers are project-aware |

### Memory System

| ID | Requirement |
|----|-------------|
| MEM-01 | Per-project memory file created at `<project-root>/.schwiftyy/memory.md` on first session |
| MEM-02 | Per-project memory uses YAML frontmatter (project, last_session, phase, skill_level) + structured markdown sections |
| MEM-03 | Memory sections follow priority order: Next Action → Last Session → Open Threads → Decisions Made → What Was Taught |
| MEM-04 | Memory is written after each milestone/significant action — not only at session end |
| MEM-05 | Per-project memory is capped at 80 lines; older entries rotate to `memory-archive.md` |
| MEM-06 | Global memory file maintained at `~/.claude/schwiftyy/memory/global.md` storing user profile, patterns learned, cross-project insights |
| MEM-07 | Global memory is updated when a new cross-project pattern is confirmed — not speculatively |
| MEM-08 | On every `/schwiftyy` invocation, project memory is read first and `<next_action>` is surfaced to the user |
| MEM-09 | Memory file surfaced to user explicitly: Schwiftyy says "I remember you were building X" — memory is visible, not hidden |
| MEM-10 | `/schwiftyy:memory` command lets user view and edit both memory layers |
| MEM-11 | First project session adds `.schwiftyy/` to the project `.gitignore` when the project is a git repo |

### npm Package / Installer

| ID | Requirement |
|----|-------------|
| PKG-01 | Package published to npm as `schwiftyy-cc` with `bin: { "schwiftyy-cc": "bin/install.js" }` |
| PKG-02 | Installer copies `commands/schwiftyy/` → `~/.claude/commands/schwiftyy/` |
| PKG-03 | Installer copies `agents/` → `~/.claude/agents/` |
| PKG-04 | Installer copies `rules/` → `~/.claude/rules/` (merge, never overwrite existing user rules) |
| PKG-05 | Installer copies `schwiftyy/` bundle → `~/.claude/schwiftyy/` |
| PKG-06 | Each command file uses correct frontmatter: `name`, `description`, `allowed-tools`, `argument-hint` |
| PKG-07 | Command files use thin-command pattern — heavy logic lives in `~/.claude/schwiftyy/workflows/*.md` |

### Stacks (v2)

| ID | Requirement |
|----|-------------|
| BUILD-05 | Build mode detects Next.js (`next` in package.json or `next.config.*`) and follows `schwiftyy/stacks/nextjs.md`: version-aware (15/16), server-first, Server Actions with validation, `NEXT_PUBLIC_` secret warnings, `npm run build` before a phase is done. Recommends Next.js for empty-folder apps |
| BUILD-06 | Build mode detects React + Vite (`react` and `vite` in package.json) and follows `schwiftyy/stacks/react-vite.md`: browser-only mental model, `VITE_` vars are public (secrets need a backend), `react-router` routing, fetch with loading/error states and cleanup, SPA fallback on deploy, `npm run build` before a phase is done |
| BUILD-07 | Build mode detects Astro (`astro` in package.json or `astro.config.*`) and follows `schwiftyy/stacks/astro.md`: static first, islands with the laziest `client:*` directive, content collections with schemas, `PUBLIC_` vars and `astro:env`, Actions with validation (on-demand + adapter), Astro 7 compiler strictness, `npm run build` before a phase is done |

### Memory Sync (v2, "Pro")

| ID | Requirement |
|----|-------------|
| SYNC-01 | `/schwiftyy:memory sync` connects global memory to a user-owned git repo; no Schwiftyy server |
| SYNC-02 | Setup refuses public repos and credential-bearing URLs; creates a private repo via `gh` when available |
| SYNC-03 | Hooks pull on SessionStart and commit + background-push on Stop; no-op when not set up, never prompt, time out, silent except on conflict |
| SYNC-04 | Conflicts never lose data: local memory is kept, and the sync command merges both sides with the user's confirmation |

### Teams (v2)

| ID | Requirement |
|----|-------------|
| TEAM-01 | A shared `.schwiftyy/team.md` (Conventions, Decisions, Heads Up) committed with the project; personal memory stays private |
| TEAM-02 | Every command reads the team file first; conventions override defaults, decisions aren't re-litigated, bad conventions are flagged once |
| TEAM-03 | `/schwiftyy:memory team` creates or shows the team file, optionally seeding conventions from the project |
| TEAM-04 | `.gitignore` uses `.schwiftyy/*` + `!.schwiftyy/team.md`; a folder-level `.schwiftyy/` line is replaced with confirmation |
| TEAM-05 | Team file writes need a yes, add rather than rewrite, attribute entries, and never contain secrets |

### New Dimensions (v2)

| ID | Requirement |
|----|-------------|
| DEBUG-01 | `/schwiftyy:debug` investigates instead of guessing and teaches the method |
| DEBUG-02 | Evidence, reproduce, read the trace, ranked hypotheses tested one at a time, one-sentence root cause, smallest fix, proven by re-running, temporary logging removed |
| ROAST-01 | `/schwiftyy:roast` runs all three specialists in parallel and changes no project files |
| ROAST-02 | A report card graded by a fixed rubric (A-F per category, overall capped by the worst), every grade below A names its cause |
| SHIP-01 | `/schwiftyy:ship` is a pre-launch gate that reports, doesn't fix unasked, and isn't legal advice |
| SHIP-02 | BLOCK / WARN / PASS / NOT CHECKED checklist; legal items scale with what the site does; nothing unverified is marked PASS |
| SHIP-03 | Verdict line first; "ship it" only with zero BLOCKs; knowingly accepted blockers are recorded as accepted, not passed |
| DEPLOY-01 | `/schwiftyy:deploy` gets a project live step by step; anything public or account-bound needs an explicit yes |
| DEPLOY-02 | Host recommended by stack, with a warning when the app writes to local files on a serverless host |
| DEPLOY-03 | Env vars are listed by name for the user to set; Schwiftyy never asks for or stores secrets; "live" means a verified 200 |

### Council of Schwift Lords

| ID | Requirement |
|----|-------------|
| COUNCIL-01 | `/schwiftyy:council` convenes exactly five read-only Lords (security, technical SEO, GEO, content, skeptic); Schwiftyy chairs without a vote and the user can overrule |
| COUNCIL-02 | Three dockets: security, search (SEO/GEO), content. All five Lords sit for each, working from one shared case file |
| COUNCIL-03 | Round one is independent and parallel; round two gives every Lord all five openings before voting |
| COUNCIL-04 | Ties are impossible: two-way motions, head-to-head for 3+ options, no abstaining, always five ballots (a missing one is retried, then marked as a proxy) |
| COUNCIL-05 | Exploitable holes, fabricated facts and search spam are never put to a vote |
| COUNCIL-06 | The decree shows every ballot, the ordered plan, dissent on 3-2 votes, how to measure it, and the unknowns; no invented quotes or ranking promises |
| COUNCIL-07 | No project changes before a yes; client copy uses the client's voice and only supplied facts, shown before/after |
| COUNCIL-08 | Optimize offers the Council once for high-impact judgment calls, never for ordinary fixes |

### Specialist Agents (v2)

| ID | Requirement |
|----|-------------|
| AGENT-01 | Three read-only specialist agents ship in `agents/`: security scout, design critic, stress tester. They report findings and never edit files |
| AGENT-02 | Schwiftyy dispatches specialists with the Agent tool, independent ones in parallel, and falls back to reviewing inline when they're unavailable |
| AGENT-03 | Specialist reports are never shown raw: Schwiftyy explains them in voice, worst first, and asks before fixing |
| AGENT-04 | Optimize mode always sends the security scout, plus the design critic when the project has a front end |
| AGENT-05 | Build mode offers the stress tester (and design critic for front ends) once at session end |

---

## Out of Scope for v1

Explicitly deferred. Not planned, not partially built.

| Item | Reason Deferred |
|------|-----------------|
| Cloud memory sync (Pro tier) | Requires backend infrastructure; post-launch monetization |
| Teams shared config | Multi-user infrastructure; post-launch B2B offering |
| Additional modes beyond the 5 defined | Scope control — nail the core five first |
| Multi-runtime support (OpenCode, Gemini CLI, Codex) | Extra installer complexity; Claude Code focus for v1 |
| Showcase / community gallery | Requires social infrastructure outside the skill itself |
| Auto-update mechanism | Users run `npx schwiftyy-cc@latest install` to update — manual is fine for v1 |
| Schwiftyy landing page / marketing site | Outside skill scope; separate project |
| Tone calibration persistence (saved preference) | CHAR-05 toggle is session-level for v1; persistence is v2 |

---

## Success Metrics

| Metric | Target |
|--------|--------|
| Install-to-first-invocation time | Under 2 minutes |
| First-session outcome | User produces a working output (even a static page) within first 10 minutes |
| Memory continuity | Schwiftyy resumes with correct context in 100% of return sessions (memory file exists and is read) |
| Teaching coverage | Every code block in build/teach modes gets a plain-English explanation |
| Animation reliability | Portal animation plays or degrades gracefully in 100% of invocations (never crashes the skill) |
| Zero-dep animation | Animation script has no npm install requirement |

---

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| DIST-01 | Phase 1 | Pending |
| DIST-02 | Phase 1 | Pending |
| DIST-03 | Phase 1 | Pending |
| DIST-04 | Phase 1 | Pending |
| ANIM-01 | Phase 2 | Pending |
| ANIM-02 | Phase 2 | Pending |
| ANIM-03 | Phase 2 | Pending |
| ANIM-04 | Phase 2 | Pending |
| ANIM-05 | Phase 2 | Pending |
| CMD-01 | Phase 2 | Pending |
| CHAR-01 | Phase 3 | Pending |
| CHAR-02 | Phase 3 | Pending |
| CHAR-03 | Phase 3 | Pending |
| CHAR-04 | Phase 3 | Pending |
| CHAR-05 | Phase 3 | Complete |
| CMD-02 | Phase 4 | Complete |
| CMD-03 | Phase 4 | Complete |
| BUILD-01 | Phase 4 | Complete |
| BUILD-02 | Phase 4 | Complete |
| BUILD-03 | Phase 4 | Complete |
| BUILD-04 | Phase 4 | Complete |
| OPT-01 | Phase 4 | Complete |
| OPT-02 | Phase 4 | Complete |
| OPT-03 | Phase 4 | Complete |
| OPT-04 | Phase 4 | Complete |
| CMD-04 | Phase 5 | Complete |
| CMD-05 | Phase 5 | Complete |
| TEACH-01 | Phase 5 | Complete |
| TEACH-02 | Phase 5 | Complete |
| TEACH-03 | Phase 5 | Complete |
| TEACH-04 | Phase 5 | Complete |
| CHAT-01 | Phase 5 | Complete |
| CHAT-02 | Phase 5 | Complete |
| MEM-01 | Phase 6 | Pending |
| MEM-02 | Phase 6 | Pending |
| MEM-03 | Phase 6 | Pending |
| MEM-04 | Phase 6 | Pending |
| MEM-05 | Phase 6 | Pending |
| MEM-06 | Phase 6 | Pending |
| MEM-07 | Phase 6 | Pending |
| MEM-08 | Phase 6 | Pending |
| MEM-09 | Phase 6 | Pending |
| MEM-10 | Phase 6 | Pending |
| CMD-06 | Phase 6 | Pending |
| PKG-01 | Phase 7 | Pending |
| PKG-02 | Phase 7 | Pending |
| PKG-03 | Phase 7 | Pending |
| PKG-04 | Phase 7 | Pending |
| PKG-05 | Phase 7 | Pending |
| PKG-06 | Phase 7 | Pending |
| PKG-07 | Phase 7 | Pending |
