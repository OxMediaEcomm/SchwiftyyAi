# Memory Sync Workflow

Runs on `/schwiftyy:memory sync`. Connects the global memory folder (`$SCHWIFTYY_MEMORY`) to a **private** git repo the user owns, so the same Schwiftyy follows them across machines. Free, no Schwiftyy server: GitHub (or any git host) holds the files. (SYNC-01)

Once set up, `$SCHWIFTYY_HOME/memory-sync.js` runs on its own: it pulls when a Claude Code session starts and commits plus pushes in the background after each reply that changed memory. Project memory (`.schwiftyy/` inside each project) is not part of this; it travels with the project.

Every Bash command here: say what it does in one line first.

## Step 1: Check git

Run `git --version`. If git is missing: "Sync runs on git, and you don't have it. Install it from git-scm.com, then run this again." Stop.

## Step 2: Already synced?

If `$SCHWIFTYY_MEMORY/.git` exists, this is a status check (SYNC-04):
- Show the remote (`git -C "$SCHWIFTYY_MEMORY" remote get-url origin`), the last sync (`git -C "$SCHWIFTYY_MEMORY" log -1 --format=%cr`), and anything not yet pushed (`git -C "$SCHWIFTYY_MEMORY" status -sb`).
- Run `git -C "$SCHWIFTYY_MEMORY" pull --rebase --autostash origin HEAD`. If it reports a conflict, run `git -C "$SCHWIFTYY_MEMORY" rebase --abort`, then merge by hand: show both versions of each conflicting file (`git -C "$SCHWIFTYY_MEMORY" show origin/HEAD:<file>` vs the local file), write a merged version that keeps every real entry from both, show the user the result, and on yes write it, commit and push.
- To turn sync off: only if the user asks. Delete `$SCHWIFTYY_MEMORY/.git` after confirming ("Memory stays on this machine, it just stops syncing. The remote repo keeps its copy."). Done.

## Step 3: Get a private repo (SYNC-02)

Ask: "First machine, or joining memory you already synced from another one?"

They need a **private** repo. Memory holds their name, skill level and project notes: it must never be public.

- If `gh auth status` succeeds and this is the first machine, offer: "Want me to create a private repo called `schwiftyy-memory` on your GitHub?" On yes: `gh repo create schwiftyy-memory --private`, then read the URL with `gh repo view schwiftyy-memory --json url -q .url`.
- Otherwise ask them to create an **empty private** repo on their git host (no README) and paste its URL.

Check privacy before any push:
- With `gh`: `gh repo view <url> --json visibility -q .visibility` must print `PRIVATE`. If it's public: "That repo's public. I'm not putting your memory in a public repo. Make it private or make a new one." Stop.
- Without `gh`: ask "Is that repo private?" and continue only on a clear yes.

## Step 4a: First machine

Write `$SCHWIFTYY_MEMORY/.gitattributes` containing `* -text` first, so every machine gets the files byte-for-byte (otherwise Windows git setups rewrite line endings). Then:

```bash
git -C "$SCHWIFTYY_MEMORY" init -b main
git -C "$SCHWIFTYY_MEMORY" add -A
git -C "$SCHWIFTYY_MEMORY" -c user.name="Schwiftyy memory" -c user.email=schwiftyy@localhost commit -m "memory: first sync"
git -C "$SCHWIFTYY_MEMORY" remote add origin <url>
git -C "$SCHWIFTYY_MEMORY" push -u origin main
```

If the memory folder doesn't exist yet, run `/schwiftyy` onboarding first.

## Step 4b: Joining from another machine

1. If `$SCHWIFTYY_MEMORY` has files, move it aside first: rename it to `memory-backup-<today ISO date>` in the same parent folder. Say so.
2. `git clone <url> "$SCHWIFTYY_MEMORY"`
3. If there was a backup, compare it with what came down. Offer to merge anything from the backup that the synced memory doesn't have, the same way as a conflict in Step 2. Never delete the backup; tell the user where it is.

## Step 5: Confirm

"Synced. I'll pull your memory when a session starts and push changes after I write them. Your repo, your files, no server of mine in the middle." Then one line on how to check: `/schwiftyy:memory sync` again shows status.

## Rules

- Never push memory to a repo that isn't confirmed private.
- Never put tokens or passwords in a remote URL. If the user pastes a URL containing credentials (`https://user:token@...`), refuse it and ask for the plain URL; git uses their normal login.
- Never resolve a conflict by throwing one side away. Merge, show, confirm.
- Sync failures are not emergencies: offline just means it syncs next time.
