// Passkeys (src/routes/passkeys.js): add one while signed in, sign in with it, list, rename and
// remove it. Checked with a software authenticator, so SimpleWebAuthn's real checks run: a wrong
// origin, a reused challenge and a counter that goes backwards are refused, a suspended member
// cannot sign in by passkey, and the last way in cannot be removed.
const { freePort } = require('./helpers/free-port');
const { SoftAuthenticator } = require('./helpers/soft-authenticator');
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-passkeys-'));
const DB = path.join(tmp, 'test.db');
const SITE = 'https://example.test';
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
    headers: { 'Content-Type': 'application/json', Origin: base, ...(cookie ? { Cookie: cookie } : {}) },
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
const OWNER = `pkboss${stamp}`;
const MEMBER = `pkmem${stamp}`;
const PASSWORD = 'quiet river 1234';
let owner, member;

test.before(async () => {
  const port = await freePort();
  base = `http://127.0.0.1:${port}`;
  proc = spawn(process.execPath, ['src/server.js'], {
    cwd: path.join(__dirname, '..'),
    env: { ...process.env, PORT: String(port), NODE_ENV: 'test', DB_PATH: DB, DISABLE_PUPPETEER: '1', DISABLE_SCRAPER: '1', PUBLIC_URL: SITE, OWNER_USERNAME: OWNER },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  proc.stdout.on('data', (d) => { serverLog += d; });
  proc.stderr.on('data', (d) => { serverLog += d; });
  await waitFor(`${base}/api/health`);
  const a = await call('POST', '/api/user/register', null, { username: OWNER, password: PASSWORD });
  const m = await call('POST', '/api/user/register', null, { username: MEMBER, password: PASSWORD });
  assert.equal(a.status, 200);
  assert.equal(m.status, 200);
  owner = cookieOf(a);
  member = cookieOf(m);
});

test.after(() => {
  proc?.kill('SIGKILL');
  fs.rmSync(tmp, { recursive: true, force: true });
});

const auth = new SoftAuthenticator({ rpID: 'example.test', origin: SITE });

/** Sign-in options and their session cookie (the challenge lives in that session). */
async function loginOptions() {
  const r = await call('POST', '/api/passkeys/login/options');
  assert.equal(r.status, 200);
  assert.ok(r.body.options.challenge, 'options carry a challenge');
  assert.equal(r.body.options.rpId, 'example.test', 'the relying party is PUBLIC_URL, not the Host header');
  return { options: r.body.options, cookie: cookieOf(r) };
}

test('a member adds a passkey, then signs in with it', async () => {
  const o = await call('POST', '/api/passkeys/register/options', member);
  assert.equal(o.status, 200);
  assert.equal(o.body.options.authenticatorSelection.residentKey, 'required');
  const v = await call('POST', '/api/passkeys/register/verify', member, { response: auth.create(o.body.options) });
  assert.equal(v.status, 200, JSON.stringify(v.body));

  const list = await call('GET', '/api/me/passkeys', member);
  assert.equal(list.body.passkeys.length, 1);

  const { options, cookie } = await loginOptions();
  const s = await call('POST', '/api/passkeys/login/verify', cookie, { response: auth.get(options) });
  assert.equal(s.status, 200, JSON.stringify(s.body));
  assert.equal(s.body.user.username, MEMBER);
  const me = await call('GET', '/api/auth/status', cookieOf(s));
  assert.equal(me.body.user?.username, MEMBER, 'the new session is signed in');
});

test('adding needs a sign-in; a passkey cannot be added twice', async () => {
  assert.equal((await call('POST', '/api/passkeys/register/options')).status, 401);
  const o = await call('POST', '/api/passkeys/register/options', member);
  assert.ok(o.body.options.excludeCredentials.length >= 1, 'existing passkeys are excluded');
});

test('a wrong origin, a reused challenge and a counter going backwards are refused', async () => {
  let { options, cookie } = await loginOptions();
  assert.equal((await call('POST', '/api/passkeys/login/verify', cookie, { response: auth.get(options, { origin: 'https://evil.test' }) })).status, 400, 'wrong origin');

  ({ options, cookie } = await loginOptions());
  const first = await call('POST', '/api/passkeys/login/verify', cookie, { response: auth.get(options) });
  assert.equal(first.status, 200);
  assert.equal((await call('POST', '/api/passkeys/login/verify', cookie, { response: auth.get(options) })).status, 400, 'a challenge works once');

  ({ options, cookie } = await loginOptions());
  assert.equal((await call('POST', '/api/passkeys/login/verify', cookie, { response: auth.get(options, { counter: 1 }) })).status, 400, 'counter went backwards');
});

test('an unknown passkey says so', async () => {
  const stranger = new SoftAuthenticator({ rpID: 'example.test', origin: SITE });
  const { options, cookie } = await loginOptions();
  const r = await call('POST', '/api/passkeys/login/verify', cookie, { response: stranger.get(options) });
  assert.equal(r.status, 404);
  assert.equal(r.body.unknownCredential, true);
});

test('a suspended member cannot sign in by passkey', async () => {
  const sus = await call('POST', `/api/admin/users/${MEMBER}/ban`, owner, { kind: 'suspend', reason: 'cool off', hours: 24 });
  assert.equal(sus.status, 200, JSON.stringify(sus.body));
  const { options, cookie } = await loginOptions();
  // (counter well ahead: the test before left the authenticator's counter behind on purpose)
  const r = await call('POST', '/api/passkeys/login/verify', cookie, { response: auth.get(options, { counter: 100 }) });
  assert.equal(r.status, 403);
  assert.equal((await call('POST', `/api/admin/users/${MEMBER}/unban`, owner, {})).status, 200);
  // The suspension signed the member out everywhere: sign in again for the next test.
  const back = await call('POST', '/api/user/login', null, { username: MEMBER, password: PASSWORD });
  assert.equal(back.status, 200);
  member = cookieOf(back);
});

test('rename, and the last way in cannot be removed', async () => {
  const [pk] = (await call('GET', '/api/me/passkeys', member)).body.passkeys;
  assert.equal((await call('PATCH', `/api/me/passkeys/${pk.id}`, member, { name: 'My laptop' })).status, 200);
  assert.equal((await call('GET', '/api/me/passkeys', member)).body.passkeys[0].name, 'My laptop');
  assert.equal((await call('DELETE', `/api/me/passkeys/${pk.id}`, owner)).status, 404, 'only its owner can remove it');

  // Without a password (and no other passkey) this passkey is the only way in: it stays.
  const [{ password_hash: hash }] = sql('SELECT password_hash FROM users WHERE username=?', MEMBER);
  sql('UPDATE users SET password_hash=NULL WHERE username=?', MEMBER);
  const last = await call('DELETE', `/api/me/passkeys/${pk.id}`, member);
  assert.equal(last.status, 409);
  assert.equal(last.body.lastWayIn, true);
  sql('UPDATE users SET password_hash=? WHERE username=?', hash, MEMBER);

  // With a password the passkey can go.
  assert.equal((await call('DELETE', `/api/me/passkeys/${pk.id}`, member)).status, 200);
  assert.equal((await call('GET', '/api/me/passkeys', member)).body.passkeys.length, 0);
});
