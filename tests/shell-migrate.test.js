/*
  Nexora Ink 3.3 (docs/redesign/02-shell.md §1.5, §22): the shell's account
  settings and the Dock → sidebar migration. Every old Dock version that
  tests/dock-prefs.test.js reads (v1–v9) also migrates here, so when the Dock
  goes at the flip none of its cases is lost.
*/
const { freePort } = require('./helpers/free-port');
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const SRC = path.join(__dirname, '..', 'client', 'src');
const load = (rel) => import(pathToFileURL(path.join(SRC, rel)).href);
const migrate = () => load('components/shell/migrateDock.ts');
const store = () => load('components/shell/shellStore.ts');

const OLD = ['hub', 'problems', 'contests', 'nexus', 'learn', 'analytics', 'social', 'live', 'submissions', 'bookmarks', 'explore', 'search'];

test('the mapping: areas dropped, the rest become pins in Dock order, at most 7', async () => {
  const { pinsFromDock, DOCK_TO_PIN, AREA_DOCK_IDS } = await migrate();
  assert.deepEqual([...AREA_DOCK_IDS].sort(), ['analytics', 'bookmarks', 'gate', 'hub', 'learn', 'live', 'problems', 'social']);
  assert.deepEqual(DOCK_TO_PIN.nexus, { to: '/courses?view=ranks', title: 'Ranks' });
  const pins = pinsFromDock({ v: 9, pinned: ['hub', 'contests', 'nexus', 'profile', 'look', 'settings', 'explore', 'workshop', 'achievements', 'submissions'] });
  assert.deepEqual(pins.map((p) => p.to), ['/contests', '/courses?view=ranks', '/profile', '/workshop', '/achievements', '/submissions']);
  assert.ok(pins.length <= 7);
});

test('done when: a Dock with contests, nexus and profile opens with those three as Shortcuts, in order', async () => {
  const { planShellMigration } = await migrate();
  const r = planShellMigration({ shell: null, serverDock: JSON.stringify({ v: 9, pinned: ['contests', 'nexus', 'profile'] }) });
  assert.deepEqual(r.account.pins, [
    { to: '/contests', title: 'Contests' },
    { to: '/courses?view=ranks', title: 'Ranks' },
    { to: '/profile', title: 'Profile' },
  ]);
  assert.equal(r.account.dockMigrated, true);
});

test('every old Dock version (v1–v9) migrates', async () => {
  const { planShellMigration, pinsFromDock } = await migrate();
  const { sanitizeDock } = await load('components/layout/dockStore.ts');
  const cases = [
    { v: 1, pinned: ['hub', 'messages', 'contests'] }, // v<3: Messages folded into Social
    { v: 2, pinned: ['gate', 'workshop'] }, // v<4: GATE folded into Lessons
    { v: 4, pinned: OLD }, // an untouched old default → the short default
    { v: 4, pinned: [...OLD, 'profile'] }, // customised: kept
    { v: 5, pinned: OLD },
    { v: 6, pinned: ['hub', 'learn', 'problems', 'nexus', 'contests', 'social', 'search'] }, // v6 default → today's default
    { v: 7, pinned: ['gate', 'achievements'] }, // v8 adds GATE PYQs beside GATE, v9 folds it back
    { v: 8, pinned: ['pyqs', 'submissions'] }, // v9: PYQs without GATE becomes GATE
    { v: 9, pinned: ['search', 'messages', 'pyqs'] }, // retired ids only
    { pinned: 'not a list' },
    null,
  ];
  for (const dock of cases) {
    const r = planShellMigration({ shell: null, localDock: dock });
    assert.ok(r.account, JSON.stringify(dock));
    assert.ok(r.account.pins.length <= 7);
    // Exactly the Dock's non-area places, as sanitizeDock reads them.
    const expect = sanitizeDock(dock).pinned.filter((id) => ['nexus', 'contests', 'workshop', 'achievements', 'submissions', 'profile'].includes(id));
    if (dock && typeof dock === 'object') assert.equal(r.account.pins.length, Math.min(7, expect.length), JSON.stringify(dock));
    for (const p of r.account.pins) assert.ok(p.to.startsWith('/'));
  }
  // v1 messages and v2 gate are dropped by the old rules, then mapped.
  assert.deepEqual(pinsFromDock({ v: 1, pinned: ['hub', 'messages', 'contests'] }).map((p) => p.to), ['/contests']);
  assert.deepEqual(pinsFromDock({ v: 8, pinned: ['pyqs', 'submissions'] }).map((p) => p.to), ['/submissions']);
});

test('the account copy wins over the device copy; no Dock means no pins', async () => {
  const { planShellMigration } = await migrate();
  const r = planShellMigration({ shell: null, serverDock: JSON.stringify({ v: 9, pinned: ['workshop'] }), localDock: { v: 9, pinned: ['contests'] } });
  assert.deepEqual(r.account.pins.map((p) => p.to), ['/workshop']);
  const none = planShellMigration({ shell: null });
  assert.deepEqual(none.account.pins, []);
  assert.equal(none.account.dockMigrated, true);
});

