# How the AI actually works

[← back to README](../README.md)

There's no fine-tuned model hiding in here, and no server. **Schwiftyy is Claude** (or whatever model your Claude Code is running), shaped by a set of carefully written Markdown instructions. That's the whole trick.

```mermaid
flowchart LR
    U([You type<br>/schwiftyy:build]) --> C

    subgraph CMD ["① Command · commands/build.md"]
        C["frontmatter: allowed-tools, argument-hint<br><br>paths header: SCHWIFTYY_HOME, SCHWIFTYY_MEMORY<br><br>'follow build-workflow.md'"]
    end

    C --> I
    C --> W

    subgraph HOME ["schwiftyy/"]
        I["② identity.md<br>voice · banned phrases ·<br>per-mode energy · chill ⇄ pro"]
        W["③ workflows/build-workflow.md<br>stack detection · planning ·<br>explain-every-block · milestones"]
        MW["workflows/memory-write.md<br>when & what to remember"]
    end

    W --> MW
    I --> CL
    W --> CL
    MW --> M[("④ Memory<br>.schwiftyy/memory.md<br>+ global profile")]
    M --> CL

    CL{{Claude}} --> R([Schwiftyy talks,<br>plans, builds, teaches])
```

## ① Commands: thin on purpose

Each file in [`commands/`](../commands) is a short stub with three parts:

1. **Frontmatter**: which tools that mode may use without asking (`allowed-tools`) and the hint shown in autocomplete.
2. **The paths header**: tells Claude where Schwiftyy's files and memory live on *this* machine:

   ```markdown
   - `$SCHWIFTYY_HOME` = `${CLAUDE_PLUGIN_ROOT}/schwiftyy`
   - `$SCHWIFTYY_MEMORY` = `~/.schwiftyy/memory`
   ```

   As a plugin, Claude Code fills in `${CLAUDE_PLUGIN_ROOT}` itself. Through npm, [the installer](../installer/install.js) fills it in when it copies the files. Memory always lives in your home folder, never inside Claude Code's config folder (see ④). Either way, the same source files work on every machine, with no hardcoded paths. [`scripts/check.js`](../scripts/check.js) fails CI if one ever sneaks in.
3. **A pointer**: "follow `$SCHWIFTYY_HOME/workflows/build-workflow.md`".

| Command | Tools | Why |
|---|---|---|
| `portal` | Bash, Read, Write, Edit, Glob, Grep | Plays the portal, sets up memory |
| `build`, `teach` | Bash, Read, Write, Edit, Glob, Grep | They write code with you |
| `optimize` | Bash, Read, Write, Edit, Glob, Grep | Applies fixes (announces each first) |
| `council` | Bash, Read, Write, Edit, Glob, Grep, Agent, WebFetch, WebSearch | Gathers evidence (live pages too), sends the Lords, carries out what you approve |
| `chat` | Read, Write, Edit, Glob, Grep | Writes only to its own memory file |
| `memory` | Bash, Read, Write, Edit | Reads and edits memory, with your confirmation |

## ② Identity: why he never sounds like a chatbot

[`schwiftyy/identity.md`](../schwiftyy/identity.md) is the character: short punchy sentences, lead with what matters, one roast per bad pattern and then the fix. It also bans a list of phrases outright:

```text
❌ "I'd be happy to help"    ❌ "Great question!"    ❌ "Certainly!"    ❌ "As an AI..."
```

Bad code always gets the same four steps: **name it (1 sentence) → why it matters (1 sentence) → show the fix → move on.**

Every command tells Claude to read it first. It only loads when you call Schwiftyy, so your other Claude Code sessions stay normal. (Before 0.2.0 it was installed as a global rule that took over *every* session. The installer removes that now.)

The same file generates the [Ollama Modelfile](../ollama/Modelfile), so local Schwiftyy has the exact same personality.

## ③ Workflows: the actual brains

[`schwiftyy/workflows/`](../schwiftyy/workflows) holds one playbook per mode. They aren't vibes; they're rules with IDs you can trace back to [the requirements](development/planning/REQUIREMENTS.md):

| Rule | What it enforces |
|---|---|
| **BUILD-02** | Detect the stack before planning: Next.js → its own stack guide, Python → FastAPI + Jinja2, `index.html` → plain HTML/CSS, otherwise ask once |
| **BUILD-03 / OPT-02** | After every code block or fix, exactly 2–3 sentences: *what it does → why this approach → what you need to know* |
| **OPT-01/03** | Scan in impact order: security → performance → code quality |
| **OPT-04** | Announce `file + section + change` before any edit; list changes first for anything over 15 lines |
| **TEACH-01/03** | Plain English → analogy → "make sense?" → *then* code → line-by-line |
| **TEACH-04** | Check `What Was Taught` first; never re-teach a concept |
| **CHAR-03** | Milestone reactions (first file, first bug killed, first thing you wrote yourself), each once per session |
| **MEM-11** | Offer to add `.schwiftyy/` to your `.gitignore` so his notes on you don't get committed |

