// The redesigned Profile (docs/redesign/04-practice-gate.md §4.3–4.4):
// "Private profile" hides activity, counts and milestones from others (you
// and staff still see them), pins are yours only and capped at 6, and the
// share card of a private profile carries the name and handle only.
const { freePort } = require('./helpers/free-port');
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const view = require('../src/profile/view');

/* ── The rules on their own ── */

test('pins: up to 6, known kinds only, no repeats', () => {
  assert.deepEqual(view.normalizePins([{ type: 'problem', id: 12 }, { type: 'problem', id: '12' }, { type: 'video', id: 'v_ab-1' }]), [
    { type: 'problem', id: '12' },
    { type: 'video', id: 'v_ab-1' },
  ]);
  assert.deepEqual(view.normalizePins([]), []);
  const seven = Array.from({ length: 7 }, (_, i) => ({ type: 'problem', id: String(i + 1) }));
  assert.throws(() => view.normalizePins(seven), /up to 6/);
  assert.throws(() => view.normalizePins([{ type: 'post', id: '1' }]), view.PinError);
  assert.throws(() => view.normalizePins([{ type: 'problem', id: '1; DROP' }]), view.PinError);
  assert.throws(() => view.normalizePins('x'), view.PinError);
  assert.equal(view.parsePins(JSON.stringify(seven)).length, 6, 'stored lists are read capped too');
  assert.deepEqual(view.parsePins('not json'), []);
});

test('who sees what: you and staff see all; private or blocked shows the basics only', () => {
  assert.equal(view.access({ viewer: 'a', owner: 'a', isPrivate: true }).level, 'full');
  assert.equal(view.access({ viewer: 'a', owner: 'a', isPrivate: true }).own, true);
  assert.equal(view.access({ viewer: 's', owner: 'a', isPrivate: true, isStaff: true }).level, 'full');
  assert.equal(view.access({ viewer: 'b', owner: 'a', isPrivate: true }).level, 'basic');
  assert.equal(view.access({ viewer: '', owner: 'a', isPrivate: true }).level, 'basic');
  assert.equal(view.access({ viewer: 'b', owner: 'a', blocked: true }).level, 'basic');
  assert.equal(view.access({ viewer: 'b', owner: 'a' }).level, 'full');
});

test('the Record: level as text, points only on your own view when shown', () => {
  const level = { level: 6, name: 'Petabyte' };
  const r = view.record({ solved: 214, xp: 1240, level, levels: 11, topics: [{ topic: 'arrays', solved: 40 }, { topic: 'graphs', solved: 22 }, { topic: 'dp', solved: 5 }, { topic: 'x', solved: 1 }] });
  assert.deepEqual(r.level, { level: 6, of: 11, name: 'Petabyte', text: 'Level 6 of 11 · Petabyte' });
  assert.equal(r.topics.length, 3);
  assert.equal(r.rating, null, 'no rating invented');
  assert.ok(!('points' in r), 'no points for others');
  assert.equal(view.record({ solved: 1, xp: 1240, level, levels: 11, own: true }).points, 1240);
  assert.ok(!('points' in view.record({ solved: 1, xp: 1240, level, levels: 11, own: true, showPoints: false })));
});

test('the calendar keeps 53 weeks of active days and counts this year', () => {
  const today = Date.parse('2026-12-17T12:00:00Z');
  const c = view.calendar(
    [
      { date: '2026-12-17', problems_solved: 2, problems_attempted: 3 },
      { date: '2026-03-01', problems_solved: 0, problems_attempted: 1 },
      { date: '2026-02-01', problems_solved: 0, problems_attempted: 0 },
      { date: '2025-12-20', problems_solved: 1, problems_attempted: 1 },
      { date: '2025-01-01', problems_solved: 1, problems_attempted: 1 },
    ],
    today,
  );
  assert.equal(c.to, '2026-12-17');
  assert.equal(c.activeThisYear, 2);
  assert.deepEqual(c.days.map((d) => d.date), ['2025-12-20', '2026-03-01', '2026-12-17']);
});

test('the share card: 26 weekly ink steps, alt text, nothing but the name when private', () => {
  const today = Date.parse('2026-12-17T12:00:00Z');
  const card = view.cardData({ username: 'asha', displayName: 'Asha R.', solved: 214, level: { level: 6, name: 'Petabyte' }, levels: 11, days: [{ date: '2026-12-16', solved: 4 }, { date: '2026-12-01', solved: 1 }], today });
  assert.equal(card.weeks.length, 26);
  assert.equal(card.weeks[25].week, '2026-12-14');
  assert.equal(card.weeks[25].ink, 4);
  assert.equal(card.weeks[23].ink, 1);
  assert.equal(card.fact, 'Active 2 of the last 26 weeks');
  assert.equal(card.alt, 'NexoraGuru profile card for @asha: Level 6 of 11, Petabyte, 214 solved');
  const priv = view.cardData({ username: 'asha', displayName: 'Asha R.', isPrivate: true, solved: 214, level: { level: 6, name: 'P' }, levels: 11 });
  assert.deepEqual(Object.keys(priv).sort(), ['alt', 'height', 'name', 'private', 'username', 'width']);
  assert.equal(priv.alt, 'NexoraGuru profile card for @asha');
});

