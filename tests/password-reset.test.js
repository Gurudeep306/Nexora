// Forgot password: the request never reveals whether an account exists, says
// plainly when email is not set up, a staff-made link works exactly once,
// sets the new password, signs other devices out, and the email key is never
// sent back to a browser.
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

const stamp = Date.now().toString(36).slice(-6);
const ADMIN = `rboss${stamp}`;
const MEMBER = `rmem${stamp}`;
let admin, member;

test.before(async () => {
  const port = await freePort();
  base = `http://127.0.0.1:${port}`;
  proc = spawn(process.execPath, ['src/server.js'], {
    cwd: path.join(__dirname, '..'),
    env: { ...process.env, PORT: String(port), NODE_ENV: 'test', DB_PATH: DB, DISABLE_PUPPETEER: '1', DISABLE_SCRAPER: '1', PUBLIC_URL: 'https://example.test', OWNER_USERNAME: ADMIN },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  proc.stdout.on('data', (d) => { serverLog += d; });
  proc.stderr.on('data', (d) => { serverLog += d; });
  await waitFor(`${base}/api/health`);
  const a = await call('POST', '/api/user/register', null, { username: ADMIN, email: `${ADMIN}@t.io`, password: 'secret123' });
  const m = await call('POST', '/api/user/register', null, { username: MEMBER, email: `${MEMBER}@t.io`, password: 'oldpass1' });
  assert.equal(a.status, 200);
  assert.equal(m.status, 200);
  admin = cookieOf(a);
  member = cookieOf(m);
});
test.after(async () => {
  if (!proc) return;
  const done = new Promise((r) => proc.once('exit', r));
  proc.kill('SIGKILL');
  await done;
  fs.rmSync(tmp, { recursive: true, force: true });
});

test('asking for a link: same answer for real and unknown accounts, honest when email is off', async () => {
  const real = await call('POST', '/api/user/forgot', null, { login: MEMBER });
  const ghost = await call('POST', '/api/user/forgot', null, { login: 'nobody_here_at_all' });
  assert.equal(real.status, 200);
  assert.deepEqual(real.body, ghost.body);
  assert.equal(real.body.email, false, 'no provider set up yet');
  assert.equal((await call('POST', '/api/user/forgot', null, {})).status, 400);
});

test('a staff-made link resets the password once and signs other devices out', async () => {
  const made = await call('POST', `/api/admin/users/${MEMBER}/reset-link`, admin);
  assert.equal(made.status, 200, JSON.stringify(made.body));
  assert.match(made.body.link, /^https:\/\/example\.test\/reset\/[A-Za-z0-9_-]{40,64}$/, 'link uses the site address, not the Host header');
  const token = made.body.link.split('/').pop();
  assert.equal(sql('SELECT COUNT(*) AS n FROM password_resets WHERE token_hash = ?', token)[0].n, 0, 'the raw token is never stored');

  const check = await call('GET', `/api/user/reset/${token}`);
  assert.equal(check.body.valid, true);
  assert.equal(check.body.username, MEMBER);

  assert.equal((await call('POST', '/api/user/reset', null, { token, password: '123' })).status, 400, 'too short');
  const done = await call('POST', '/api/user/reset', null, { token, password: 'newpass9' });
  assert.equal(done.status, 200, JSON.stringify(done.body));

  assert.equal((await call('POST', '/api/user/reset', null, { token, password: 'another9' })).status, 400, 'works once');
  assert.equal((await call('GET', `/api/user/reset/${token}`)).body.valid, false);

  assert.equal((await call('POST', '/api/user/login', null, { username: MEMBER, password: 'oldpass1' })).status, 401);
  assert.equal((await call('POST', '/api/user/login', null, { username: MEMBER, password: 'newpass9' })).status, 200);
  const me = await call('GET', '/api/auth/status', member);
  assert.ok(!me.body.user, 'the old session was signed out');
});

test('a newer link retires the older one; junk tokens are refused', async () => {
  const first = (await call('POST', `/api/admin/users/${MEMBER}/reset-link`, admin)).body.link.split('/').pop();
  const second = (await call('POST', `/api/admin/users/${MEMBER}/reset-link`, admin)).body.link.split('/').pop();
  assert.equal((await call('GET', `/api/user/reset/${first}`)).body.valid, false);
  assert.equal((await call('GET', `/api/user/reset/${second}`)).body.valid, true);
  assert.equal((await call('GET', '/api/user/reset/short')).body.valid, false);
  assert.equal((await call('POST', '/api/user/reset', null, { token: 'x'.repeat(43), password: 'whatever1' })).status, 400);
});

test('members cannot make links for others', async () => {
  const fresh = await call('POST', '/api/user/login', null, { username: MEMBER, password: 'newpass9' });
  const r = await call('POST', `/api/admin/users/${ADMIN}/reset-link`, cookieOf(fresh));
  assert.ok(r.status === 403 || r.status === 404, `got ${r.status}`);
});

test('email settings: the key is sealed and never returned', async () => {
  const bad = await call('PUT', '/api/admin/site/email', admin, { provider: 'brevo', fromEmail: 'not-an-address', apiKey: 'k' });
  assert.equal(bad.status, 400);
  const ok = await call('PUT', '/api/admin/site/email', admin, { provider: 'brevo', fromEmail: 'hello@example.test', fromName: 'NexoraGuru', apiKey: 'xkeysib-test-1234WXYZ' });
  assert.equal(ok.status, 200, JSON.stringify(ok.body));
  assert.equal(ok.body.email.configured, true);
  assert.equal(ok.body.email.keyLast4, 'WXYZ');
  assert.ok(!JSON.stringify(ok.body).includes('xkeysib-test'), 'no key in the reply');
  const stored = sql("SELECT value FROM site_settings WHERE key='email_config'")[0].value;
  assert.ok(!stored.includes('xkeysib-test'), 'key sealed at rest');
  // Now a request says email is on (the send itself is not attempted for an unknown name).
  assert.equal((await call('POST', '/api/user/forgot', null, { login: 'nobody_here_at_all' })).body.email, true);
  // Turning it off clears the key.
  const off = await call('PUT', '/api/admin/site/email', admin, { provider: '' });
  assert.equal(off.body.email.configured, false);
  assert.equal(off.body.email.keyLast4, '');
});

test('reset pages and endpoints pass private mode', async () => {
  const { isPublicPath } = require('../src/authz/access');
  if (typeof isPublicPath !== 'function') return;
  assert.equal(isPublicPath('/reset/' + 'a'.repeat(43)), true);
  assert.equal(isPublicPath('/api/user/forgot'), true);
  assert.equal(isPublicPath('/api/user/reset'), true);
  assert.equal(isPublicPath('/api/user/reset/' + 'a'.repeat(43)), true);
  assert.equal(isPublicPath('/reset/short'), false);
});
