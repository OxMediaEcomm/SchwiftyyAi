#!/usr/bin/env node
// Repo health checks. Runs in CI and before every npm publish.
// Exists because 0.1.0 was published from a private folder full of D:/ paths.

const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const failures = [];
const fail = (msg) => failures.push(msg);

function walk(dir) {
  return fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((e) => {
    const rel = path.posix.join(dir, e.name);
    return e.isDirectory() ? walk(rel) : [rel];
  });
}

const shipped = ['agents', 'commands', 'schwiftyy', 'installer'].flatMap(walk);

// 1. Nothing shipped may point at a specific machine or at ~/.claude directly.
// A drive letter must stand alone, so URLs like http:// don't count as C:/.
const MACHINE_PATH = /(?<![A-Za-z])[A-Za-z]:[\\/]|\/Users\/|\/home\/|~\/\.claude/;
for (const f of shipped) {
  if (f.startsWith('installer/')) continue; // the installer legitimately names these
  read(f).split('\n').forEach((line, i) => {
    if (MACHINE_PATH.test(line)) fail(`${f}:${i + 1} hardcoded path: ${line.trim()}`);
  });
}

// 2. Every command has the frontmatter Claude Code needs and the path header.
for (const f of walk('commands')) {
  const text = read(f);
  const fm = text.match(/^---\n([\s\S]*?)\n---/);
  if (!fm) { fail(`${f}: missing frontmatter`); continue; }
  for (const key of ['description', 'allowed-tools', 'argument-hint']) {
    if (!new RegExp(`^${key}:`, 'm').test(fm[1])) fail(`${f}: frontmatter missing ${key}`);
  }
  if (!text.includes('${CLAUDE_PLUGIN_ROOT}/schwiftyy')) fail(`${f}: missing the Schwiftyy paths header`);
}

// 2a. Every mode is reachable from the portal menu, with routing and a voice.
const entry = read('schwiftyy/workflows/entry-workflow.md');
const identity = read('schwiftyy/identity.md');
for (const f of walk('commands')) {
  const mode = path.posix.basename(f, '.md');
  if (mode === 'portal') continue;
  if (!entry.includes(`[${mode}]`) || !entry.includes(`/schwiftyy:${mode}`)) fail(`entry-workflow.md: menu or routing missing ${mode}`);
  if (!identity.includes(`### /schwiftyy:${mode}`)) fail(`identity.md: no voice calibration for ${mode}`);
}

// 2b. Every specialist agent is valid, read-only, and named after its file.
const agentNames = walk('agents').filter((f) => f.endsWith('.md')).map((f) => {
  const text = read(f);
  const fm = text.match(/^---\n([\s\S]*?)\n---/);
  const base = path.posix.basename(f, '.md');
  if (!fm) { fail(`${f}: missing frontmatter`); return base; }
  const field = (k) => fm[1].match(new RegExp(`^${k}: (.+)$`, 'm'))?.[1]?.trim();
  if (field('name') !== base) fail(`${f}: name must be "${base}" to match the file name`);
  if (!field('description')) fail(`${f}: frontmatter missing description`);
  const tools = (field('tools') || '').split(/,\s*/);
  if (!field('tools')) fail(`${f}: frontmatter missing tools (specialists must list them)`);
  for (const t of ['Write', 'Edit', 'NotebookEdit', 'Agent']) if (tools.includes(t)) fail(`${f}: specialists are read-only, remove ${t}`);
  return base;
});
// Council Lords (lord-*) are listed in council-workflow.md, everyone else in specialists.md.
const isLord = (n) => n.startsWith('lord-');
const rosters = [
  { file: 'specialists.md', members: agentNames.filter((n) => !isLord(n)) },
  { file: 'council-workflow.md', members: agentNames.filter(isLord) },
];
for (const { file, members } of rosters) {
  const text = read(`schwiftyy/workflows/${file}`);
  for (const n of members) {
    if (!text.includes(`\`schwiftyy:${n}\``) || !text.includes(`\`schwiftyy-${n}\``)) fail(`${file}: missing both names for agent ${n}`);
  }
  for (const [, n] of text.matchAll(/`schwiftyy:([\w-]+)`/g)) {
    if (!members.includes(n)) fail(`${file}: references agent ${n}, but it isn't one of its agents/*.md`);
  }
}

// 2c. Five Lords, so a two-way vote can never tie. They get no shell and no web access.
const lords = agentNames.filter(isLord);
if (lords.length !== 5) fail(`the Council needs exactly 5 Lords, found ${lords.length}`);
for (const n of lords) {
  const tools = read(`agents/${n}.md`).match(/^tools: (.+)$/m)?.[1];
  if (tools !== 'Read, Grep, Glob') fail(`agents/${n}.md: Lords get exactly "Read, Grep, Glob", found "${tools}"`);
}

