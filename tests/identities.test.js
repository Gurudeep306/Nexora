// Connected sign-in (docs/redesign/06 E3, src/identities.js, src/routes/identities.js and
// /auth/google/link in src/server.js): one identity signs in to one account, a member can connect
// Google as well as their password, and disconnecting never removes the last way in.
process.env.DB_PATH = ':memory:';
process.env.NODE_ENV = 'test';
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { freePort } = require('./helpers/free-port');
const { initDb, run } = require('../src/db');
const ids = require('../src/identities');

const user = (username, extra = {}) =>
  run('INSERT INTO users(username, created_at, auth_provider, provider_id, password_hash, email) VALUES(?,?,?,?,?,?)', [
    username,
    Date.now(),
    extra.provider || 'manual',
    extra.providerId || null,
    extra.password ? 'salt:hash' : null,
    extra.email || null,
  ]);

test.before(async () => {
  await initDb();
  await ids.init();
  await run('CREATE TABLE IF NOT EXISTS passkeys (id TEXT PRIMARY KEY, username TEXT NOT NULL)').catch(() => {});
  await user('pw_amy', { password: true });
  await user('g_ben', { provider: 'google', providerId: 'g-ben', email: 'ben@example.test' });
  await user('gh_cat', { provider: 'github', providerId: '77' });
});

test('a password member connects Google, and Google then signs in to them', async () => {
  assert.equal(await ids.findLinked('google', 'g-amy'), null);
  const list = await ids.link('pw_amy', 'google', 'g-amy', 'amy@example.test');
  assert.deepEqual(list, [{ provider: 'google', name: 'Google', email: 'amy@example.test', primary: false }]);
  assert.equal((await ids.findLinked('google', 'g-amy')).username, 'pw_amy');
  assert.equal(await ids.waysIn('pw_amy'), 2);
  // Connecting the same one again changes nothing.
  assert.equal((await ids.link('pw_amy', 'google', 'g-amy')).length, 1);
});

test('one identity signs in to one account', async () => {
  await assert.rejects(ids.link('pw_amy', 'google', 'g-ben'), (e) => e.status === 409 && /another NexoraGuru account/.test(e.message));
  await assert.rejects(ids.link('g_ben', 'google', 'g-amy'), (e) => e.status === 409);
  await assert.rejects(ids.link('pw_amy', 'google', 'g-other'), (e) => e.status === 409 && /Disconnect it first/.test(e.message));
  await assert.rejects(ids.link('pw_amy', 'twitter', 'x'), (e) => e.status === 400);
});

test('a first provider is listed and found as before', async () => {
  assert.equal((await ids.findLinked('google', 'g-ben')).username, 'g_ben');
  assert.deepEqual(await ids.listFor('g_ben'), [{ provider: 'google', name: 'Google', email: 'ben@example.test', primary: true }]);
});

test('disconnecting the last way in is refused; with another way it works', async () => {
  await assert.rejects(ids.unlink('g_ben', 'google'), (e) => e.status === 409 && e.message === 'Add a password or passkey first.');
  await assert.rejects(ids.unlink('gh_cat', 'github'), (e) => e.status === 409);
  // Cat connects Google too: now GitHub (the first provider) can go.
  await ids.link('gh_cat', 'google', 'g-cat');
  await ids.unlink('gh_cat', 'github');
  assert.equal(await ids.findLinked('github', '77'), null);
  assert.deepEqual((await ids.listFor('gh_cat')).map((x) => x.provider), ['google']);
  // A passkey counts as a way in.
  await run("INSERT INTO passkeys(id, username) VALUES('pk1', 'g_ben')").catch(async () => {
    await run("INSERT INTO passkeys(id, username, public_key, created_at) VALUES('pk1', 'g_ben', x'00', 0)");
  });
  await ids.unlink('g_ben', 'google');
  assert.deepEqual(await ids.listFor('g_ben'), []);
  await assert.rejects(ids.unlink('g_ben', 'google'), (e) => e.status === 404);
  // Amy keeps her password, so Google can go.
  await ids.unlink('pw_amy', 'google');
  assert.equal(await ids.findLinked('google', 'g-amy'), null);
});

