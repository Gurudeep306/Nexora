// Per-account sign-in throttle, username suggestions and signing in after a reset (docs/redesign/06 B1.7, B2, B5).
const { freePort } = require('./helpers/free-port');
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-throttle-'));
const DB = path.join(tmp, 'test.db');
let proc, base;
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
  const r = await fetch(`${base}${p}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: r.status, body: await r.json().catch(() => ({})), headers: r.headers };
};
const cookieOf = (r) => (r.headers.get('set-cookie') || '').split(';')[0];
async function signup(name) {
  const r = await call('POST', '/api/user/register', null, { username: name, email: `${name}@t.io`, password: PASS });
  assert.equal(r.status, 200, `register ${name}: ${JSON.stringify(r.body)}`);
  return { cookie: cookieOf(r), user: r.body.user };
}
function sql(stmt, ...args) {
  const { DatabaseSync } = require('node:sqlite');
  const db = new DatabaseSync(DB, { timeout: 10000 }); // wait for the server's write lock instead of failing
  try { return db.prepare(stmt).run(...args); } finally { db.close(); }
}

function rows(stmt, ...args) {
  const { DatabaseSync } = require('node:sqlite');
  const db = new DatabaseSync(DB, { timeout: 10000 });
  try { return db.prepare(stmt).all(...args); } finally { db.close(); }
}

const PASS = 'quiet meadow 9753';
const stamp = Date.now().toString(36).slice(-6);
const BOSS = `boss${stamp}`;
const AMY = `amy${stamp}`;
let boss;

test.before(async () => {
  const port = await freePort();
  base = `http://127.0.0.1:${port}`;
  proc = spawn(process.execPath, ['src/server.js'], {
    cwd: path.join(__dirname, '..'),
    env: { ...process.env, PORT: String(port), NODE_ENV: 'test', DB_PATH: DB, DISABLE_PUPPETEER: '1', DISABLE_SCRAPER: '1', PUBLIC_URL: 'https://example.test' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  proc.stdout.on('data', (d) => { serverLog += d; });
  proc.stderr.on('data', (d) => { serverLog += d; });
  await waitFor(`${base}/api/health`);
  boss = await signup(BOSS);
  await signup(AMY);
  sql("UPDATE users SET role='admin' WHERE username=?", BOSS);
});
test.after(async () => {
  if (!proc) return;
  const done = new Promise((r) => proc.once('exit', r));
  proc.kill('SIGKILL');
  await done;
  fs.rmSync(tmp, { recursive: true, force: true });
});

test('the wait starts after 5 failures and doubles to at most 15 minutes', () => {
  const { waitAfter } = require('../src/login-throttle');
  assert.deepEqual([1, 2, 3, 4].map(waitAfter), [0, 0, 0, 0]);
  assert.equal(waitAfter(5), 30_000);
  assert.equal(waitAfter(6), 60_000);
  assert.equal(waitAfter(7), 120_000);
  assert.equal(waitAfter(20), 15 * 60_000);
});

test('a made-up username is throttled exactly like a real one, with the same message', async () => {
  const ghost = `nobody${stamp}`;
  const answers = [];
  for (let i = 0; i < 5; i++) answers.push(await call('POST', '/api/user/login', null, { username: ghost, password: `wrong${i}guess` }));
  assert.deepEqual(answers.slice(0, 4).map((a) => a.status), [401, 401, 401, 401]);
  assert.equal(answers[0].body.error, "That username or password didn't match.");
  const fifth = answers[4];
  assert.equal(fifth.status, 429, 'the 5th failure starts the wait');
  assert.ok(fifth.body.retryAfter >= 29 && fifth.body.retryAfter <= 30, JSON.stringify(fifth.body));
  assert.equal(fifth.headers.get('retry-after'), String(fifth.body.retryAfter));
});

test('while a member waits, even the right password waits; a reset link still signs in and clears it', async () => {
  // Five failures already counted for Amy (seeded, so this file stays under the per-address limit).
  sql('CREATE TABLE IF NOT EXISTS login_fail (username TEXT PRIMARY KEY, count INTEGER NOT NULL, first_at INTEGER NOT NULL, until INTEGER NOT NULL DEFAULT 0)');
  sql('INSERT INTO login_fail(username, count, first_at, until) VALUES(?,?,?,?)', AMY.toLowerCase(), 5, Date.now(), Date.now() + 30_000);
  const blocked = await call('POST', '/api/user/login', null, { username: AMY, password: PASS });
  assert.equal(blocked.status, 429);
  assert.ok(blocked.body.retryAfter > 0);

  const link = await call('POST', `/api/admin/users/${AMY}/reset-link`, boss.cookie);
  assert.equal(link.status, 200, JSON.stringify(link.body));
  const token = link.body.link.split('/').pop();
  const done = await call('POST', '/api/user/reset', null, { token, password: 'a new long phrase 42' });
  assert.equal(done.status, 200, JSON.stringify(done.body));
  assert.equal(done.body.signedIn, true);
  assert.equal(done.body.username, AMY);
  assert.equal(done.body.user?.username, AMY);
  const cookie = cookieOf(done);
  assert.ok(cookie.startsWith('nx.sid='), 'the reset signs this device in');
  const me = await call('GET', '/api/auth/status', cookie);
  assert.equal(me.body.user?.username, AMY);
  assert.equal(rows('SELECT COUNT(*) AS n FROM login_fail WHERE username = ?', AMY.toLowerCase())[0].n, 0, 'the wait is cleared');

  assert.equal((await call('POST', '/api/user/login', null, { username: AMY, password: 'a new long phrase 42' })).status, 200);
});

test('a banned member who resets keeps the new password but is not signed in', async () => {
  const ban = await call('POST', `/api/admin/users/${AMY}/ban`, boss.cookie, { kind: 'ban', reason: 'testing' });
  assert.ok([200, 201].includes(ban.status), JSON.stringify(ban.body));
  const link = await call('POST', `/api/admin/users/${AMY}/reset-link`, boss.cookie);
  const token = link.body.link.split('/').pop();
  const done = await call('POST', '/api/user/reset', null, { token, password: 'another long phrase 7' });
  assert.equal(done.status, 200, JSON.stringify(done.body));
  assert.equal(done.body.signedIn, false);
  assert.equal(cookieOf(done).startsWith('nx.sid='), false);
});

test('a taken username comes with two free suggestions', async () => {
  const r = await call('GET', `/api/user/check-username?username=${AMY}`);
  assert.equal(r.status, 200);
  assert.equal(r.body.available, false);
  assert.equal(r.body.suggestions.length, 2);
  for (const s of r.body.suggestions) {
    assert.match(s, /^[a-zA-Z0-9_]{2,20}$/);
    assert.notEqual(s.toLowerCase(), AMY.toLowerCase());
    assert.equal((await call('GET', `/api/user/check-username?username=${s}`)).body.available, true);
  }
  const free = await call('GET', `/api/user/check-username?username=free${stamp}`);
  assert.equal(free.body.available, true);
  assert.equal(free.body.suggestions, undefined);
});