test('migration is idempotent and never overrides pins the person already has', async () => {
  const { planShellMigration } = await migrate();
  const first = planShellMigration({ shell: null, serverDock: { v: 9, pinned: ['contests'] } });
  const again = planShellMigration({ shell: first.account, serverDock: { v: 9, pinned: ['contests', 'profile'] } });
  assert.deepEqual(again, { account: null, recent: null });
  // Unpinning everything later does not bring the Dock's pins back.
  const emptied = planShellMigration({ shell: { ...first.account, pins: [] }, serverDock: { v: 9, pinned: ['contests'] } });
  assert.equal(emptied.account, null);
  // Pins set before the flag (an earlier Ink session) stay as they are.
  const own = planShellMigration({ shell: { pins: [{ to: '/gate/pyqs?subject=os', title: 'OS questions' }] }, serverDock: { v: 9, pinned: ['contests'] } });
  assert.deepEqual(own.account.pins, [{ to: '/gate/pyqs?subject=os', title: 'OS questions' }]);
});

test('Dock recents seed this device’s recents with the same mapping', async () => {
  const { planShellMigration } = await migrate();
  const r = planShellMigration({ shell: null, serverDock: { v: 9, pinned: ['contests'] }, dockRecent: ['hub', 'workshop', 'contests', 'settings', 'submissions'] });
  assert.deepEqual(r.recent, ['/workshop', '/submissions']);
  // Existing shell recents are never replaced.
  assert.equal(planShellMigration({ shell: null, dockRecent: ['workshop'], shellRecent: ['/x'] }).recent, null);
});

test('the shell store: device and account parts are clamped; pins capped, unique, same-site', async () => {
  const s = await store();
  const d = s.sanitizeDevice({ sidebar: 'rail', sidebarWidth: 999, rightWidth: 10, rightPanel: 'nope', askMode: 'float' });
  // Staff tools start folded (premium polish, 2026-12-18); a device's own choice is kept.
  assert.deepEqual(d, { sidebar: 'rail', sidebarNarrow: 'rail', sidebarWidth: 320, shortcutsOpen: true, staffOpen: false, areasOpen: {}, rightPanel: null, rightWidth: 360, askMode: 'float' });
  assert.equal(s.sanitizeDevice({ staffOpen: true }).staffOpen, true);
  // An area's pages folded by hand: known areas, true or false only (sidebar round 3).
  assert.deepEqual(s.sanitizeDevice({ areasOpen: { gate: false, courses: true, nope: true, live: 'yes' } }).areasOpen, { gate: false, courses: true });
  assert.equal(s.sanitizeDevice(null).sidebarWidth, 248);
  // The narrow state ⌘\\ returns to: rail unless hidden was chosen (3.4).
  assert.equal(s.sanitizeDevice({ sidebarNarrow: 'hidden' }).sidebarNarrow, 'hidden');
  assert.equal(s.sanitizeDevice({ sidebarNarrow: 'expanded' }).sidebarNarrow, 'rail');
  const pins = s.sanitizePins([
    { to: '/a', title: 'A' },
    { to: '/a', title: 'dup' },
    { to: '//evil.example', title: 'x' },
    { to: 'https://evil.example', title: 'x' },
    { to: '/has space', title: 'x' },
    ...Array.from({ length: 10 }, (_, i) => ({ to: `/p${i}`, title: '' })),
  ]);
  assert.equal(pins.length, 7);
  assert.deepEqual(pins[0], { to: '/a', title: 'A' });
  assert.deepEqual(pins[1], { to: '/p0', title: '/p0' });
  assert.deepEqual(s.movePin([{ to: '/a' }, { to: '/b' }, { to: '/c' }], 2, 0).map((p) => p.to), ['/c', '/a', '/b']);
  assert.equal(s.addPin(pins, { to: '/new', title: 'N' }), pins, 'no eighth pin');
  // Recents skip the areas' own pages and pins, keep the query, and hold 10.
  assert.equal(s.recentAddress('/problems', '', []), null);
  assert.equal(s.recentAddress('/gate/pyqs', '?subject=os', [{ to: '/gate/pyqs?subject=os', title: 'x' }]), null);
  assert.equal(s.recentAddress('/gate/pyqs', '?subject=os', []), '/gate/pyqs?subject=os');
  // Pages the frame always links to are never repeated as recents.
  assert.equal(s.recentAddress('/explore', '', []), null);
  assert.equal(s.recentAddress('/inbox', '', []), null);
  assert.equal(s.recentAddress('/kit', '', []), null);
  // The labs are off the live site: an old visit never comes back as a dead link.
  assert.equal(s.recentAddress('/kit', '?section=button', []), null);
  assert.equal(s.recentAddress('/engineering-studio/course/02-01-refresh-warning', '', []), null);
  assert.equal(s.recentAddress('/achievements', '', []), '/achievements');
  // The staff look switch (?ink=1) is not part of an address (3.4).
  assert.equal(s.recentAddress('/hub', '?ink=1', []), null);
  assert.equal(s.recentAddress('/gate/pyqs', '?subject=os&ink=1', []), '/gate/pyqs?subject=os');
  assert.equal(s.cleanSearch('?ink=0'), '');
  let list = [];
  for (let i = 0; i < 12; i++) list = s.nextRecent(list, `/p/${i}`);
  assert.equal(list.length, 10);
  assert.equal(list[0], '/p/11');
});

