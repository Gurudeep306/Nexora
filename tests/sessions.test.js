// Settings → Devices (docs/redesign/06 E3; src/routes/me.js, src/devices.js):
// a member sees only their own signed-in devices, named by a hash (never the
// session id); can't sign out someone else's; signing out others keeps this
// one; and the actions show in their security events.
const { freePort } = require('./helpers/free-port');
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { parseAgent, sessionKey } = require('../src/devices');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-sessions-'));
const DB = path.join(tmp, 'test.db');
let proc, base;
let serverLog = '';

const CHROME_WIN = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const SAFARI_IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1';
const FIREFOX_LINUX = 'Mozilla/5.0 (X11; Linux x86_64; rv:133.0) Gecko/20100101 Firefox/133.0';

async function waitFor(url) {
  for (let i = 0; i < 160; i++) {
    try { if ((await fetch(url)).ok) return; } catch {}
    if (proc && proc.exitCode !== null) throw new Error(`server exited early (${proc.exitCode}): ${serverLog}`);
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`server not ready within 40s: ${serverLog}`);
}
const call = async (method, p, cookie, body, ua = CHROME_WIN) => {
  const r = await fetch(`${base}${p}`, {
    method,
    headers: { 'Content-Type': 'application/json', 'User-Agent': ua, ...(cookie ? { Cookie: cookie } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: r.status, body: await r.json().catch(() => ({})), headers: r.headers };
};
const cookieOf = (r) => (r.headers.get('set-cookie') || '').split(';')[0];
const sidOf = (cookie) => decodeURIComponent(cookie.split('=')[1]).replace(/^s:/, '').split('.')[0];

const stamp = Date.now().toString(36).slice(-6);
const MIA = `smia${stamp}`;
const TOM = `stom${stamp}`;
const PASS = 'quiet meadow 9753';
const login = async (u, ua) => {
  const r = await call('POST', '/api/user/login', null, { username: u, password: PASS }, ua);
  assert.equal(r.status, 200, JSON.stringify(r.body));
  return cookieOf(r);
};
let desk, phone, laptop, tom;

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
  for (const u of [MIA, TOM]) {
    const r = await call('POST', '/api/user/register', null, { username: u, email: `${u}@t.io`, password: PASS });
    assert.equal(r.status, 200, JSON.stringify(r.body));
  }
  desk = await login(MIA, CHROME_WIN);
  phone = await login(MIA, SAFARI_IPHONE);
  laptop = await login(MIA, FIREFOX_LINUX);
  tom = await login(TOM, CHROME_WIN);
});
test.after(async () => {
  if (!proc) return;
  const done = new Promise((r) => proc.once('exit', r));
  proc.kill('SIGKILL');
  await done;
  fs.rmSync(tmp, { recursive: true, force: true });
});

test('device names come from the browser, with no extra package', () => {
  assert.deepEqual(parseAgent(CHROME_WIN), { browser: 'Chrome', os: 'Windows' });
  assert.deepEqual(parseAgent(SAFARI_IPHONE), { browser: 'Safari', os: 'iPhone' });
  assert.deepEqual(parseAgent(FIREFOX_LINUX), { browser: 'Firefox', os: 'Linux' });
  assert.deepEqual(parseAgent('Mozilla/5.0 (Windows NT 10.0) Chrome/131.0 Safari/537.36 Edg/131.0'), { browser: 'Edge', os: 'Windows' });
  assert.deepEqual(parseAgent(''), { browser: 'Unknown', os: 'Unknown' });
});

test('a member sees only their own devices, this one first, ids are hashes', async () => {
  const r = await call('GET', '/api/me/sessions', desk);
  assert.equal(r.status, 200, JSON.stringify(r.body));
  const list = r.body.sessions;
  assert.equal(list.length, 4, "Mia's three sign-ins plus the one from signing up, none of Tom's");
  assert.equal(list[0].current, true);
  assert.deepEqual([list[0].browser, list[0].os], ['Chrome', 'Windows']);
  assert.deepEqual(list.slice(1).map((s) => s.os).sort(), ['Linux', 'Windows', 'iPhone']);
  const sids = [desk, phone, laptop].map(sidOf);
  for (const s of list) {
    assert.match(s.id, /^[0-9a-f]{32}$/);
    assert.ok(!sids.includes(s.id), 'never the session id itself');
    assert.ok(s.created && s.lastSeen);
  }
  assert.equal(list[0].id, sessionKey(sidOf(desk)));
  assert.equal((await call('GET', '/api/me/sessions')).status, 401);
});

test("signing out one device; nobody can sign out someone else's", async () => {
  const phoneId = sessionKey(sidOf(phone));
  assert.equal((await call('DELETE', `/api/me/sessions/${phoneId}`, tom)).status, 404, "Tom can't touch Mia's phone");
  assert.equal((await call('GET', '/api/me/sessions', phone)).status, 200, 'still signed in');
  const r = await call('DELETE', `/api/me/sessions/${phoneId}`, desk);
  assert.equal(r.status, 200);
  assert.equal(r.body.current, false);
  assert.equal((await call('GET', '/api/me/sessions', phone)).status, 401, 'the phone is signed out');
  assert.equal((await call('GET', '/api/me/sessions', desk)).body.sessions.length, 3);
});

test('sign out of other devices keeps this one', async () => {
  const r = await call('POST', '/api/me/sessions/signout-others', desk);
  assert.equal(r.status, 200);
  assert.equal(r.body.signedOut, 2, 'the laptop and the sign-up session');
  assert.equal((await call('GET', '/api/me/sessions', laptop)).status, 401);
  const left = (await call('GET', '/api/me/sessions', desk)).body.sessions;
  assert.equal(left.length, 1);
  assert.equal(left[0].current, true);
  assert.equal((await call('GET', '/api/me/sessions', tom)).body.sessions.length, 2, "Tom's devices are untouched");
});

test('security events list what happened, without staff names', async () => {
  const r = await call('GET', '/api/me/security-events', desk);
  assert.equal(r.status, 200);
  const actions = r.body.events.map((e) => e.action);
  assert.deepEqual(actions, ['session.signout_others', 'session.signout']);
  assert.equal(r.body.events[1].device, 'Safari on iPhone');
  assert.equal(r.body.events[0].count, 2);
  assert.ok(r.body.events.every((e) => e.by === 'you'));
  assert.deepEqual((await call('GET', '/api/me/security-events', tom)).body.events, []);
});
