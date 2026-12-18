// Changing the account's email (docs/redesign/06 E2, src/email-change.js): the
// current password is checked, a bad, unchanged or taken address is refused,
// with email off the change is immediate, and a confirmation link works once,
// expires, refuses an address taken meanwhile, and passes private mode.
const { freePort } = require('./helpers/free-port');
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-reset-'));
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
function sql(stmt, ...args) {
  const { DatabaseSync } = require('node:sqlite');
  const db = new DatabaseSync(DB, { timeout: 10000 });
  try { return db.prepare(stmt).all(...args); } finally { db.close(); }
}

const crypto = require('node:crypto');
const stamp = Date.now().toString(36).slice(-6);
const A = `emA${stamp}`;
const B = `emB${stamp}`;
let a, b;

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
  const ra = await call('POST', '/api/user/register', null, { username: A, email: `${A}@t.io`, password: 'secret123' });
  const rb = await call('POST', '/api/user/register', null, { username: B, email: `${B}@t.io`, password: 'secret456' });
  assert.equal(ra.status, 200);
  assert.equal(rb.status, 200);
  a = cookieOf(ra);
  b = cookieOf(rb);
});
test.after(async () => {
  if (!proc) return;
  const done = new Promise((r) => proc.once('exit', r));
  proc.kill('SIGKILL');
  await done;
  fs.rmSync(tmp, { recursive: true, force: true });
});

const emailOf = (u) => sql('SELECT email FROM users WHERE username = ?', u)[0]?.email;
/** A waiting change written as the server would, so the link can be opened here. */
function pending(username, email, { ttl = 3600e3 } = {}) {
  const token = crypto.randomBytes(32).toString('base64url');
  const hash = crypto.createHash('sha256').update(token).digest('hex');
  sql('INSERT INTO email_changes(token_hash, username, email, created_at, expires_at) VALUES(?,?,?,?,?)', hash, username, email, Date.now(), Date.now() + ttl);
  return token;
}
const open = (token, cookie) => fetch(`${base}/api/user/email/confirm/${token}`, { redirect: 'manual', headers: cookie ? { Cookie: cookie } : {} });

test('signed out, nothing changes', async () => {
  assert.equal((await call('POST', '/api/user/email', null, { email: 'x@y.io', currentPassword: 'secret123' })).status, 401);
  assert.equal((await call('GET', '/api/user/email', null)).status, 401);
});

test('the current password, a real address, a new one, and nobody else\'s', async () => {
  assert.equal((await call('POST', '/api/user/email', a, { email: 'new@t.io' })).status, 401);
  assert.equal((await call('POST', '/api/user/email', a, { email: 'new@t.io', currentPassword: 'wrong-one' })).status, 401);
  assert.equal((await call('POST', '/api/user/email', a, { email: 'not an email', currentPassword: 'secret123' })).status, 400);
  assert.equal((await call('POST', '/api/user/email', a, { email: `${A}@T.io`, currentPassword: 'secret123' })).status, 400);
  const taken = await call('POST', '/api/user/email', a, { email: `${B.toUpperCase()}@t.io`, currentPassword: 'secret123' });
  assert.equal(taken.status, 409);
  assert.equal(emailOf(A), `${A}@t.io`);
});

test('with email off the change is immediate, and the address is stored trimmed in lower case', async () => {
  const r = await call('POST', '/api/user/email', a, { email: '  Fresh.Start@Example.IN ', currentPassword: 'secret123' });
  assert.equal(r.status, 200);
  assert.equal(r.body.email, 'fresh.start@example.in');
  assert.equal(r.body.pending, null);
  assert.equal(emailOf(A), 'fresh.start@example.in');
  const me = await call('GET', '/api/user/email', a);
  assert.deepEqual([me.body.email, me.body.pending, me.body.emailOn, me.body.hasPassword], ['fresh.start@example.in', null, false, true]);
});

test('a confirmation link works once, on any device', async () => {
  const token = pending(B, 'b.new@t.io');
  assert.deepEqual((await call('GET', '/api/user/email', b)).body.pending.email, 'b.new@t.io');
  const r = await open(token, null);
  assert.equal(r.status, 302);
  assert.equal(r.headers.get('location'), '/settings/profile?email=changed');
  assert.equal(emailOf(B), 'b.new@t.io');
  const again = await open(token, null);
  assert.equal(again.headers.get('location'), '/settings/profile?email=expired');
  assert.equal((await call('GET', '/api/user/email', b)).body.pending, null);
});

test('an expired link, a cancelled one, a made-up one, and an address taken meanwhile', async () => {
  const old = pending(B, 'late@t.io', { ttl: -1000 });
  assert.equal((await open(old)).headers.get('location'), '/settings/profile?email=expired');
  const cancelled = pending(B, 'never@t.io');
  assert.equal((await call('DELETE', '/api/user/email/pending', b)).status, 200);
  assert.equal((await open(cancelled)).headers.get('location'), '/settings/profile?email=expired');
  assert.equal((await open('z'.repeat(43))).headers.get('location'), '/settings/profile?email=expired');
  const clash = pending(B, 'fresh.start@example.in');
  assert.equal((await open(clash)).headers.get('location'), '/settings/profile?email=taken');
  assert.equal(emailOf(B), 'b.new@t.io');
});

test('the confirmation link passes private mode; asking for a change does not', () => {
  const { isPublicPath } = require('../src/authz/access');
  assert.equal(isPublicPath('/api/user/email/confirm/' + 'a'.repeat(43)), true);
  assert.equal(isPublicPath('/api/user/email/confirm/short'), false);
  assert.equal(isPublicPath('/api/user/email'), false);
});

test('the emails carry the link and mask the new address for the old one', () => {
  const { confirmEmailEmail, emailChangedEmail } = require('../src/email');
  const { maskEmail } = require('../src/email-change');
  const c = confirmEmailEmail({ username: '<i>amy</i>', email: 'amy@t.io', link: 'https://example.test/api/user/email/confirm/abc', hours: 24 });
  assert.match(c.subject, /Confirm your new NexoraGuru email/);
  assert.ok(c.html.includes('https://example.test/api/user/email/confirm/abc'));
  assert.ok(!c.html.includes('<i>amy</i>'));
  assert.equal(maskEmail('amy.sharma@gmail.com'), 'a•••@gmail.com');
  const n = emailChangedEmail({ username: 'amy', masked: maskEmail('amy@t.io') });
  assert.ok(n.text.includes('a•••@t.io'));
});

test('Settings → Profile offers Change email… and Show points and level', () => {
  const page = fs.readFileSync(path.join(__dirname, '..', 'client', 'src', 'pages', 'settings', 'ProfilePage.tsx'), 'utf8');
  assert.match(page, /'\/api\/user\/email'/);
  assert.match(page, /'\/api\/user\/email\/pending'/);
  assert.match(page, /Change email…/);
  assert.match(page, /save\(\{ showPoints: v \? '1' : '0' \}\)/);
  // Every way back from the link has words.
  for (const k of ['changed', 'expired', 'taken']) assert.ok(page.includes(`${k}: [`), k);
});
