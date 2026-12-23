// Contest rules set in the builder (docs/redesign/04-practice-gate.md §2.5.2,
// src/contests.js, src/routes/hosted-contests.js): the scoring mode (marks or
// problems solved first), late joining, friends-only contests, and the host's
// "Extend" and "End now" while it runs.
const { freePort } = require('./helpers/free-port');
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const C = require('../src/contests');

const T0 = Date.parse('2026-12-01T10:00:00Z');
const MIN = 60000;

test('settings: the new rules have safe defaults and refuse odd values', () => {
  const s = C.normalizeSettings({});
  assert.deepEqual([s.scoring, s.lateJoin, s.joinScope], ['points', true, 'code']);
  const t = C.normalizeSettings({ scoring: 'icpc', lateJoin: 0, joinScope: 'friends' });
  assert.deepEqual([t.scoring, t.lateJoin, t.joinScope], ['icpc', false, 'friends']);
  const u = C.normalizeSettings({ scoring: 'elo', joinScope: 'everyone' }, t);
  assert.deepEqual([u.scoring, u.joinScope], ['icpc', 'friends'], 'unknown values keep the old ones');
});

test('ICPC ranks by problems solved, then penalty; points rank by marks', () => {
  const items = [
    { idx: 0, kind: 'problem', ref: '1', marks: 300 },
    { idx: 1, kind: 'problem', ref: '2', marks: 100 },
    { idx: 2, kind: 'problem', ref: '3', marks: 100 },
  ];
  const entries = [{ username: 'ann' }, { username: 'bob' }];
  const runs = [
    { username: 'ann', item_idx: 0, verdict: 'AC', at: T0 + 10 * MIN }, // one big problem: 300 marks
    { username: 'bob', item_idx: 1, verdict: 'AC', at: T0 + 20 * MIN }, // two small: 200 marks
    { username: 'bob', item_idx: 2, verdict: 'AC', at: T0 + 30 * MIN },
  ];
  const c = (scoring) => ({ id: 1, status: 'published', start_time: new Date(T0).toISOString(), duration_mins: 120, settings: C.normalizeSettings({ scoring }) });
  assert.deepEqual(C.standings(c('points'), items, entries, runs, []).map((r) => r.username), ['ann', 'bob']);
  const icpc = C.standings(c('icpc'), items, entries, runs, []);
  assert.deepEqual(icpc.map((r) => [r.username, r.rank]), [['bob', 1], ['ann', 2]]);
});

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-rules-'));
const DB = path.join(tmp, 'test.db');
const stamp = Date.now().toString(36);
const HOST = `hr${stamp}`;
const PAL = `pr${stamp}`;
const STRANGER = `sr${stamp}`;
let proc, base, host, pal, stranger;
let serverLog = '';

async function waitFor(url) {
  for (let i = 0; i < 160; i++) {
    try { if ((await fetch(url)).ok) return; } catch {}
    if (proc && proc.exitCode !== null) throw new Error(`server exited early (${proc.exitCode}): ${serverLog}`);
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`server not ready within 40s: ${serverLog}`);
}
const call = async (method, p, cookie, body) => {
  const r = await fetch(`${base}${p}`, { method, headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const text = await r.text();
  let json = {};
  try { json = JSON.parse(text); } catch { json = { text }; }
  return { status: r.status, body: json };
};
async function signup(name) {
  const r = await fetch(`${base}/api/user/register`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: name, email: `${name}@t.io`, password: 'secret123' }) });
  assert.equal(r.status, 200, `register ${name}`);
  return r.headers.get('set-cookie').split(';')[0];
}
function withDb(fn) {
  const { DatabaseSync } = require('node:sqlite');
  const db = new DatabaseSync(DB, { timeout: 10000 });
  try { return fn(db); } finally { db.close(); }
}