test('the server keeps the same fields as the client', async () => {
  const s = await store();
  const { sanitizeUiShell, uiShellValue } = require('../src/ui-shell');
  const samples = [
    null,
    {},
    { pins: [{ to: '/a', title: '  A  ' }, { to: 'javascript:alert(1)' }], singleKeys: false, showLevel: 'no', dnd: true, dockMigrated: true, extra: 'dropped' },
    { pins: Array.from({ length: 9 }, (_, i) => ({ to: `/x/${i}`, title: 'T'.repeat(100) })) },
    // Customize sidebar: known areas only, never Home, in sidebar order; a count or a dot; the study card.
    { hiddenAreas: ['saved', 'home', 'gate', 'nope', 'gate', 3], badges: 'dot', showToday: false },
    { hiddenAreas: 'gate', badges: 'loud', showToday: 'no' },
  ];
  for (const raw of samples) assert.deepEqual(sanitizeUiShell(raw), s.sanitizeAccount(raw), JSON.stringify(raw));
  assert.equal(uiShellValue('not json'), null);
  assert.equal(uiShellValue('[1,2]'), null);
  assert.deepEqual(JSON.parse(uiShellValue('{"dnd":true,"hack":1}')), { pins: [], singleKeys: true, showLevel: true, dnd: true, hiddenAreas: [], badges: 'count', showToday: true, dockMigrated: false });
  assert.deepEqual(sanitizeUiShell({ hiddenAreas: ['saved', 'home', 'gate'] }).hiddenAreas, ['gate', 'saved']);
});

/* ── POST /api/settings with ui_shell, on a real server ─────────────────── */

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-shell-'));
let proc;
let base;
let log = '';

test.before(async () => {
  const port = await freePort();
  base = `http://127.0.0.1:${port}`;
  proc = spawn(process.execPath, ['src/server.js'], {
    cwd: path.join(__dirname, '..'),
    env: { ...process.env, PORT: String(port), NODE_ENV: 'test', DB_PATH: path.join(tmp, 'test.db'), DISABLE_PUPPETEER: '1', DISABLE_SCRAPER: '1' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  proc.stdout.on('data', (d) => (log += d));
  proc.stderr.on('data', (d) => (log += d));
  for (let i = 0; ; i++) {
    try {
      if ((await fetch(`${base}/api/health`)).ok) break;
    } catch {}
    if (proc.exitCode !== null || i > 160) throw new Error(`server did not start: ${log}`);
    await new Promise((r) => setTimeout(r, 250));
  }
});

test.after(() => {
  proc?.kill();
  fs.rmSync(tmp, { recursive: true, force: true });
});

test('POST /api/settings checks ui_shell and is idempotent with a key', async () => {
  const name = `sh${Date.now().toString(36)}`;
  const reg = await fetch(`${base}/api/user/register`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: name, password: 'secret123-shell' }) });
  assert.equal(reg.status, 200, await reg.clone().text());
  const cookie = reg.headers.get('set-cookie').split(';')[0];
  const post = (body, headers = {}) => fetch(`${base}/api/settings`, { method: 'POST', headers: { 'Content-Type': 'application/json', Cookie: cookie, ...headers }, body: JSON.stringify(body) });
  const bad = await post({ ui_shell: 'not json' });
  assert.equal(bad.status, 400);
  const ok = await post({ ui_shell: JSON.stringify({ pins: [{ to: '/contests', title: 'Contests' }, { to: '//x.example' }], dnd: true, junk: 'x' }) });
  assert.equal(ok.status, 200);
  const got = await (await fetch(`${base}/api/settings`, { headers: { Cookie: cookie } })).json();
  assert.deepEqual(JSON.parse(got.settings.ui_shell), { pins: [{ to: '/contests', title: 'Contests' }], singleKeys: true, showLevel: true, dnd: true, hiddenAreas: [], badges: 'count', showToday: true, dockMigrated: false });
  // The idempotency middleware (3.2) on a real route: the second send is a replay.
  const a = await post({ ui_shell_probe: '1' }, { 'Idempotency-Key': 'shell-probe-0001' });
  const b = await post({ ui_shell_probe: '2' }, { 'Idempotency-Key': 'shell-probe-0001' });
  assert.equal(a.status, 200);
  assert.equal(b.headers.get('idempotent-replayed'), 'true');
  const after = await (await fetch(`${base}/api/settings`, { headers: { Cookie: cookie } })).json();
  assert.equal(after.settings.ui_shell_probe, '1', 'the replayed write did not run again');
});
