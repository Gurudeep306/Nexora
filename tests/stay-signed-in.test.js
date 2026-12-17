// "Stay signed in on this computer" (docs/redesign/06 O10, B): ticked or left
// out keeps the 7-day cookie; unticked gives a cookie with no expiry, which
// the browser drops when it closes, and that choice holds on later answers.
// Too many tries answer 429 with how many seconds to wait.
const { freePort } = require('./helpers/free-port');
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-stay-'));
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
const call = async (method, p, cookie, body, type = 'application/json') => {
  const r = await fetch(`${base}${p}`, {
    method,
    headers: { 'Content-Type': type, ...(cookie ? { Cookie: cookie } : {}) },
    body: body == null ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
  });
  return { status: r.status, body: await r.json().catch(() => ({})), headers: r.headers };
};
const sid = (r) => (r.headers.get('set-cookie') || '').split(';')[0];
const attrs = (r) => (r.headers.get('set-cookie') || '').toLowerCase();
const stamp = Date.now().toString(36).slice(-6);
const U = `stay${stamp}`;
const PW = 'quiet meadow 9753';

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
  const r = await call('POST', '/api/user/register', null, { username: U, email: `${U}@t.io`, password: PW });
  assert.equal(r.status, 200, JSON.stringify(r.body));
});
test.after(async () => {
  if (!proc) return;
  const done = new Promise((r) => proc.once('exit', r));
  proc.kill('SIGKILL');
  await done;
  fs.rmSync(tmp, { recursive: true, force: true });
});

test('ticked, or not sent: the cookie lasts 7 days', async () => {
  for (const body of [{ username: U, password: PW }, { username: U, password: PW, remember: true }]) {
    const r = await call('POST', '/api/user/login', null, body);
    assert.equal(r.status, 200, JSON.stringify(r.body));
    const at = Date.parse(/expires=([^;]+)/.exec(attrs(r))?.[1] || '');
    const days = (at - Date.now()) / 86400000;
    assert.ok(days > 6.9 && days <= 7, `expires in ${days.toFixed(2)} days`);
  }
});

test('unticked: a cookie that ends with the browser, still signed in, and it stays that way', async () => {
  const r = await call('POST', '/api/user/login', null, { username: U, password: PW, remember: false });
  assert.equal(r.status, 200, JSON.stringify(r.body));
  assert.ok(sid(r), 'a session cookie is set');
  assert.doesNotMatch(attrs(r), /expires=|max-age=/);
  const me = await call('GET', '/api/auth/status', sid(r));
  assert.equal(me.body.user?.username, U);
  // A later answer that sets the cookie again keeps it without an expiry.
  const again = me.headers.get('set-cookie');
  if (again) assert.doesNotMatch(again.toLowerCase(), /expires=|max-age=/);
});

test('too many tries: 429 says how long to wait', async () => {
  let last;
  for (let i = 0; i < 12; i++) {
    last = await call('POST', '/api/user/login', null, { username: U, password: 'wrong password here' });
    if (last.status === 429) break;
  }
  assert.equal(last.status, 429);
  assert.equal(last.body.ok, false);
  assert.ok(Number.isInteger(last.body.retryAfter) && last.body.retryAfter > 0 && last.body.retryAfter <= 900, JSON.stringify(last.body));
});
