#!/usr/bin/env node
// Optional git sync for global memory (~/.schwiftyy/memory), so the same
// Schwiftyy follows you across machines. Opt-in: nothing happens unless the
// memory folder is a git repo, which `/schwiftyy:memory sync` sets up.
//
//   session-start  pull the latest memory (SessionStart hook)
//   stop           commit local changes, push in the background (Stop hook)
//   push-now       pull --rebase then push (what `stop` runs in the background)
//
// Hooks must never hang or break a session: git never prompts for
// credentials here, every call has a timeout, and failures stay quiet except
// a one-line note when a pull hits a conflict.

const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync, spawn } = require('child_process');

const TIMEOUT_MS = 15000;
const AUTHOR = ['-c', 'user.name=Schwiftyy memory', '-c', 'user.email=schwiftyy@localhost'];
const QUIET_ENV = { ...process.env, GIT_TERMINAL_PROMPT: '0', GCM_INTERACTIVE: 'never' };

const memoryDir = () => path.join(os.homedir(), '.schwiftyy', 'memory');
const isSynced = (dir) => fs.existsSync(path.join(dir, '.git'));

function git(dir, args) {
  return execFileSync('git', ['-C', dir, ...args], {
    env: QUIET_ENV,
    stdio: ['ignore', 'pipe', 'pipe'],
    timeout: TIMEOUT_MS,
    windowsHide: true,
  }).toString().trim();
}

function tryGit(dir, args) {
  try {
    return { ok: true, out: git(dir, args) };
  } catch (err) {
    return { ok: false, out: String((err.stderr && err.stderr.toString()) || err.message).trim() };
  }
}

const hasRemote = (dir) => tryGit(dir, ['remote']).out.split('\n').includes('origin');
const rebasing = (dir) =>
  ['rebase-merge', 'rebase-apply'].some((d) => fs.existsSync(path.join(dir, '.git', d)));

/** Pull remote memory. Returns 'off' | 'no-remote' | 'pulled' | 'conflict' | 'failed'. */
function pull(dir) {
  if (!isSynced(dir)) return 'off';
  if (!hasRemote(dir)) return 'no-remote';
  const branch = tryGit(dir, ['rev-parse', '--abbrev-ref', 'HEAD']).out || 'main';
  const res = tryGit(dir, [...AUTHOR, 'pull', '--rebase', '--autostash', '--quiet', 'origin', branch]);
  if (res.ok) return 'pulled';
  if (rebasing(dir)) {
    tryGit(dir, ['rebase', '--abort']);
    return 'conflict';
  }
  return 'failed'; // offline, auth, empty remote: try again next session
}

// Memory must come back byte-for-byte on every machine. Without this, git's
// core.autocrlf (on by default for many Windows installs) rewrites line
// endings on checkout and every machine sees "changes" nobody made.
const ATTRIBUTES = '* -text\n';

/** Commit any local change. Returns true if a commit was made. */
function commit(dir) {
  if (!isSynced(dir)) return false;
  const attrs = path.join(dir, '.gitattributes');
  if (!fs.existsSync(attrs)) fs.writeFileSync(attrs, ATTRIBUTES);
  if (!tryGit(dir, ['add', '-A']).ok) return false;
  if (tryGit(dir, ['diff', '--cached', '--quiet']).ok) return false; // nothing staged
  return tryGit(dir, [...AUTHOR, 'commit', '--quiet', '-m', `memory update ${new Date().toISOString()}`]).ok;
}

/** Bring in remote changes, then push. Returns 'off' | 'pushed' | 'conflict' | 'failed'. */
function pushNow(dir) {
  if (!isSynced(dir) || !hasRemote(dir)) return 'off';
  const pulled = pull(dir);
  if (pulled === 'conflict') return 'conflict';
  return tryGit(dir, ['push', '--quiet', '-u', 'origin', 'HEAD']).ok ? 'pushed' : 'failed';
}

function pushInBackground() {
  const child = spawn(process.execPath, [__filename, 'push-now'], {
    detached: true,
    stdio: 'ignore',
    windowsHide: true,
  });
  child.unref();
}

module.exports = { pull, commit, pushNow, isSynced, memoryDir };

if (require.main === module) {
  const dir = memoryDir();
  try {
    const cmd = process.argv[2];
    if (cmd === 'session-start') {
      if (pull(dir) === 'conflict') {
        process.stdout.write(
          'Schwiftyy memory sync: this machine and the remote both changed the same memory. ' +
            'Local memory was kept as-is. Run /schwiftyy:memory sync to merge them.\n',
        );
      }
    } else if (cmd === 'stop') {
      if (commit(dir)) pushInBackground();
    } else if (cmd === 'push-now') {
      pushNow(dir);
    }
  } catch {
    // Never break a session over sync.
  }
}