test("Google's answer: the code is swapped once and the account read", async () => {
  const calls = [];
  const fake = async (url, init) => {
    calls.push({ url, init });
    if (url.includes('/token')) return { ok: true, json: async () => ({ access_token: 'tok' }) };
    return { ok: true, json: async () => ({ sub: '1234', email: 'dee@example.test', email_verified: true }) };
  };
  const g = await ids.googleIdentity({ code: 'c', clientId: 'id', clientSecret: 's', redirectUri: 'https://x.test/auth/google/callback' }, fake);
  assert.deepEqual(g, { providerId: '1234', email: 'dee@example.test' });
  assert.match(calls[0].init.body, /grant_type=authorization_code/);
  assert.equal(calls[1].init.headers.Authorization, 'Bearer tok');
  const refused = async () => ({ ok: false, json: async () => ({ error: 'invalid_grant' }) });
  await assert.rejects(ids.googleIdentity({ code: 'c', clientId: 'id', clientSecret: 's', redirectUri: 'r' }, refused), /did not confirm/);
  const url = new URL(ids.googleAuthorizeUrl({ clientId: 'id', redirectUri: 'https://x.test/auth/google/callback', state: 'abc' }));
  assert.equal(url.host, 'accounts.google.com');
  assert.equal(url.searchParams.get('state'), 'abc');
  assert.equal(url.searchParams.get('redirect_uri'), 'https://x.test/auth/google/callback');
});

test('the routes: connect starts at Google with our state, the list, and the last way in kept', async (t) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-ids-'));
  const port = await freePort();
  const base = `http://127.0.0.1:${port}`;
  let log = '';
  const proc = spawn(process.execPath, ['src/server.js'], {
    cwd: path.join(__dirname, '..'),
    env: { ...process.env, PORT: String(port), NODE_ENV: 'test', DB_PATH: path.join(tmp, 'test.db'), TURSO_DATABASE_URL: '', TURSO_AUTH_TOKEN: '', DISABLE_PUPPETEER: '1', DISABLE_SCRAPER: '1', GOOGLE_CLIENT_ID: 'test-client', GOOGLE_CLIENT_SECRET: 'test-secret', API_URL: base, PUBLIC_URL: base },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  proc.stdout.on('data', (d) => (log += d));
  proc.stderr.on('data', (d) => (log += d));
  t.after(async () => {
    const done = new Promise((r) => proc.once('exit', r));
    proc.kill('SIGKILL');
    await done;
    fs.rmSync(tmp, { recursive: true, force: true });
  });
  for (let i = 0; ; i++) {
    try { if ((await fetch(`${base}/api/health`)).ok) break; } catch {}
    if (proc.exitCode !== null || i > 160) throw new Error(`server not ready: ${log}`);
    await new Promise((r) => setTimeout(r, 250));
  }
  const name = `idr${Date.now().toString(36).slice(-6)}`;
  const reg = await fetch(`${base}/api/user/register`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: name, password: 'quiet meadow 9753' }) });
  assert.equal(reg.status, 200, await reg.clone().text());
  const cookie = reg.headers.get('set-cookie').split(';')[0];
  const go = (p, init = {}) => fetch(`${base}${p}`, { redirect: 'manual', ...init, headers: { Cookie: cookie, Origin: base, ...(init.headers || {}) } });

  // Signed out: sign in first.
  const out = await fetch(`${base}/auth/google/link`, { redirect: 'manual' });
  assert.equal(out.status, 302);
  assert.match(out.headers.get('location'), /auth_error=signin_first/);

  // Signed in: off to Google with our state and the registered callback.
  const start = await go('/auth/google/link');
  assert.equal(start.status, 302);
  const to = new URL(start.headers.get('location'));
  assert.equal(to.host, 'accounts.google.com');
  assert.equal(to.searchParams.get('redirect_uri'), `${base}/auth/google/callback`);
  const state = to.searchParams.get('state');
  assert.match(state, /^[0-9a-f]{32}$/);

  // Google says no: back to settings, still signed in, nothing connected.
  const denied = await go(`/auth/google/callback?state=${state}&error=access_denied`);
  assert.equal(denied.status, 302);
  assert.match(denied.headers.get('location'), /\/settings\?tab=account&link_error=denied/);
  // The state works once.
  const again = await go(`/auth/google/callback?state=${state}&code=abc`);
  assert.doesNotMatch(again.headers.get('location') || '', /linked=google/);

  const list = await (await go('/api/account/identities')).json();
  assert.equal(list.ok, true);
  assert.deepEqual(list.identities, []);
  assert.equal(list.ways, 1);
  assert.deepEqual(list.available, { google: true, github: false });
  const del = await go('/api/account/identities/google', { method: 'DELETE' });
  assert.equal(del.status, 404);
  assert.equal((await fetch(`${base}/api/account/identities`)).status, 401);
});
