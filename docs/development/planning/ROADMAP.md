# Roadmap: Schwiftyy

## Overview

Schwiftyy ships in 7 phases. Phase 1 builds the installable npm package scaffold. Phase 2 delivers the portal animation and entry command. Phase 3 bakes in the Schwiftyy character and identity system. Phases 4 and 5 implement the five core modes (build, optimize, teach, chat). Phase 6 completes the two-layer memory system. Phase 7 hardens the package for public npm release. Each phase delivers a testable, runnable capability — nothing is partially built.

## Phases

- [x] **Phase 1: Package Scaffold** - npm package structure, installer script, file layout: `npx schwiftyy-cc@latest install` works
- [x] **Phase 2: Portal & Entry Command** - `/schwiftyy` command registered, portal animation plays, mode menu displayed
- [x] **Phase 3: Character & Identity** - Schwiftyy personality locked in, identity rule file installed, tone calibration implemented
- [x] **Phase 4: Build & Optimize Modes** - `/schwiftyy:build` and `/schwiftyy:optimize` fully functional with teaching explanations
- [x] **Phase 5: Teach & Chat Modes** - `/schwiftyy:teach` and `/schwiftyy:chat` functional, skill-level-aware
- [x] **Phase 6: Memory System** - Two-layer memory (per-project + global), `/schwiftyy:memory` command, session continuity
- [x] **Phase 7: npm Release Polish** - Package hardened, frontmatter validated, thin-command pattern enforced, published to npm

## Phase Details

### Phase 1: Package Scaffold
**Goal**: The Schwiftyy npm package exists, installs correctly on all platforms, and leaves `~/.claude/` in the right state
**Depends on**: Nothing (first phase)
**Requirements**: DIST-01, DIST-02, DIST-03, DIST-04, PKG-01, PKG-02, PKG-03, PKG-04, PKG-05
**Success Criteria** (what must be TRUE):
  1. Running `npx schwiftyy-cc@latest install` on Windows, macOS, and Linux completes in under 60 seconds with no errors
  2. After install, `~/.claude/commands/schwiftyy/`, `~/.claude/agents/`, `~/.claude/rules/`, and `~/.claude/schwiftyy/` directories exist with correct files
  3. `~/.claude/schwiftyy/VERSION` file exists with the installed version string
  4. Installer does not overwrite existing user rule files — merges safely
**Plans**: TBD

### Phase 2: Portal & Entry Command
**Goal**: Users can invoke `/schwiftyy` and experience the portal animation followed by the mode menu
**Depends on**: Phase 1
**Requirements**: CMD-01, ANIM-01, ANIM-02, ANIM-03, ANIM-04, ANIM-05
**Success Criteria** (what must be TRUE):
  1. `/schwiftyy` is discoverable in Claude Code's command palette immediately after install
  2. Portal animation plays in a real terminal: 16 frames, green ANSI colors, approximately 1.3 seconds, zero npm dependencies required
  3. In a non-TTY context (piped output, CI), static ASCII art prints instead of animation — no crash, no garbled output
  4. After animation, Schwiftyy displays a mode menu listing all available sub-commands
  5. Animation works in a 40-column split-pane terminal without wrapping or corruption
**Plans**: TBD
**UI hint**: yes

### Phase 3: Character & Identity
**Goal**: Schwiftyy's personality is consistent, persistent, and adjustable — users feel like they're talking to a character, not a generic AI
**Depends on**: Phase 2
**Requirements**: CHAR-01, CHAR-02, CHAR-03, CHAR-04, CHAR-05
**Success Criteria** (what must be TRUE):
  1. Schwiftyy's voice is recognizably Rick-style (direct, blunt, explains the "why") in every response — never generic AI assistant tone
  2. After every code generation action, Schwiftyy provides a plain-English explanation of what was built and why — unprompted
  3. Schwiftyy acknowledges milestone moments (first file created, first error fixed) with a character-appropriate reaction
  4. `~/.claude/rules/schwiftyy-identity.md` is installed and the personality persists across Claude Code sessions without re-invoking `/schwiftyy`
  5. User can switch between Chill mode and Pro mode within a session
**Plans:** 3 plans
Plans:
- [x] 03-01-PLAN.md — Audit and finalize `rules/schwiftyy-identity.md` (CHAR-01, CHAR-04) + append Tone Mode hand-off
- [x] 03-02-PLAN.md — Add CHAR-02 post-code explanation + CHAR-03 milestone blocks to build, optimize, teach
- [x] 03-03-PLAN.md — Add CHAR-05 Chill/Pro toggle to all six command files + human end-to-end verification

### Phase 4: Build & Optimize Modes
**Goal**: Users can describe what they want to build and receive working code with explanations, and can point Schwiftyy at an existing project to get prioritized fixes
**Depends on**: Phase 3
**Requirements**: CMD-02, CMD-03, BUILD-01, BUILD-02, BUILD-03, BUILD-04, OPT-01, OPT-02, OPT-03, OPT-04
**Success Criteria** (what must be TRUE):
  1. User types `/schwiftyy:build` with a plain-English goal and receives an architecture plan before any code is written
  2. Generated code matches the project's detected stack (FastAPI + Jinja2 for Python, plain HTML/CSS for static)
  3. Every code block is followed by a Schwiftyy explanation in plain English — no silent code drops
  4. Build session ends with a "what was built" summary and a specific next action suggestion
  5. `/schwiftyy:optimize` scans project files and returns issues ordered by impact, each with a fix and a reason
