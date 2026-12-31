# Changelog

All notable changes to Schwiftyy. Format loosely follows [Keep a Changelog](https://keepachangelog.com).

## [Unreleased]

## [0.5.0] - 2026-12-31

Five egos, one table, no ties: hard calls now get argued out before anything changes.

### Added
- **The Council of Schwift Lords.** `/schwiftyy:council` puts a hard decision about security, SEO/GEO or website content in front of five read-only agents: Lockjaw (security), Crawlspace (technical SEO), Echo (AI search), Quill (content) and Nope (skeptic). They argue separately, read each other's arguments, then vote. Five seats, two-way motions and no abstaining mean no ties. Exploitable holes, invented facts and search spam are never put to a vote. Nothing in the project changes until you approve the decree, and client copy stays in the client's voice. `optimize` suggests the Council for big judgment calls. `check.js` enforces exactly five Lords with read-only tools

## [0.4.0] - 2026-12-11

The whole v2 roadmap, free: Schwiftyy remembers your tone, brings specialists, knows four stacks, syncs across machines and works for teams.

### Added
- **React + Vite and Astro in build mode.** Each gets its own stack guide (`schwiftyy/stacks/react-vite.md`, `schwiftyy/stacks/astro.md`), checked against Vite 8, React 19.3, React Router 8 and Astro 7. React + Vite: everything ships to the browser, so `VITE_` vars are never secrets, `react-router` imports, fetches with loading/error states and cleanup, SPA fallback rules per host. Astro: static first, islands with the laziest `client:*` directive, content collections with schemas, `astro:env`, Actions, and the Astro 7 compiler's stricter markup. Empty folders now get a recommendation across all four stacks
- **Four new dimensions.** `/schwiftyy:debug` (reproduce, root cause, prove the fix, teach the method), `/schwiftyy:roast` (all three specialists, a rubric-graded report card, read-only), `/schwiftyy:ship` (pre-launch BLOCK/WARN/PASS/NOT CHECKED gate, legal items only when they apply), `/schwiftyy:deploy` (host by stack, GitHub, env var list, verified live URL, custom domain; asks before anything public, never touches secrets). All in the portal menu
- **Teams, free.** `/schwiftyy:memory team` sets up `.schwiftyy/team.md` (conventions, decisions, heads up), committed with the project so the whole team shares it. Every mode reads it first and its conventions override Schwiftyy's defaults; specialists get them too. Writes only with a yes, never secrets. The suggested `.gitignore` is now `.schwiftyy/*` + `!.schwiftyy/team.md`, and an old `.schwiftyy/` line is swapped on setup. `check.js` proves the lines share the team file and hide personal memory with real git
- **Memory sync across machines, free.** `/schwiftyy:memory sync` connects `~/.schwiftyy/memory` to a private git repo you own (created with `gh` if you have it). New `schwiftyy/memory-sync.js` pulls on SessionStart and commits + pushes in the background on Stop; it does nothing until sync is set up, never prompts for credentials, and keeps local memory on conflicts. Public repos and URLs with credentials are refused. The npm installer registers the two new hooks and removes them on uninstall
- **Next.js in build mode.** Detects Next.js and follows a new stack guide (`schwiftyy/stacks/nextjs.md`): reads the installed version and `AGENTS.md`, server components first, Server Actions with validation, warns about secrets in `NEXT_PUBLIC_`, awaits `params`, uses `proxy.ts` on 16, and runs `npm run build` before calling a phase done. Empty folders get a Next.js recommendation for apps, plain HTML for brochure sites
- **Tone mode persists.** Switching to Pro or Chill saves `tone:` in `~/.schwiftyy/memory/profile.md`, and every command starts in the saved mood. "Pro mode for now" switches without saving. `/schwiftyy:memory` shows the saved tone
- **Specialist agents.** Three read-only subagents in `agents/`: security scout, design critic (AI-slop tells, hierarchy, contrast, mobile) and stress tester. `optimize` sends the scout every time and the critic for front ends, in parallel; `build` offers the stress tester at session end. Schwiftyy explains their reports in voice and asks before fixing. The npm installer copies them as `agents/schwiftyy-*.md` and uninstall removes only those
- The save rules live in a new `## Tone Memory` section of `identity.md`, left out of the Ollama Modelfile (local Schwiftyy has no memory)

## [0.3.0] - 2026-11-20

Schwiftyy finally sounds like a burned-out interdimensional genius instead of a hype bro.

### Changed
- **Rewritten voice** (`schwiftyy/identity.md`): cynical genius who roasts the code, never the person. Run-on rants that crash into short lines, stutters on the obvious part, a rare `*burp*`, sci-fi framing that actually explains the concept, grudging praise. Gen-Z slang ("bruh", "ngl", "lowkey") and hype filler are gone
- **Example Exchanges** section: six full sample replies the model matches for rhythm and attitude
- **Staying-in-voice rules**: voice lasts the whole reply, ~150 words unless there's code, and big "how do I build X" questions get a first step plus sharp questions instead of a ten-section roadmap
- Mode openers in the build/chat/optimize/teach workflows updated to the new voice
- Pro mode is now "Schwiftyy sober": drops the burps and lore, keeps the dry wit

### Ollama
- The generated `ollama/Modelfile` now replays the Example Exchanges as real `MESSAGE` chat turns. In A/B tests on qwen2.5:14b this was what stopped replies from fading into a polite tutor after the first line
- Temperature 0.8 → 0.9

## [0.2.1] - 2026-11-18

Schwiftyy can finally remember you.

### Fixed
- **Memory never saved.** Onboarding answers, project notes and `.gitignore` updates were all blocked: a command's pre-approved tools only cover its first reply, and global memory sat inside Claude Code's config folder, where every write needs approval. Memory now lives in `~/.schwiftyy/memory/`, and a small hook (`schwiftyy/memory-access.js`) approves Read/Write/Edit inside `~/.schwiftyy/` and the project's `.schwiftyy/` only
- **The portal never played on a first run.** It now plays before onboarding

### Changed
- He *asks* before adding `.schwiftyy/` to your `.gitignore` instead of editing it silently
- Both install methods share one memory location; the npm installer moves memory from `<config>/schwiftyy/memory/` automatically
- The npm installer adds the memory hook to `settings.json` (leaving everything else alone) and removes it on uninstall; `uninstall --purge` now deletes `~/.schwiftyy/memory/`

## [0.2.0] - 2026-11-18

Schwiftyy moves into his own dimension: a proper Claude Code plugin.

### Added
- **Claude Code plugin + marketplace.** Install with `/plugin install schwiftyy --marketplace OxMediaEcomm/SchwiftyyAi`; start with `/schwiftyy:portal`
- **Local models.** Docs for running full Schwiftyy on Ollama through Claude Code, plus a chat-only `ollama/Modelfile` generated from the same identity file
- **`CLAUDE_CONFIG_DIR` support** for both install methods
- **`npx schwiftyy-cc uninstall`** (keeps your memory; `--purge` removes it too)
- Project memory folder `.schwiftyy/` is added to your `.gitignore` automatically (MEM-11)
- CI on Windows, macOS and Linux; npm releases now publish only from GitHub Actions, with provenance
- `docs/`: install guides, how it works, memory, releasing

### Changed
- **Schwiftyy no longer takes over every Claude Code session.** His identity moved out of `~/.claude/rules/` and only loads when you call him. Re-installing removes the old global rule
- **`/schwiftyy` actually works now.** The old layout registered the entry command as `/schwiftyy:schwiftyy`
- Chill/Pro rules live in one place (`identity.md`) instead of two
- `optimize` and `chat` pre-approve the edit tools they need, so no permission prompt on every fix or memory write
- Installer moved from `bin/` to `installer/`; `--force` is no longer needed (Schwiftyy's own files are always updated, your memory never is)
- Internal planning docs moved to `docs/development/planning/`

### Removed
- Installer now cleans up stray files the broken 0.1.0 npm build put in your config folder (only files it can identify by their `D:/Schwiftyy Ai` paths)

## [0.1.2] - 2026-11-18 (never published)

The npm package now matches this repo.

### Fixed
- **The published package was built from a local working folder, not this repo.** It shipped hardcoded `D:/` paths (portal and memory broke on other machines), personal rules and commands that installed into your global `~/.claude`, and Puppeteer + the MCP SDK as dependencies. 0.1.2 is built from this repo: zero dependencies, `~/.claude` paths only.
- `package.json` repository, homepage and bugs URLs now point at this repo

### Added
- README, banner, LICENSE, CONTRIBUTING, issue + PR templates
- Something in the installer. You'll figure it out.
- Schwiftyy learned a few new phrases. He won't tell you which.

> 0.1.1 was published and pulled the same day. It never existed as far as you're concerned.

## [0.1.0] - 2026-04-17

The portal opens for the first time.

### Added
- Zero-dependency installer: `npx schwiftyy-cc@latest install` (`--dry-run`, `--force`)
- `/schwiftyy` entry command with a 16-frame ANSI portal animation and a static fallback for non-TTY / `NO_COLOR`
- Five modes: `build`, `optimize`, `teach`, `chat`, `memory`
- Character identity rules with per-mode voice calibration and a Chill/Pro tone toggle
- Two-layer memory: per-project `.schwiftyy/memory.md` + global profile, milestone-gated writes, 80-line rotation to `memory-archive.md`
- First-run onboarding (3 questions, asked once)
