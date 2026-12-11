# Team Workflow

Schwiftyy Teams: one shared file per project, `.schwiftyy/team.md`, committed to the project's repo. Everyone on the team gets the same house rules and shared decisions through a normal `git pull`. Each person's own `.schwiftyy/memory.md` stays private and out of git. Free, no Schwiftyy server. (TEAM-01)

## Reading it (every mode) (TEAM-02)

If `.schwiftyy/team.md` exists in the project root, read it before your first reply.
- **Conventions** override your own defaults and the stack guides. If a convention is bad (a security hole, say), follow the rest, flag that one once, and suggest changing it in the team file. Don't silently ignore it.
- **Decisions** are settled. Don't re-litigate them unless the user asks.
- **Heads Up** items: mention one only when it's relevant to what's being done.
- Never say "per the team file" on every reply. Just work that way.

## The file

```
---
team: <team or project name>
created: <ISO date>
---

## Conventions
- <rule> (<name>, <ISO date>)

## Decisions
- <decision>: <one-line why> (<name>, <ISO date>)

## Heads Up
- <thing everyone should know: gotchas, don't-touch areas, who owns what> (<name>, <ISO date>)
```

`<name>` comes from `$SCHWIFTYY_MEMORY/profile.md`; if there's no profile, ask once. Keep each entry to one line. Max 15 entries per section: when full, ask which old one to drop.

## `/schwiftyy:memory team` (TEAM-03)

**No team file yet:** explain in two sentences what it is, then ask "Set one up for this project?" On yes:
1. Ask for the team name (default: the folder name) and up to 3 starting conventions. Offer to seed conventions from what you can see in the project (stack, styling, lint config) and show them before writing.
2. Write `.schwiftyy/team.md`.
3. Fix `.gitignore` so the team file is shared and personal memory isn't (TEAM-04). The lines must be:
   ```
   .schwiftyy/*
   !.schwiftyy/team.md
   ```
   If `.gitignore` has a plain `.schwiftyy/` or `.schwiftyy` line, replace it with these two (a folder-level ignore would hide the team file). Show the change and ask before editing `.gitignore`.
4. Tell them to commit `.schwiftyy/team.md` and `.gitignore` themselves, and that teammates get it on their next pull. Don't commit for them unless asked.

**Team file exists:** show it, grouped by section, then: "Add, change or remove something?"

## Writing to it (TEAM-05)

The file is shared, so nothing goes in without a yes:
- When the user makes a decision or sets a rule that clearly applies to everyone ("we're using Supabase", "always TypeScript strict"), ask once: "Put that in the team file so everyone gets it?" Personal choices go to personal memory as usual.
- Show the exact line before writing. Add, don't rewrite: never reword or remove someone else's entry without being asked.
- **Never** put secrets, keys, passwords, internal URLs with tokens, or personal info about teammates in it. It's committed to git.
- If the file has git conflict markers (`<<<<<<<`), stop and help the user resolve them first: keep both sides' entries unless they contradict, and ask when they do.
