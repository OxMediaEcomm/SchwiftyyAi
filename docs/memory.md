# The memory banks

[← back to README](../README.md)

Schwiftyy remembers on two layers, both as **plain Markdown files you can open and read**. Nothing goes to the cloud.

```mermaid
flowchart TB
    subgraph G ["🌐 Global (you, across every project)"]
        P["profile.md<br>name · skill level · stack · tone"]
        GL["global.md<br>cross-project patterns · project list"]
    end
    subgraph T ["👥 Team · ./.schwiftyy/team.md (committed)"]
        TM["conventions · decisions · heads up"]
    end
    subgraph L ["📁 Per project · ./.schwiftyy/ (private)"]
        PM["memory.md<br>Next Action · Last Session ·<br>Open Threads · Decisions · What Was Taught"]
        AR["memory-archive.md<br>rotated history"]
    end
    PM -- "≥ 80 lines → rotate oldest" --> AR
    PM -. "confirmed across 2+ projects" .-> GL
```

## Where the files live

| Layer | Where |
|---|---|
| Global | `~/.schwiftyy/memory/`, the same for both install methods and every Claude Code config |
| Project | `<your project>/.schwiftyy/` |

Schwiftyy can read and write these two folders without asking you every time. A small hook approves exactly these paths and nothing else ([how it works](how-it-works.md)). Uninstalling keeps your memory unless you ask to purge it.

## How it behaves

**First run ever:** he asks three questions, one at a time (your name, beginner/intermediate, what you usually build), and never asks again.

**Chill or Pro sticks:** switch tone once and it's saved as `tone:` in `profile.md`, so every later session starts that way. Say "pro mode for now" to switch without saving.

**First run in a project:** he creates `.schwiftyy/memory.md` and, if it's a git repo, offers to add `.schwiftyy/` to your `.gitignore`.

**Coming back:**

> *"Last time you were getting started. Next action was: wire the contact form to the backend. Picking up there?"*

## Sync across machines (free)

Run `/schwiftyy:memory sync` and Schwiftyy connects your global memory folder to a **private** git repo you own (he can create one with the GitHub CLI, or you paste a URL). After that it's automatic: he pulls when a Claude Code session starts and pushes in the background after writing memory. No Schwiftyy server, no account, no cost.

- On another machine, run the same command and choose "joining". Anything already there is backed up first, never overwritten.
- If two machines change the same line, local memory is kept and he tells you; running the command again merges both sides with you.
- He refuses public repos and URLs with passwords or tokens in them.
- Project memory (`.schwiftyy/` in each project) isn't synced this way; it travels with the project.

## Teams (free)

Run `/schwiftyy:memory team` in a project and Schwiftyy sets up `.schwiftyy/team.md`: the team's conventions, settled decisions, and heads-ups. You commit it like any other file, so everyone gets it on their next `git pull`, and every Schwiftyy on the team follows it. Personal memory stays private.

- The `.gitignore` lines are `.schwiftyy/*` plus `!.schwiftyy/team.md`. An older plain `.schwiftyy/` line hides the team file, so he offers to swap it.
- He never writes to the team file without asking, never rewrites a teammate's entry, and never puts secrets in it.
- The specialists get the team's conventions too, so they don't flag your deliberate choices as problems.

## Rules that keep memory useful instead of bloated

- **Writes happen at milestones, not every message:** a plan is made, a decision is locked ("use Supabase"), a concept is taught, the session wraps. If your session dies mid-way you lose at most one step.
- **`## Next Action` is always exactly one item.** Not a to-do list, just the single most important thing to do next.
- **`## Last Session` keeps 5 bullets max**, oldest drops off.
- **Auto-rotation at 80 lines.** Old session notes and lessons move to `memory-archive.md`. `Next Action` and `Open Threads` are never rotated out.
- **He doesn't make things up.** If it isn't written down, he doesn't "remember" it. Global memory only gets patterns he's confirmed across two or more projects.
- **You're in charge.** `/schwiftyy:memory` shows every change before writing it and asks for confirmation. `/schwiftyy:memory clear` wipes the project layer; the global layer needs you to say "clear my profile."

The exact rules live in [`memory-init.md`](../schwiftyy/workflows/memory-init.md) and [`memory-write.md`](../schwiftyy/workflows/memory-write.md).