## ④ Memory, and the one hook

Memory is plain Markdown: see [memory.md](memory.md).

A command's `allowed-tools` only covers the reply where you typed the command. Memory gets written later (after onboarding answers, at milestones, at session end), so without help every memory write would stop and ask permission.

[`schwiftyy/memory-access.js`](../schwiftyy/memory-access.js) is a `PreToolUse` hook that approves **Read / Write / Edit inside exactly two folders**: `~/.schwiftyy/` and the current project's `.schwiftyy/`. Anything else, including `.gitignore`, your code and `../` tricks, gets no decision from the hook and goes through Claude Code's normal permission flow. The plugin registers it in [`hooks/hooks.json`](../hooks/hooks.json). The npm installer adds the same entry to your `settings.json` and removes it on uninstall.

Optional sync adds two more hooks, both running [`schwiftyy/memory-sync.js`](../schwiftyy/memory-sync.js): `SessionStart` pulls, `Stop` commits and pushes in the background. They do nothing unless `~/.schwiftyy/memory` is a git repo (set up by `/schwiftyy:memory sync`), never prompt for credentials, time out, and stay silent unless a pull hits a conflict.

Memory lives in your home folder rather than Claude Code's config folder on purpose: Claude Code treats the config folder as sensitive and asks before every write there, and no hook can approve past that.

## ⑤ The portal

[`schwiftyy/portal.js`](../schwiftyy/portal.js) is a **zero-dependency** terminal animation: 16 hand-drawn ASCII frames at 80 ms (~1.3 s), raw ANSI escape codes, sized to fit a 40-column split pane.

- Detects non-TTY output (CI, pipes, Claude Code's Bash tool) and prints static art instead
- Respects [`NO_COLOR`](https://no-color.org) and `TERM=dumb`
- If anything throws, restores your cursor and falls back to the static art; it never crashes your session

```text
frames 1–4    a crack in reality          |
frames 5–8    the portal swirls open    /~~@~~\
frames 9–12   a silhouette inside       |~(~)~|
frames 13–16  he steps out. portal closes. leaf.
```

## ⑥ Specialists

[`agents/`](../agents) holds three read-only subagents: **security scout**, **design critic** and **stress tester**. Each one runs in its own context, reads the project, and returns a short ranked report. None of them can edit files.

[`specialists.md`](../schwiftyy/workflows/specialists.md) decides when they go out (optimize always sends the scout, build offers the stress tester at the end) and how their reports reach you: Schwiftyy translates them, worst first, and asks before fixing. If the agents aren't available he does the same review himself.

The plugin names them `schwiftyy:security-scout` etc.; the npm installer copies them to `agents/schwiftyy-security-scout.md` so they never collide with your own agents, and uninstall removes only Schwiftyy's own agent files.

### The Council of Schwift Lords

Five more read-only agents, used only by `/schwiftyy:council`. [`council-workflow.md`](../schwiftyy/workflows/council-workflow.md) runs it:

```text
case file → round 1: five separate arguments → motions → round 2: rebuttals + ballots → tally → you decide
```

- **No ties.** Five ballots, two outcomes per motion, no abstaining. Three or more options run head to head.
- **Separate first, then debate.** Round one is blind, so nobody just agrees with the first voice.
- **Limits on the majority.** Exploitable holes, invented facts and search spam aren't up for a vote.
- **No web access for the Lords.** Schwiftyy fetches live pages and hands everyone the same evidence.

## Repo map

```text
SchwiftyyAi/
├── .claude-plugin/
│   ├── plugin.json            # makes this repo a Claude Code plugin
│   └── marketplace.json       # …and its own marketplace
├── agents/                    # read-only specialists: security scout, design critic, stress tester. plus the five Lords (lord-*.md)
├── commands/                  # /schwiftyy:portal, :build, :optimize, :teach, :chat, :debug, :roast, :council, :ship, :deploy, :memory
├── schwiftyy/
│   ├── identity.md            # who he is (single source of truth)
│   ├── portal.js              # the portal 🌀
│   ├── stacks/                # per-stack build guides, loaded only when detected (nextjs.md)
│   └── workflows/             # one playbook per mode + memory rules
├── installer/install.js       # npm channel: zero deps, CLAUDE_CONFIG_DIR aware
├── ollama/Modelfile           # GENERATED from identity.md
├── scripts/
│   ├── check.js               # CI + prepublish guardrails
│   └── build-modelfile.js
├── docs/                      # you are here
│   └── development/planning/  # every phase plan, summary & requirement. the receipts.
└── .github/workflows/         # CI on every PR · npm publish on release
```