// 3. Every file a workflow or command references actually exists.
for (const f of shipped.filter((p) => p.endsWith('.md'))) {
  for (const [, rel] of read(f).matchAll(/\$SCHWIFTYY_HOME\/([\w./-]+)/g)) {
    if (!fs.existsSync(path.join(ROOT, 'schwiftyy', rel))) fail(`${f}: references missing $SCHWIFTYY_HOME/${rel}`);
  }
}

// 4. Versions agree.
const pkg = JSON.parse(read('package.json'));
const plugin = JSON.parse(read('.claude-plugin/plugin.json'));
if (pkg.version !== plugin.version) fail(`version mismatch: package.json ${pkg.version} vs plugin.json ${plugin.version}`);
if (pkg.dependencies && Object.keys(pkg.dependencies).length) fail('package.json has runtime dependencies; Schwiftyy ships with zero');

// 5. The generated Modelfile is up to date.
const { build } = require('./build-modelfile');
if (!fs.existsSync(path.join(ROOT, 'ollama/Modelfile')) || read('ollama/Modelfile').replace(/\r\n/g, '\n') !== build()) {
  fail('ollama/Modelfile is stale: run `npm run build:modelfile`');
}
if (/profile\.md|\$SCHWIFTYY_/.test(build())) fail('ollama/Modelfile mentions memory files or Schwiftyy paths; local Schwiftyy has no file access');

// 6. The memory hook allows Schwiftyy's own memory files and nothing else.
const hooks = JSON.parse(read('hooks/hooks.json'));
const hookArgs = (event) => hooks.hooks?.[event]?.[0]?.hooks?.[0]?.args || [];
if (hookArgs('PreToolUse')[0] !== '${CLAUDE_PLUGIN_ROOT}/schwiftyy/memory-access.js') fail('hooks/hooks.json must run schwiftyy/memory-access.js');
if (hookArgs('SessionStart').join(' ') !== '${CLAUDE_PLUGIN_ROOT}/schwiftyy/memory-sync.js session-start') fail('hooks/hooks.json must run memory-sync.js session-start on SessionStart');
if (hookArgs('Stop').join(' ') !== '${CLAUDE_PLUGIN_ROOT}/schwiftyy/memory-sync.js stop') fail('hooks/hooks.json must run memory-sync.js stop on Stop');
const { decide } = require('../schwiftyy/memory-access');
const home = os.homedir();
const proj = path.join(os.tmpdir(), 'proj');
const hookCases = [
  ['~/.schwiftyy/memory/profile.md', true],
  [path.join(home, '.schwiftyy', 'memory', 'global.md'), true],
  [path.join(proj, '.schwiftyy', 'memory.md'), true],
  ['.schwiftyy/memory.md', true],
  [path.join(proj, '.gitignore'), false],
  [path.join(proj, 'index.html'), false],
  [path.join(proj, '.schwiftyy', '..', 'secrets.env'), false],
  [path.join(home, '.schwiftyyEVIL', 'x.md'), false],
  [path.join(home, '.ssh', 'id_rsa'), false],
];
for (const [file, want] of hookCases) {
  if (!!decide({ cwd: proj, tool_input: { file_path: file } }) !== want) fail(`memory hook: ${file} should be ${want ? 'allowed' : 'left alone'}`);
}