**Plans:** 3 plans
Plans:
- [x] 04-01-PLAN.md — Add stack detection (BUILD-02) + session-end summary (BUILD-04) to build.md
- [x] 04-02-PLAN.md — Add pre-change announcement (OPT-04) to optimize.md
- [x] 04-03-PLAN.md — Update planning docs + verify all 11 requirements satisfied

### Phase 5: Teach & Chat Modes
**Goal**: Users can learn at their own pace through guided building, and have freeform conversations with Schwiftyy that stay project-aware
**Depends on**: Phase 3
**Requirements**: CMD-04, CMD-05, TEACH-01, TEACH-02, TEACH-03, TEACH-04, CHAT-01, CHAT-02
**Success Criteria** (what must be TRUE):
  1. `/schwiftyy:teach` explains every concept before implementing it — no code appears before the explanation
  2. Explanations use zero assumed knowledge: analogies, plain English, no jargon without translation
  3. Schwiftyy does not re-explain a concept already covered in a previous session (memory-aware teaching)
  4. `/schwiftyy:chat` responds in Schwiftyy's voice on any topic with project context loaded — feels like talking to someone who knows your project
**Plans:** 3 plans
Plans:
- [x] 05-01-PLAN.md — Add skill level detection (TEACH-02) + taught-concept tracking (TEACH-04) to teach.md
- [x] 05-02-PLAN.md — Add explicit two-layer memory loading (CHAT-02) to chat.md
- [x] 05-03-PLAN.md — Update planning docs + verify all 8 requirements satisfied

### Phase 6: Memory System
**Goal**: Schwiftyy remembers every project it touches and every user it works with — sessions resume exactly where they left off
**Depends on**: Phase 4, Phase 5
**Requirements**: MEM-01, MEM-02, MEM-03, MEM-04, MEM-05, MEM-06, MEM-07, MEM-08, MEM-09, MEM-10, CMD-06
**Success Criteria** (what must be TRUE):
  1. On first `/schwiftyy` invocation in a project, `.schwiftyy/memory.md` is created with YAML frontmatter and correct section structure
  2. On return sessions, Schwiftyy explicitly says what it remembers ("Last time we were building X, and your next action was Y") — memory is visible to the user
  3. Memory is written after each milestone action, not only at session end — an abrupt session end does not lose more than one action of context
  4. Per-project memory file never exceeds 80 lines; rotation to `memory-archive.md` happens automatically
  5. `/schwiftyy:memory` lets user read both memory layers and edit or clear entries
  6. Global memory at `~/.claude/schwiftyy/memory/global.md` accumulates user profile and cross-project patterns across sessions
**Plans:** 3 plans
Plans:
- [x] 06-01-PLAN.md — Memory file structure + installer + first-run onboarding (MEM-01, MEM-02, MEM-07, MEM-10)
- [x] 06-02-PLAN.md — Write triggers + rotation in all mode commands (MEM-03, MEM-04, MEM-05, MEM-06)
- [x] 06-03-PLAN.md — /schwiftyy:memory command rewrite + ROADMAP update (MEM-08, MEM-09, CMD-06)

### Phase 7: npm Release Polish
**Goal**: The package is ready for public npm publish — all command files validated, thin-command pattern enforced, installer hardened
**Depends on**: Phase 6
**Requirements**: PKG-06, PKG-07
**Success Criteria** (what must be TRUE):
  1. Every command `.md` file has correct frontmatter: `name`, `description`, `allowed-tools`, `argument-hint`
  2. All heavy workflow logic lives in `~/.claude/schwiftyy/workflows/*.md` files — command files are thin stubs that reference workflows
  3. A clean install on a machine that has never had Schwiftyy produces a working `/schwiftyy` invocation with no manual steps
  4. Package is published to npm as `schwiftyy-cc` and `npx schwiftyy-cc@latest install` resolves from the registry
**Plans:** 2 plans
Plans:
- [x] 07-01-PLAN.md — Frontmatter audit + thin-command pattern: extract 6 workflows, rewrite 6 command stubs (PKG-06, PKG-07) — Ultron
- [ ] 07-02-PLAN.md — install.js hardening + .npmignore + npm publish workflow (PKG-01 through PKG-05) — Jarvis

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Package Scaffold | done | Complete | 2026-04-17 (0.1.0) |
| 2. Portal & Entry Command | 3/3 | Complete | 2026-04-17 (0.1.0) |
| 3. Character & Identity | 3/3 | Complete | 2026-04-17 (0.1.0) |
| 4. Build & Optimize Modes | 3/3 | Complete | 2026-04-16 |
| 5. Teach & Chat Modes | 3/3 | Complete | 2026-04-16 |
| 6. Memory System | 3/3 | Complete | 2026-04-17 |
| 7. npm Release Polish | 2/2 | Complete | 2026-04-17 |

## v2 (post-launch)

v1 shipped as 0.1.0 and has been refined through 0.3.0. v2 work follows the README roadmap, one pull request per item:

| Item | Requirements | Status |
|------|--------------|--------|
| Tone mode persists across sessions | CHAR-05 follow-up | PR #5 |
| Bundled specialist agents | AGENT-01 to AGENT-05, PKG-03 | PR #6 |
| Next.js in build mode | BUILD-05 | PR #7 |
| Full guides for more stacks (React + Vite, Astro) | BUILD-06, BUILD-07 | PR #11 |
| Pro: memory sync across machines (free, git-based) | SYNC-01 to SYNC-04 | PR #8 |
| Pro: extra modes (debug, roast, ship, deploy) | DEBUG/ROAST/SHIP/DEPLOY | PR #10 |
| Teams: shared team file (free, git-based) | TEAM-01 to TEAM-05 | PR #9 |
| Council of Schwift Lords (5 debating agents) | COUNCIL-01 to COUNCIL-08 | In progress |
