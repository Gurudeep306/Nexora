'use strict';
/*
  Try before signing up (phase P30; CONTRACTS.md C7 POST /api/engineering/me/join):
  a visitor's learning kept on their device joins their account when they
  sign in, on a real server with the fixture lesson 02-01:
  - signed-in members only;
  - every answer is graded again; nothing sent as "done" is believed: a
    lesson is done only when the server finds it earned;
  - the first answer already on the server stands;
  - sending the same copy twice adds nothing;
  - the page's join clears the device copy only after the server answered,
    and the addresses a visitor may try pass private mode on both sides.
*/
const { freePort } = require('./helpers/free-port');
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const ROOT = path.join(__dirname, '..');
const CONTENT = path.join(ROOT, 'tests', 'fixtures', 'engineering', 'content');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-eng-join-'));
const DB = path.join(tmp, 'test.db');
let proc, base;
let serverLog = '';

const call = async (method, p, cookie, body) => {
  const r = await fetch(`${base}${p}`, { method, headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const text = await r.text();
  let json = {};
  try {
    json = JSON.parse(text);
  } catch {}
  return { status: r.status, body: json };
};
function sql(stmt, ...args) {
  const { DatabaseSync } = require('node:sqlite');
  const db = new DatabaseSync(DB, { timeout: 10000 });
  try {
    return db.prepare(stmt).all(...args).map((r) => ({ ...r }));
  } finally {
    db.close();
  }
}
const stamp = Date.now().toString(36).slice(-6);
async function register(username) {
  const r = await fetch(`${base}/api/user/register`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username, email: `${username}@t.io`, password: 'secret123' }) });
  assert.equal(r.status, 200);
  return (r.headers.get('set-cookie') || '').split(';')[0];
}