// 7. A real install into a throwaway config dir (and a fake home) round-trips cleanly.
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'schwiftyy-check-'));
try {
  const cfg = path.join(tmp, 'cfg');
  const fakeHome = path.join(tmp, 'home');
  const env = { ...process.env, CLAUDE_CONFIG_DIR: cfg, HOME: fakeHome, USERPROFILE: fakeHome };
  const run = (...a) => execFileSync(process.execPath, [path.join(ROOT, 'installer/install.js'), ...a], { env, stdio: 'pipe' });

  // A 0.2.0-era install: memory inside the config dir, plus a user hook and setting we must keep.
  fs.mkdirSync(path.join(cfg, 'schwiftyy', 'memory'), { recursive: true });
  fs.writeFileSync(path.join(cfg, 'schwiftyy', 'memory', 'profile.md'), 'name: Test\n');
  const userHook = { matcher: 'Bash', hooks: [{ type: 'command', command: 'echo mine' }] };
  fs.writeFileSync(path.join(cfg, 'settings.json'), JSON.stringify({ theme: 'dark', hooks: { PreToolUse: [userHook] } }));
  fs.mkdirSync(path.join(cfg, 'agents'), { recursive: true });
  fs.writeFileSync(path.join(cfg, 'agents', 'my-agent.md'), '---\nname: my-agent\n---\n'); // the user's own agent

  run();
  run(); // re-running must not duplicate the hook
  for (const n of agentNames) {
    const p = path.join(cfg, 'agents', `schwiftyy-${n}.md`);
    if (!fs.existsSync(p)) fail(`install: expected agents/schwiftyy-${n}.md`);
    else if (!/^name: schwiftyy-/m.test(fs.readFileSync(p, 'utf8'))) fail(`install: agents/schwiftyy-${n}.md name not prefixed`);
  }
  for (const must of ['commands/schwiftyy.md', 'commands/schwiftyy/build.md', 'schwiftyy/identity.md', 'schwiftyy/portal.js', 'schwiftyy/memory-access.js', 'schwiftyy/VERSION']) {
    if (!fs.existsSync(path.join(cfg, must))) fail(`install: expected ${must}`);
  }
  if (!fs.existsSync(path.join(fakeHome, '.schwiftyy', 'memory', 'profile.md'))) fail('install: legacy memory was not moved to ~/.schwiftyy/memory');
  if (fs.existsSync(path.join(cfg, 'schwiftyy', 'memory'))) fail('install: legacy memory folder left behind');
  const settings = JSON.parse(fs.readFileSync(path.join(cfg, 'settings.json'), 'utf8'));
  const pre = settings.hooks?.PreToolUse || [];
  const ours = pre.filter((g) => g.hooks.some((h) => (h.args || []).some((a) => a.endsWith('memory-access.js'))));
  if (ours.length !== 1) fail(`install: expected exactly 1 memory hook in settings.json, found ${ours.length}`);
  for (const [event, arg] of [['SessionStart', 'session-start'], ['Stop', 'stop']]) {
    const n = (settings.hooks?.[event] || []).filter((g) => g.hooks.some((h) => (h.args || []).includes(arg))).length;
    if (n !== 1) fail(`install: expected exactly 1 sync hook on ${event}, found ${n}`);
  }
  if (settings.theme !== 'dark' || !pre.some((g) => g.matcher === 'Bash')) fail('install: clobbered existing settings.json content');

  const installed = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? installed(path.join(d, e.name)) : [path.join(d, e.name)]);
  for (const f of installed(cfg).filter((p) => p.endsWith('.md'))) {
    if (fs.readFileSync(f, 'utf8').includes('${CLAUDE_PLUGIN_')) fail(`install: unresolved plugin variable in ${path.relative(cfg, f)}`);
  }

  run('uninstall');
  if (fs.existsSync(path.join(cfg, 'commands/schwiftyy')) || fs.existsSync(path.join(cfg, 'schwiftyy'))) fail('uninstall left files behind');
  if (agentNames.some((n) => fs.existsSync(path.join(cfg, 'agents', `schwiftyy-${n}.md`)))) fail('uninstall left agents behind');
  if (!fs.existsSync(path.join(cfg, 'agents', 'my-agent.md'))) fail("uninstall deleted the user's own agent");
  if (!fs.existsSync(path.join(fakeHome, '.schwiftyy', 'memory', 'profile.md'))) fail('uninstall (no --purge) deleted memory');
  const after = JSON.parse(fs.readFileSync(path.join(cfg, 'settings.json'), 'utf8'));
  if (JSON.stringify(after) !== JSON.stringify({ theme: 'dark', hooks: { PreToolUse: [userHook] } })) fail('uninstall: settings.json not restored to the user\'s original');
  run('uninstall', '--purge');
  if (fs.existsSync(path.join(fakeHome, '.schwiftyy', 'memory'))) fail('uninstall --purge left memory behind');
} catch (err) {
  fail(`install/uninstall threw: ${err.stderr?.toString() || err.message}`);
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}

