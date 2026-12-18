// Full maintenance (docs/redesign/06 D3; owner's answer 37): everyone but
// staff gets a real 503 with Retry-After and no caching, pages get the
// "being updated" page, the API gets 503 JSON, robots.txt and sign-in stay
// open, staff keep using the site, and turning it off restores everything.
const { freePort } = require('./helpers/free-port');
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { retryAfter, backByLabel, parseBackBy, openDuringMaintenance } = require('../src/authz/maintenance');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-maint-'));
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
const call = async (method, p, cookie, body, accept) => {
  const r = await fetch(`${base}${p}`, {
    method,
    redirect: 'manual',
    headers: { 'Content-Type': 'application/json', ...(accept ? { Accept: accept } : {}), ...(cookie ? { Cookie: cookie } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await r.text();
  let json = {};
  try { json = JSON.parse(text); } catch {}
  return { status: r.status, body: json, text, headers: r.headers };
};
const page = (p, cookie) => call('GET', p, cookie, null, 'text/html');
const cookieOf = (r) => (r.headers.get('set-cookie') || '').split(';')[0];

const stamp = Date.now().toString(36).slice(-6);
const OWNER = `mboss${stamp}`;
const MEMBER = `mmem${stamp}`;
const PASS = 'quiet harbour 2468';
let owner;

test.before(async () => {
  const port = await freePort();
  base = `http://127.0.0.1:${port}`;
  proc = spawn(process.execPath, ['src/server.js'], {
    cwd: path.join(__dirname, '..'),
    env: { ...process.env, PORT: String(port), NODE_ENV: 'test', DB_PATH: DB, DISABLE_PUPPETEER: '1', DISABLE_SCRAPER: '1', PUBLIC_URL: 'https://example.test', OWNER_USERNAME: OWNER },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  proc.stdout.on('data', (d) => { serverLog += d; });
  proc.stderr.on('data', (d) => { serverLog += d; });
  await waitFor(`${base}/api/health`);
  const a = await call('POST', '/api/user/register', null, { username: OWNER, email: `${OWNER}@t.io`, password: PASS });
  const m = await call('POST', '/api/user/register', null, { username: MEMBER, email: `${MEMBER}@t.io`, password: PASS });
  assert.equal(a.status, 200, a.text);
  assert.equal(m.status, 200, m.text);
  owner = cookieOf(a);
});
test.after(async () => {
  if (!proc) return;
  const done = new Promise((r) => proc.once('exit', r));
  proc.kill('SIGKILL');
  await done;
  fs.rmSync(tmp, { recursive: true, force: true });
});

test('back-by time: Retry-After is at least two minutes, and the label is in IST', () => {
  const now = Date.parse('2026-12-17T10:00:00Z'); // 15:30 IST
  assert.equal(retryAfter(null, now), 900, 'no time set: a sensible default');
  assert.equal(retryAfter('2026-12-17T10:00:30Z', now), 120, 'never under two minutes');
  assert.equal(retryAfter('2026-12-17T11:00:00Z', now), 3600);
  assert.equal(retryAfter('2026-12-17T09:00:00Z', now), 900, 'a time already passed');
  assert.equal(backByLabel('2026-12-17T16:00:00Z', now), '21:30 IST');
  assert.equal(backByLabel('2026-12-18T05:00:00Z', now), '10:30 IST on 18 Dec');
  assert.equal(backByLabel('2026-12-17T09:00:00Z', now), null);
  assert.equal(parseBackBy('not a date'), null);
  assert.equal(parseBackBy('2026-12-17T21:30:00+05:30'), '2026-12-17T16:00:00.000Z');
});

test('what stays open: sign-in, assets, robots.txt; nothing else', () => {
  for (const p of ['/auth', '/auth/google/callback', '/robots.txt', '/assets/index-abc.js', '/api/user/login', '/api/passkeys/login/options', '/api/site/status', '/api/health']) {
    assert.equal(openDuringMaintenance(p), true, p);
  }
  for (const p of ['/', '/gate', '/courses/dsa', '/api/user/register', '/api/gate/questions', '/uploads/a.png']) {
    assert.equal(openDuringMaintenance(p), false, p);
  }
});

test('the admin switch validates its input and keeps the banner settings', async () => {
  assert.ok([401, 403, 404].includes((await call('PUT', '/api/admin/site/maintenance', null, { enabled: false, full: true })).status), 'guests cannot switch it');
  const badTime = await call('PUT', '/api/admin/site/maintenance', owner, { enabled: false, message: '', full: true, backBy: 'soon' });
  assert.equal(badTime.status, 400);
  const far = new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString();
  assert.equal((await call('PUT', '/api/admin/site/maintenance', owner, { enabled: false, message: '', full: true, backBy: far })).status, 400);
  const plain = await call('PUT', '/api/admin/site/maintenance', owner, { enabled: true, message: 'Judge is slow' });
  assert.equal(plain.status, 200, plain.text);
  assert.equal(plain.body.maintenance.full, false, 'saving the banner alone does not turn full maintenance on');
});

test('full maintenance: a guest gets a 503 page, the API 503 JSON; staff and sign-in still work', async () => {
  const backBy = new Date(Date.now() + 45 * 60 * 1000).toISOString();
  const on = await call('PUT', '/api/admin/site/maintenance', owner, { enabled: false, message: '', full: true, backBy });
  assert.equal(on.status, 200, on.text);
  assert.equal(on.body.maintenance.full, true);

  // A guest opening a page.
  const home = await page('/');
  assert.equal(home.status, 503);
  const retry = Number(home.headers.get('retry-after'));
  assert.ok(retry >= 120 && retry <= 45 * 60 + 5, `Retry-After ${retry}`);
  assert.match(home.headers.get('cache-control') || '', /no-store/);
  assert.match(home.text, /NexoraGuru is being updated\./);
  assert.match(home.text, /Back by \d\d:\d\d IST/);
  assert.match(home.text, /href="\/auth">Staff sign in/);
  assert.equal((await page('/gate')).status, 503);

  // A guest calling the API.
  const api = await call('GET', '/api/gate/papers');
  assert.equal(api.status, 503);
  assert.equal(api.body.maintenance, true);
  assert.equal(api.body.backBy, backBy);
  assert.ok(Number(api.headers.get('retry-after')) >= 120);

  // Search engines can still read robots.txt; the status API tells the app.
  assert.equal((await call('GET', '/robots.txt')).status, 200);
  const status = await call('GET', '/api/site/status');
  assert.equal(status.status, 200);
  assert.equal(status.body.maintenance.full, true);
  assert.equal(status.body.maintenance.backBy, backBy);

  // A member is not staff: still the 503.
  const mem = await call('POST', '/api/user/login', null, { username: MEMBER, password: PASS });
  assert.equal(mem.status, 200, 'signing in stays open');
  assert.equal((await call('GET', '/api/auth/status', cookieOf(mem))).status, 200);
  assert.equal((await page('/', cookieOf(mem))).status, 503);

  // Staff sign in and use the site.
  const staff = await call('POST', '/api/user/login', null, { username: OWNER, password: PASS });
  assert.equal(staff.status, 200, staff.text);
  const sc = cookieOf(staff);
  assert.notEqual((await page('/', sc)).status, 503);
  assert.notEqual((await call('GET', '/api/gate/papers', sc)).status, 503);
  assert.equal((await call('GET', '/api/site/status', sc)).body.maintenance.full, true, 'staff see the banner');

  // Turning it off restores everything.
  const off = await call('PUT', '/api/admin/site/maintenance', sc, { enabled: false, message: '', full: false });
  assert.equal(off.status, 200, off.text);
  assert.equal(off.body.maintenance.backBy, backBy, 'the time is kept for next time');
  assert.notEqual((await page('/')).status, 503);
  assert.notEqual((await call('GET', '/api/gate/papers')).status, 503);
  assert.equal((await call('GET', '/api/site/status')).body.maintenance, null);
});
