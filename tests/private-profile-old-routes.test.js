// A "Private profile" (Lane C3, src/routes/profile.js) also holds on the older profile routes in
// src/routes/social.js (LANES §4 ask): others get the locked showcase and no "last seen"; the member
// and staff still see everything.
const { freePort } = require('./helpers/free-port');
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-oldprofile-'));
const DB = path.join(tmp, 'test.db');
let proc, base;
let serverLog = '';
const stamp = Date.now().toString(36);
const ASHA = `as${stamp}`;
const BEN = `be${stamp}`;
const OWNER = `ow${stamp}`;
const c = {};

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
  return { status: r.status, body: await r.json().catch(() => ({})) };
};
async function register(name) {
  const r = await fetch(`${base}/api/user/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: name, email: `${name}@t.io`, password: 'quiet meadow 9753' }),
  });
  assert.equal(r.status, 200);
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
  const db = new DatabaseSync(DB, { timeout: 10000 });
  db.prepare('UPDATE users SET last_seen = ? WHERE username = ?').run(new Date().toISOString(), ASHA);
  db.close();
});
test.after(async () => {
  if (!proc) return;
  const done = new Promise((r) => proc.once('exit', r));
  proc.kill('SIGKILL');
  await done;
  fs.rmSync(tmp, { recursive: true, force: true });
});

test('public: others see the showcase and when the member was last here', async () => {
  const show = await call('GET', `/api/profiles/${ASHA}/showcase`, c.ben);
  assert.equal(show.status, 200);
  assert.notEqual(show.body.locked, true);
  assert.ok((await call('GET', `/api/profiles/${ASHA}`, c.ben)).body.profile.last_seen);
});

test('private: others and guests get the locked showcase and no last seen; the member and staff see all', async () => {
  assert.equal((await call('PUT', '/api/profile/privacy', c.asha, { private: true })).status, 200);
  for (const who of [c.ben, null]) {
    assert.deepEqual((await call('GET', `/api/profiles/${ASHA}/showcase`, who)).body, { ok: true, locked: true });
    const p = (await call('GET', `/api/profiles/${ASHA}`, who)).body.profile;
    assert.equal(p.last_seen, null);
    assert.equal(p.username, ASHA, 'the basics stay');
  }
  for (const who of [c.asha, c.owner]) {
    assert.notEqual((await call('GET', `/api/profiles/${ASHA}/showcase`, who)).body.locked, true);
    assert.ok((await call('GET', `/api/profiles/${ASHA}`, who)).body.profile.last_seen);
  }
  await call('PUT', '/api/profile/privacy', c.asha, { private: false });
  assert.notEqual((await call('GET', `/api/profiles/${ASHA}/showcase`, c.ben)).body.locked, true);
});