// 8. Memory sync round-trips between two "machines" through a bare remote.
const sync = require('../schwiftyy/memory-sync');
const syncTmp = fs.mkdtempSync(path.join(os.tmpdir(), 'schwiftyy-sync-'));
try {
  const g = (cwd, ...a) => execFileSync('git', a, { cwd, stdio: 'pipe' }).toString().trim();
  const remote = path.join(syncTmp, 'remote.git');
  const a = path.join(syncTmp, 'a');
  const b = path.join(syncTmp, 'b');
  const put = (dir, name, text) => fs.writeFileSync(path.join(dir, name), text);
  const get = (dir, name) => fs.readFileSync(path.join(dir, name), 'utf8');

  // Not set up: every entry point is a no-op.
  fs.mkdirSync(a);
  if (sync.pull(a) !== 'off' || sync.commit(a) || sync.pushNow(a) !== 'off') fail('sync: should do nothing when memory is not a git repo');

  g(syncTmp, 'init', '--bare', '-q', '-b', 'main', remote);
  g(a, 'init', '-q', '-b', 'main');
  g(a, 'remote', 'add', 'origin', remote);
  put(a, 'profile.md', '---\nname: Test\ntone: chill\n---\n');
  put(a, 'global.md', '## Projects\n- one\n\n## Cross-Project Patterns\n- p1\n');
  if (!sync.commit(a)) fail('sync: first commit failed');
  if (sync.commit(a)) fail('sync: committed with nothing changed');
  if (sync.pushNow(a) !== 'pushed') fail('sync: first push failed');

  g(syncTmp, 'clone', '-q', remote, b);
  if (get(b, 'profile.md') !== get(a, 'profile.md')) fail('sync: second machine did not get memory byte-for-byte');
  if (!fs.existsSync(path.join(b, '.gitattributes'))) fail('sync: .gitattributes (* -text) was not committed');

  // Different files / different sections on each machine merge cleanly.
  put(a, 'profile.md', '---\nname: Test\ntone: pro\n---\n');
  sync.commit(a); sync.pushNow(a);
  put(b, 'global.md', '## Projects\n- one\n- two\n\n## Cross-Project Patterns\n- p1\n');
  sync.commit(b);
  if (sync.pushNow(b) !== 'pushed') fail('sync: push after a clean rebase failed');
  if (sync.pull(a) !== 'pulled' || !get(a, 'global.md').includes('- two') || !get(a, 'profile.md').includes('tone: pro')) fail('sync: edits from both machines did not merge');

  // Same line changed on both: pull reports a conflict and keeps local memory untouched.
  put(a, 'profile.md', '---\nname: Test\ntone: chill\n---\n');
  sync.commit(a); sync.pushNow(a);
  sync.pull(b);
  put(b, 'profile.md', '---\nname: Renamed\ntone: pro\n---\n');
  sync.commit(b);
  put(a, 'profile.md', '---\nname: Other\ntone: pro\n---\n');
  sync.commit(a); sync.pushNow(a);
  const before = get(b, 'profile.md');
  if (sync.pull(b) !== 'conflict') fail('sync: conflicting edits were not reported as a conflict');
  if (get(b, 'profile.md') !== before) fail('sync: a conflict changed local memory');
  if (fs.existsSync(path.join(b, '.git', 'rebase-merge')) || fs.existsSync(path.join(b, '.git', 'rebase-apply'))) fail('sync: left a rebase in progress');
} catch (err) {
  fail(`memory sync threw: ${err.stderr?.toString() || err.message}`);
} finally {
  fs.rmSync(syncTmp, { recursive: true, force: true });
}

// 9. The .gitignore lines the team workflow writes share team.md and hide everything else.
const teamTmp = fs.mkdtempSync(path.join(os.tmpdir(), 'schwiftyy-team-'));
try {
  const IGNORE_RE = /```\n[ \t]*(\S+)\n[ \t]*(\S+)\n[ \t]*```/;
  const fromTeam = read('schwiftyy/workflows/team.md').match(IGNORE_RE);
  const fromInit = read('schwiftyy/workflows/memory-init.md').split('## Step 2')[1]?.match(IGNORE_RE);
  const ignoreBlock = fromTeam && [null, `${fromTeam[1]}\n${fromTeam[2]}`];
  if (!fromTeam || !fromInit) fail('team.md / memory-init.md: .gitignore block missing');
  else if (`${fromInit[1]}\n${fromInit[2]}` !== ignoreBlock[1]) fail('memory-init.md: .gitignore lines differ from team.md');
  else {
    execFileSync('git', ['init', '-q'], { cwd: teamTmp });
    fs.writeFileSync(path.join(teamTmp, '.gitignore'), ignoreBlock[1] + '\n');
    fs.mkdirSync(path.join(teamTmp, '.schwiftyy'));
    for (const f of ['team.md', 'memory.md', 'memory-archive.md']) fs.writeFileSync(path.join(teamTmp, '.schwiftyy', f), 'x\n');
    const ignored = (f) => {
      try { execFileSync('git', ['check-ignore', '-q', `.schwiftyy/${f}`], { cwd: teamTmp }); return true; } catch { return false; }
    };
    if (ignored('team.md')) fail('gitignore: .schwiftyy/team.md would be ignored, so teams could not share it');
    if (!ignored('memory.md') || !ignored('memory-archive.md')) fail('gitignore: personal memory would be committed');
  }
} catch (err) {
  fail(`team gitignore check threw: ${err.message}`);
} finally {
  fs.rmSync(teamTmp, { recursive: true, force: true });
}

if (failures.length) {
  console.error(`\n✗ ${failures.length} check(s) failed:\n`);
  for (const f of failures) console.error(`  - ${f}`);
  console.error('');
  process.exit(1);
}
console.log('✓ all checks passed');