test.before(async () => {
  const port = await freePort();
  base = `http://127.0.0.1:${port}`;
  proc = spawn(process.execPath, ['src/server.js'], {
    cwd: path.join(__dirname, '..'),
    env: { ...process.env, PORT: String(port), NODE_ENV: 'test', DB_PATH: DB, DISABLE_PUPPETEER: '1', DISABLE_SCRAPER: '1' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  proc.stdout.on('data', (d) => { serverLog += d; });
  proc.stderr.on('data', (d) => { serverLog += d; });
  await waitFor(`${base}/api/health`);
  host = await signup(HOST);
  pal = await signup(PAL);
  stranger = await signup(STRANGER);
  withDb((db) => db.prepare("INSERT INTO friendships(from_user, to_user, status, created_at) VALUES(?,?,'accepted',?)").run(PAL, HOST, new Date().toISOString()));
});
test.after(async () => {
  if (!proc) return;
  const done = new Promise((r) => proc.once('exit', r));
  proc.kill('SIGKILL');
  await done;
  fs.rmSync(tmp, { recursive: true, force: true });
});

/** A published contest with one GATE question that started a minute ago. */
async function running(settings) {
  const made = await call('POST', '/api/hosted', host, { title: 'Rules', item: { kind: 'gate', ref: 'cse-1993-ii-a-6-4' } });
  assert.equal(made.status, 200, JSON.stringify(made.body));
  const { id, code } = made.body;
  await call('PUT', `/api/hosted/${id}`, host, { startTime: new Date(Date.now() - MIN).toISOString(), durationMins: 60, settings });
  const pub = await call('POST', `/api/hosted/${id}/publish`, host);
  assert.equal(pub.status, 200, JSON.stringify(pub.body));
  return { id, code };
}

test('late joining can be closed for a fixed-time contest', async () => {
  const { code } = await running({ lateJoin: false });
  const r = await call('POST', `/api/hosted/code/${code}/join`, stranger);
  assert.equal(r.status, 409);
  assert.match(r.body.error, /closed late joining/);
  const open = await running({ lateJoin: true });
  assert.equal((await call('POST', `/api/hosted/code/${open.code}/join`, stranger)).status, 200);
});

test('a friends-only contest lets in the host\'s friends only', async () => {
  const { code } = await running({ joinScope: 'friends' });
  const no = await call('POST', `/api/hosted/code/${code}/join`, stranger);
  assert.equal(no.status, 403);
  assert.match(no.body.error, /friends/);
  assert.equal((await call('POST', `/api/hosted/code/${code}/join`, pal)).status, 200);
});

test('the host extends a running contest and ends it; others cannot', async () => {
  const { id } = await running({});
  assert.equal((await call('POST', `/api/hosted/${id}/extend`, stranger, { minutes: 15 })).status, 403);
  assert.equal((await call('POST', `/api/hosted/${id}/extend`, host, { minutes: 0.2 })).status, 400);
  assert.equal((await call('POST', `/api/hosted/${id}/extend`, host, { minutes: 15 })).status, 200);
  let v = await call('GET', `/api/hosted/${id}`, host);
  assert.equal(v.body.contest.durationMins, 75);
  assert.equal((await call('POST', `/api/hosted/${id}/end`, host)).status, 200);
  v = await call('GET', `/api/hosted/${id}`, host);
  assert.equal(v.body.contest.phase, 'ended');
  assert.equal((await call('POST', `/api/hosted/${id}/end`, host)).status, 409, 'an ended contest cannot end again');
  assert.equal((await call('POST', `/api/hosted/${id}/extend`, host, { minutes: 15 })).status, 409);
});

test('a window contest extends and ends by moving its closing time', async () => {
  const made = await call('POST', '/api/hosted', host, { title: 'Window', item: { kind: 'gate', ref: 'cse-1993-ii-a-6-4' } });
  const { id } = made.body;
  const close = Date.now() + 60 * MIN;
  await call('PUT', `/api/hosted/${id}`, host, { startTime: new Date(Date.now() - MIN).toISOString(), durationMins: 30, settings: { mode: 'window', endTime: new Date(close).toISOString() } });
  assert.equal((await call('POST', `/api/hosted/${id}/publish`, host)).status, 200);
  await call('POST', `/api/hosted/${id}/extend`, host, { minutes: 15 });
  let v = await call('GET', `/api/hosted/${id}`, host);
  assert.equal(Date.parse(v.body.contest.closesAt), close + 15 * MIN);
  assert.equal((await call('POST', `/api/hosted/${id}/end`, host)).status, 200);
  v = await call('GET', `/api/hosted/${id}`, host);
  assert.equal(v.body.contest.phase, 'ended');
});

test('pressing New contest again opens the same empty draft', async () => {
  const a = await call('POST', '/api/hosted', host, { title: 'Untitled contest' });
  const b = await call('POST', '/api/hosted', host, { title: 'Untitled contest' });
  assert.equal(a.status, 200, JSON.stringify(a.body));
  assert.equal(b.body.id, a.body.id);
  assert.equal(b.body.code, a.body.code);
  // Once it has a name it is a real draft, so the next one is new.
  await call('PUT', `/api/hosted/${a.body.id}`, host, { title: 'Week 2 test' });
  const c = await call('POST', '/api/hosted', host, { title: 'Untitled contest' });
  assert.notEqual(c.body.id, a.body.id);
});