/* ── Through the real server ── */

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-profile-'));
const DB = path.join(tmp, 'test.db');
let proc, base;
let serverLog = '';
const stamp = Date.now().toString(36);
const ASHA = `as${stamp}`;
const BEN = `be${stamp}`;
const OWNER = `ow${stamp}`;
const c = {};
let pids = [];

async function waitFor(url) {
  for (let i = 0; i < 160; i++) {
    try { if ((await fetch(url)).ok) return; } catch {}
    if (proc && proc.exitCode !== null) throw new Error(`server exited early (${proc.exitCode}): ${serverLog}`);
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`server not ready within 40s: ${serverLog}`);
}
const call = async (method, p, cookie, body) => {
  const r = await fetch(`${base}${p}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: r.status, body: await r.json().catch(() => ({})), headers: r.headers };
};
async function register(name) {
  const r = await call('POST', '/api/user/register', null, { username: name, email: `${name}@t.io`, password: 'secret123' });
  assert.equal(r.status, 200, JSON.stringify(r.body));
  return r.headers.get('set-cookie').split(';')[0];
}

test.before(async () => {
  const port = await freePort();
  base = `http://127.0.0.1:${port}`;
  proc = spawn(process.execPath, ['src/server.js'], {
    cwd: path.join(__dirname, '..'),
    env: { ...process.env, PORT: String(port), NODE_ENV: 'test', DB_PATH: DB, DISABLE_PUPPETEER: '1', DISABLE_SCRAPER: '1', OWNER_USERNAME: OWNER },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  proc.stdout.on('data', (d) => { serverLog += d; });
  proc.stderr.on('data', (d) => { serverLog += d; });
  await waitFor(`${base}/api/health`);
  c.owner = await register(OWNER);
  c.asha = await register(ASHA);
  c.ben = await register(BEN);
  // Asha has solved 8 problems (7 of them pinnable), was active today, and earned a milestone.
  const db = new DatabaseSync(DB, { timeout: 10000 });
  const now = new Date().toISOString();
  for (let i = 0; i < 8; i++) {
    db.prepare("INSERT INTO problems(platform, problem_id, title, url, rating, tags) VALUES('codeforces',?,?,'https://x',1200,'[\"graphs\"]')").run(`77${i}A`, `Problem ${i}`);
    const id = Number(db.prepare('SELECT id FROM problems WHERE problem_id = ?').get(`77${i}A`).id);
    pids.push(String(id));
    db.prepare("INSERT INTO progress(username, problem_rowid, status, attempts, solved_at, xp_earned) VALUES(?,?,'solved',1,?,10)").run(ASHA, id, now);
  }
  db.prepare("INSERT OR REPLACE INTO daily_activity(username, date, problems_solved, problems_attempted) VALUES(?,?,8,8)").run(ASHA, now.slice(0, 10));
  db.prepare("INSERT OR REPLACE INTO user_achievements(username, achievement_id, progress, unlocked_at) VALUES(?, 'first_blood', 1, ?)").run(ASHA, now);
  // Ben has one problem of his own, solved.
  db.prepare("INSERT INTO problems(platform, problem_id, title, url, rating, tags) VALUES('codeforces','66B','Bens','https://x',900,'[]')").run();
  const benP = Number(db.prepare("SELECT id FROM problems WHERE problem_id = '66B'").get().id);
  db.prepare("INSERT INTO progress(username, problem_rowid, status, attempts, solved_at) VALUES(?,?,'solved',1,?)").run(BEN, benP, now);
  pids.push(String(benP));
  db.close();
});
test.after(async () => {
  if (!proc) return;
  const done = new Promise((r) => proc.once('exit', r));
  proc.kill('SIGKILL');
  await done;
});

test('pins are capped at 6 and must be your own', async () => {
  const mine = pids.slice(0, 7).map((id) => ({ type: 'problem', id }));
  assert.equal((await call('PUT', '/api/profile/pins', c.asha, { pins: mine })).status, 400, 'seven is too many');
  const ok = await call('PUT', '/api/profile/pins', c.asha, { pins: mine.slice(0, 6) });
  assert.equal(ok.status, 200, JSON.stringify(ok.body));
  assert.equal(ok.body.pins.length, 6);
  assert.equal(ok.body.pins[0].title, 'Problem 0');
  const bens = await call('PUT', '/api/profile/pins', c.asha, { pins: [{ type: 'problem', id: pids[8] }] });
  assert.equal(bens.status, 400, "someone else's solve can't be pinned");
  assert.equal((await call('PUT', '/api/profile/pins', null, { pins: [] })).status, 401);
  const seen = await call('GET', `/api/profile/${ASHA}/summary`, c.ben);
  assert.deepEqual(seen.body.pins.map((p) => p.id), pids.slice(0, 6), 'order kept');
});

test('pin candidates: only your own solves, newest first; signed in only', async () => {
  const r = await call('GET', '/api/profile/pins/candidates', c.asha);
  assert.equal(r.status, 200, JSON.stringify(r.body));
  assert.equal(r.body.max, 6);
  const ids = r.body.candidates.filter((x) => x.type === 'problem').map((x) => x.id);
  assert.deepEqual(ids.sort(), pids.slice(0, 8).sort(), "Asha's eight solves, never Ben's");
  assert.equal((await call('GET', '/api/profile/pins/candidates', null)).status, 401);
});

test('a public profile shows its Record, calendar and milestones; points only to its owner', async () => {
  const other = (await call('GET', `/api/profile/${ASHA}/summary`, c.ben)).body;
  assert.equal(other.access, 'full');
  assert.equal(other.own, false);
  assert.equal(other.record.solved, 8);
  assert.match(other.record.level.text, /^Level \d+ of 11 · /);
  assert.ok(!('points' in other.record));
  assert.equal(other.calendar.days.length, 1);
  assert.deepEqual(other.lastWeek, { active: 1, of: 7 });
  assert.equal(other.milestones.latest[0].name, 'Solve your first problem');
  const own = (await call('GET', `/api/profile/${ASHA}/summary`, c.asha)).body;
  assert.equal(own.own, true);
  assert.equal(own.record.points, 80);
  await call('POST', '/api/settings', c.asha, { showPoints: false });
  assert.ok(!('points' in (await call('GET', `/api/profile/${ASHA}/summary`, c.asha)).body.record), 'hidden when switched off');
});

test('a private profile hides activity, counts and milestones from others; owner and staff still see them', async () => {
  assert.equal((await call('PUT', '/api/profile/privacy', c.asha, { private: 'yes' })).status, 400);
  assert.equal((await call('PUT', '/api/profile/privacy', c.asha, { private: true })).status, 200);
  for (const who of [c.ben, null]) {
    const r = (await call('GET', `/api/profile/${ASHA}/summary`, who)).body;
    assert.equal(r.access, 'basic');
    assert.deepEqual(Object.keys(r.profile).sort(), ['avatar', 'bio', 'display_name', 'joined', 'private', 'role', 'username']);
    for (const k of ['record', 'pins', 'calendar', 'milestones', 'lastWeek']) assert.ok(!(k in r), `no ${k}`);
    const m = (await call('GET', `/api/profile/${ASHA}/milestones`, who)).body;
    assert.deepEqual(m.earned, []);
    const card = (await call('GET', `/api/profile/${ASHA}/card`, who)).body.card;
    assert.equal(card.private, true);
    assert.ok(!('solved' in card) && !('weeks' in card), 'the card has no stats');
  }
  const own = (await call('GET', `/api/profile/${ASHA}/summary`, c.asha)).body;
  assert.equal(own.access, 'full');
  assert.equal(own.profile.private, true);
  const staff = (await call('GET', `/api/profile/${ASHA}/summary`, c.owner)).body;
  assert.equal(staff.access, 'full');
  assert.equal(staff.record.solved, 8);
  assert.ok(!('points' in staff.record), "staff don't see someone's points");
  // The card a link preview gets is private for everyone, the owner included.
  assert.equal((await call('GET', `/api/profile/${ASHA}/card`, c.asha)).body.card.private, true);
  await call('PUT', '/api/profile/privacy', c.asha, { private: false });
  const back = (await call('GET', `/api/profile/${ASHA}/card`, c.ben)).body.card;
  assert.equal(back.solved, 8);
  assert.equal(back.weeks.length, 26);
});

test('unknown and placeholder members are not found', async () => {
  assert.equal((await call('GET', '/api/profile/nobody_here_zz/summary', c.ben)).status, 404);
  assert.equal((await call('GET', '/api/profile/deleted-member/summary', c.ben)).status, 404);
  assert.equal((await call('GET', '/api/profile/a%20b/card', c.ben)).status, 404);
});
