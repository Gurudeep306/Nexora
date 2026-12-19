// Contest reminders (docs/redesign/04-practice-gate.md §2.5.1,
// src/routes/contest-reminders.js): the bell on an upcoming judge contest
// stores one row per member and contest; the job sends one push 30 minutes
// before the start, never twice, and never for a contest already under way.
process.env.DB_PATH = ':memory:';
const test = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const { freePort } = require('./helpers/free-port');
const { initDb, all, run } = require('../src/db');
const R = require('../src/routes/contest-reminders');

const HOUR = 3600_000;
let server, base;

test.before(async () => {
  await initDb();
  const app = express();
  app.use(express.json());
  // A stand-in for the session: the test names the member in a header.
  app.use((req, _res, next) => {
    const u = req.get('x-test-user');
    req.session = u ? { user: { username: u } } : {};
    next();
  });
  app.use(R.createContestRemindersRouter());
  const port = await freePort();
  base = `http://127.0.0.1:${port}`;
  await new Promise((r) => { server = app.listen(port, '127.0.0.1', r); });
});
test.after(() => new Promise((r) => server.close(r)));

const call = async (method, path, user, body) => {
  const r = await fetch(`${base}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(user ? { 'x-test-user': user } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: r.status, body: await r.json() };
};

test('the key is the platform and the start time, the same rule as the page', () => {
  assert.equal(R.contestKey('CodeChef', 1766500000000), 'codechef-1766500000000');
  assert.equal(R.contestKey('AtCoder', '1766500000000.4'), 'atcoder-1766500000000');
  assert.equal(R.contestKey('', 1), null);
  assert.equal(R.contestKey('codeforces', 'soon'), null);
});

test('a reminder needs a real, future contest whose key matches', () => {
  const now = Date.parse('2026-12-18T10:00:00Z');
  const start = now + 5 * HOUR;
  const key = R.contestKey('codeforces', start);
  const ok = R.reminderInput(key, { name: '  Round   990 ', platform: 'codeforces', startTime: start, url: 'https://codeforces.com/contest/990' }, now);
  assert.deepEqual(ok, { name: 'Round 990', platform: 'codeforces', startTime: start, url: 'https://codeforces.com/contest/990' });
  assert.match(R.reminderInput(key, { name: 'x', platform: 'codechef', startTime: start }, now).error, /can't be found/);
  assert.match(R.reminderInput('../etc', { name: 'x', platform: 'codeforces', startTime: start }, now).error, /can't be found/);
  const past = now - HOUR;
  assert.match(R.reminderInput(R.contestKey('codeforces', past), { name: 'x', platform: 'codeforces', startTime: past }, now).error, /already started/);
  const far = now + 120 * 24 * HOUR;
  assert.match(R.reminderInput(R.contestKey('codeforces', far), { name: 'x', platform: 'codeforces', startTime: far }, now).error, /90 days/);
  assert.match(R.reminderInput(key, { name: 'x', platform: 'codeforces', startTime: start, url: 'javascript:alert(1)' }, now).error, /link/);
});

test('signed out: the bell asks you to sign in', async () => {
  const r = await call('GET', '/api/contests/reminders');
  assert.equal(r.status, 401);
  assert.match(r.body.error, /Sign in to get reminders/);
});

test('set, list and clear a reminder; each member sees only their own', async () => {
  const start = Date.now() + 3 * HOUR;
  const key = R.contestKey('atcoder', start);
  const body = { name: 'AtCoder Beginner Contest 400', platform: 'atcoder', startTime: start, url: 'https://atcoder.jp/contests/abc400' };
  let r = await call('POST', `/api/contests/${key}/reminder`, 'amy', body);
  assert.equal(r.status, 200, JSON.stringify(r.body));
  assert.equal(r.body.on, true);
  // Setting it twice keeps one row.
  await call('POST', `/api/contests/${key}/reminder`, 'amy', body);
  r = await call('GET', '/api/contests/reminders', 'amy');
  assert.deepEqual(r.body.keys, [key]);
  r = await call('GET', '/api/contests/reminders', 'raj');
  assert.deepEqual(r.body.keys, []);
  r = await call('POST', `/api/contests/${key}/reminder`, 'amy', { ...body, startTime: start + 1 });
  assert.equal(r.status, 400);
  r = await call('DELETE', `/api/contests/${key}/reminder`, 'amy');
  assert.equal(r.body.on, false);
  r = await call('GET', '/api/contests/reminders', 'amy');
  assert.deepEqual(r.body.keys, []);
});

test('the job sends each due reminder once, 30 minutes before, and skips started contests', async () => {
  const now = Date.now();
  const soon = now + 20 * 60_000; // inside the 30-minute lead
  const later = now + 2 * HOUR; // not yet
  for (const [user, start, name] of [['amy', soon, 'Starts soon'], ['raj', later, 'Starts later'], ['raj', soon, 'Starts soon']]) {
    const r = await call('POST', `/api/contests/${R.contestKey('codeforces', start)}/reminder`, user, { name, platform: 'codeforces', startTime: start, url: 'https://codeforces.com/contests' });
    assert.equal(r.status, 200, JSON.stringify(r.body));
  }
  const sent = [];
  const send = (u, payload) => { sent.push([u, payload]); return 1; };
  assert.equal(await R.sendDue(send, now), 2);
  assert.deepEqual(sent.map(([u]) => u).sort(), ['amy', 'raj']);
  assert.equal(sent[0][1].title, 'Starts soon starts in 30 minutes');
  assert.equal(sent[0][1].url, 'https://codeforces.com/contests');
  // A minute later nothing repeats.
  assert.equal(await R.sendDue(send, now + 60_000), 0);
  // Two hours on, the later one is due; a failing push is not retried.
  const boom = () => Promise.reject(new Error('push down'));
  assert.equal(await R.sendDue(boom, later - 10 * 60_000), 1);
  assert.equal(await R.sendDue(send, later - 9 * 60_000), 0);
  const rows = await all('SELECT contest_key, sent_at FROM contest_reminders');
  assert.ok(rows.every((x) => x.sent_at != null));
  // A contest that began more than 5 minutes ago is never announced late
  // (say the server was down at its time).
  const t = Date.now();
  await run("INSERT INTO contest_reminders(username, contest_key, name, platform, url, start_ms, sent_at, created_at) VALUES('amy','codeforces-1000000000000','Old','codeforces','',?,NULL,?)", [t - 10 * 60_000, t]);
  assert.equal(await R.sendDue(send, t), 0);
});