test.before(async () => {
  const port = await freePort();
  base = `http://127.0.0.1:${port}`;
  proc = spawn(process.execPath, ['src/server.js'], {
    cwd: ROOT,
    env: { ...process.env, PORT: String(port), NODE_ENV: 'test', DB_PATH: DB, DISABLE_PUPPETEER: '1', DISABLE_SCRAPER: '1', ENG_CONTENT_DIR: CONTENT },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  proc.stdout.on('data', (d) => (serverLog += d));
  proc.stderr.on('data', (d) => (serverLog += d));
  for (let i = 0; i < 160; i++) {
    try {
      if ((await fetch(`${base}/api/health`)).ok) break;
    } catch {}
    if (proc.exitCode !== null) throw new Error(`server exited early: ${serverLog}`);
    await new Promise((r) => setTimeout(r, 250));
  }
});
test.after(async () => {
  if (!proc) return;
  const done = new Promise((r) => proc.once('exit', r));
  proc.kill('SIGKILL');
  await done;
  fs.rmSync(tmp, { recursive: true, force: true });
});

const AT = Date.now() - 60 * 60 * 1000;
/** A device copy as the player's device store keeps it (pages/engineering/player/store.ts). */
const earned = () => ({
  lessons: {
    '02-01': {
      version: 1,
      state: 'done',
      predictions: ['predict-1'],
      ai: ['ai-check'],
      check: 1,
      drills: ['d1'],
      doneAt: AT,
      predictionAnswers: { 'predict-1': 'b' },
      aiAnswers: { 'ai-check': 'b' },
      checks: [{ answers: { c1: 'a' }, score: 1, at: AT }],
      drillAnswers: [{ drill: 'd1', answer: 'A POST may change data.', at: AT }],
    },
  },
  placement: { '02-http': { tries: [{ answers: { q1: 'a', q2: 'b', q3: 'c' }, score: 1, passed: true, at: AT }] } },
});

test('joining needs an account', async () => {
  assert.equal((await call('POST', '/api/engineering/me/join', null, earned())).status, 401);
});

test('an earned copy joins: graded again, done once, and a second send adds nothing', async () => {
  const me = await register(`jo${stamp}`);
  const r = await call('POST', '/api/engineering/me/join', me, earned());
  assert.equal(r.status, 200);
  assert.deepEqual(r.body, { ok: true, joined: { lessons: 1, done: 1, placement: 1 } });
  const p = (await call('GET', '/api/engineering/progress', me)).body;
  assert.equal(p.lessons['02-01'].state, 'done');
  assert.equal(p.lessons['02-01'].doneAt, AT, 'the device time is kept when it is a plausible past moment');
  assert.equal(p.placement['02-http'].passed, true);
  const again = await call('POST', '/api/engineering/me/join', me, earned());
  assert.deepEqual(again.body.joined, { lessons: 0, done: 0, placement: 0 });
  const u = `jo${stamp}`;
  for (const t of ['eng_checks', 'eng_drills', 'eng_placement', 'eng_predictions', 'eng_ai_checks']) assert.equal(sql(`SELECT COUNT(*) AS n FROM ${t} WHERE user_id = ?`, u)[0].n, 1, t);
});

test('nothing is believed as sent: "done" without the work, bad options, unknown lessons and future times', async () => {
  const me = await register(`jf${stamp}`);
  const forged = {
    lessons: {
      '02-01': { state: 'done', doneAt: AT, predictionAnswers: { 'predict-1': 'z', 'no-step': 'a' }, aiAnswers: { 'ai-check': 'q' }, checks: [{ answers: { c9: 'a' }, at: AT }], drillAnswers: [{ drill: 'd9', answer: 'x', at: AT }] },
      '99-99': { state: 'done', predictionAnswers: { 'predict-1': 'b' } },
    },
    placement: { '02-http': { tries: [{ answers: { q1: 'a' }, passed: true, at: Date.now() + 1e9 }] }, 'no-module': { tries: [{ answers: { q1: 'a' } }] } },
  };
  const r = await call('POST', '/api/engineering/me/join', me, forged);
  assert.equal(r.status, 200);
  assert.deepEqual(r.body.joined, { lessons: 0, done: 0, placement: 1 });
  const p = (await call('GET', '/api/engineering/progress', me)).body;
  assert.equal(p.lessons['02-01'], undefined, 'no lesson was started from nothing');
  // the placement try was graded here (1 of 3 is a fail, whatever "passed" said), at a time no later than now
  assert.equal(p.placement['02-http'].passed, false);
  assert.ok(p.placement['02-http'].at <= Date.now());
});

test('the first answer already on the server stands', async () => {
  const me = await register(`js${stamp}`);
  await call('POST', '/api/engineering/lessons/02-01/predictions', me, { step: 'predict-1', option: 'a' });
  await call('POST', '/api/engineering/me/join', me, earned());
  const rows = sql('SELECT option FROM eng_predictions WHERE user_id = ?', `js${stamp}`);
  assert.deepEqual(rows.map((x) => x.option), ['a']);
  // the lesson is still earned (a prediction is in, right or wrong)
  assert.equal((await call('GET', '/api/engineering/progress', me)).body.lessons['02-01'].state, 'done');
});

test('the page joins once and clears the device copy only after the server answered', async () => {
  const { joinDeviceProgress, deviceCopy } = await import(pathToFileURL(path.join(ROOT, 'client/src/pages/engineering/player/join.ts')).href);
  const mem = (init) => {
    const m = new Map(Object.entries(init));
    return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k), m };
  };
  assert.equal(deviceCopy(mem({})), null);
  assert.equal(deviceCopy(mem({ 'eng.progress': JSON.stringify({ v: 1, lessons: {}, placement: {} }) })), null);
  const s = mem({ 'eng.progress': JSON.stringify({ v: 1, ...earned() }) });
  let sent = 0;
  const failing = await joinDeviceProgress(s, async () => {
    sent++;
    throw new Error('offline');
  }).catch((e) => e.message);
  assert.equal(failing, 'offline');
  assert.ok(s.m.has('eng.progress'), 'kept when the server did not answer');
  // two calls at once send once
  const post = async (body) => {
    sent++;
    assert.ok(body.lessons['02-01']);
    return { joined: { lessons: 1, done: 1, placement: 1 } };
  };
  const [a, b] = await Promise.all([joinDeviceProgress(s, post), joinDeviceProgress(s, post)]);
  assert.deepEqual(a, b);
  assert.equal(sent, 2);
  assert.ok(!s.m.has('eng.progress'), 'cleared once joined');
  assert.equal(await joinDeviceProgress(s, post), null, 'nothing left to join');
});

test('the addresses a visitor may try are the same on the page and the server', async () => {
  const { ENGINEERING_GUEST_PATH, guestAllowed } = await import(pathToFileURL(path.join(ROOT, 'client/src/pages/engineering/guest.ts')).href);
  const access = require('../src/authz/access');
  assert.equal(access.ENGINEERING_GUEST_PATH.source, ENGINEERING_GUEST_PATH.source);
  for (const p of ['/engineering', '/engineering/', '/engineering/labs', '/engineering/daily', '/engineering/00-00-words', '/engineering/00-01-enter'])
    assert.ok(guestAllowed(p) && access.isPublicPath(p), p);
  // the page's own private-mode screen lets the same addresses through
  assert.match(fs.readFileSync(path.join(ROOT, 'client/src/components/site/SiteGate.tsx'), 'utf8'), /\|\| guestAllowed\(pathname\)/);
  for (const p of ['/engineering/02-01-refresh-warning', '/engineering/02-http', '/engineering/interview', '/engineering-studio', '/engineering/labs/x', '/hub'])
    assert.ok(!guestAllowed(p) && !access.isPublicPath(p), p);
  // today's daily incident can be read without an account; answering it needs one (the route checks)
  assert.ok(access.isPublicPath('/api/engineering/daily'));
  assert.ok(!access.isPublicPath('/api/engineering/progress'));
});
