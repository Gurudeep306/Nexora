/*
  Nexora Ink 3.12 (docs/redesign/02-shell.md §15): device error reports.
  Anonymous (they pass private mode), small, rate limited, one row per
  reference per day, and nothing personal: no username, no query string,
  only the browser family.
*/
const { freePort } = require('./helpers/free-port');
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { DatabaseSync } = require('node:sqlite');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-client-errors-'));
const DB = path.join(tmp, 'test.db');
let base;
let proc;
let log = '';

async function waitFor(url) {
  for (let i = 0; i < 200; i++) {
    try {
      const r = await fetch(url);
      if (r.ok) return;
    } catch {
      /* not up yet */
    }
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error(`server did not start:\n${log}`);
}

test.before(async () => {
  const port = await freePort();
  base = `http://127.0.0.1:${port}`;
  proc = spawn(process.execPath, ['src/server.js'], {
    cwd: path.join(__dirname, '..'),
    env: { ...process.env, PORT: String(port), NODE_ENV: 'test', DB_PATH: DB, OWNER_USERNAME: 'owner1', DISABLE_PUPPETEER: '1', DISABLE_SCRAPER: '1' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  proc.stdout.on('data', (d) => { log += d; });
  proc.stderr.on('data', (d) => { log += d; });
  await waitFor(`${base}/api/health`);
});
test.after(async () => {
  if (proc) {
    const done = new Promise((r) => proc.once('exit', r));
    proc.kill('SIGKILL');
    await done;
  }
  fs.rmSync(tmp, { recursive: true, force: true });
});

const send = (body, ua = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36') =>
  fetch(`${base}/api/client-errors`, { method: 'POST', headers: { 'content-type': 'application/json', 'user-agent': ua }, body: JSON.stringify(body) });
const rows = () => {
  const db = new DatabaseSync(DB, { timeout: 10000 });
  try { return db.prepare('SELECT * FROM client_errors ORDER BY ref').all(); } finally { db.close(); }
};

test('a report is stored once per reference, counted, with no query string and only the browser family', async () => {
  const report = { ref: 'NG-ABC123', route: '/gate/pyqs?q=my+search#x', message: 'Cannot read properties of undefined', stack: 'at Page (x.js:1:2)', build: 'abc1234', kind: 'page' };
  assert.equal((await send(report)).status, 204, 'anonymous: no sign-in needed');
  assert.equal((await send(report)).status, 204);
  const r = rows();
  assert.equal(r.length, 1, 'one row per reference');
  assert.equal(r[0].n, 2, 'counted');
  assert.equal(r[0].route, '/gate/pyqs', 'the query and fragment are dropped');
  assert.equal(r[0].ua, 'Chrome 131', 'browser family only');
  assert.ok(!Object.keys(r[0]).some((k) => /user|name|ip/i.test(k)), 'no username or IP column');
});

test('a broken link reported from the 404 is kept as kind "link"', async () => {
  const report = { ref: 'NG-LINK01', route: '/coursez/os?from=x', message: 'Broken link from /hub', kind: 'link' };
  assert.equal((await send(report)).status, 204);
  const r = rows().find((x) => x.ref === 'NG-LINK01');
  assert.equal(r.kind, 'link');
  assert.equal(r.route, '/coursez/os', 'the missing address, without its query');
  assert.equal(r.message, 'Broken link from /hub');
  assert.equal((await send({ ...report, ref: 'NG-LINK02', kind: 'other' })).status, 204);
  assert.equal(rows().find((x) => x.ref === 'NG-LINK02').kind, 'page', 'an unknown kind is stored as a page error');
});

test('bad reports are refused and long ones cut', async () => {
  assert.equal((await send({ ref: 'nope', route: '/x', message: 'm' })).status, 400, 'reference format');
  assert.equal((await send({ ref: 'NG-ZZZZ99', route: 'https://evil.example/', message: 'm' })).status, 400, 'a site path only');
  assert.equal((await send({ ref: 'NG-ZZZZ98', route: '/x', message: '' })).status, 400, 'needs a message');
  assert.equal((await send({ ref: 'NG-LONG01', route: '/x', message: 'm'.repeat(1000), stack: 's'.repeat(1900) })).status, 204);
  const long = rows().find((x) => x.ref === 'NG-LONG01');
  assert.equal(long.message.length, 300);
  const big = await fetch(`${base}/api/client-errors`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ref: 'NG-BIG001', route: '/x', message: 'm', stack: 'x'.repeat(10_000) }) });
  assert.equal(big.status, 413, 'body over 6 kB refused');
});

test('admins read the reports in Server health: grouped by failure, found by reference, never for members', async () => {
  const ua = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15';
  for (const ref of ['NG-GRP001', 'NG-GRP002']) {
    assert.equal((await send({ ref, route: '/gate', message: 'TypeError: undefined is not an object', stack: 'at GateHomeInk', build: 'b1', kind: 'page' }, ua)).status, 204);
  }
  assert.ok([401, 403, 404].includes((await fetch(`${base}/api/admin/client-errors`)).status), 'signed out: refused');

  const origin = { 'content-type': 'application/json', Origin: base };
  const reg = await fetch(`${base}/api/user/register`, { method: 'POST', headers: origin, body: JSON.stringify({ username: 'owner1', password: 'owner-pass-123' }) });
  assert.ok(reg.ok, `owner account: ${reg.status}`);
  const cookie = reg.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ');
  const list = await (await fetch(`${base}/api/admin/client-errors`, { headers: { cookie } })).json();
  assert.equal(list.ok, true);
  const gate = list.errors.find((e) => e.route === '/gate' && e.message.startsWith('TypeError: undefined'));
  assert.ok(gate, 'the failure is listed');
  assert.equal(gate.times, 2, 'the same failure counted together');
  assert.deepEqual([...gate.refs].sort(), ['NG-GRP001', 'NG-GRP002']);
  assert.equal(gate.ua, 'Safari 18');
  assert.equal(gate.stack, 'at GateHomeInk');
  assert.ok(!list.errors.some((e) => e.kind === 'link'), 'broken-link reports are not crashes');

  const one = await (await fetch(`${base}/api/admin/client-errors?ref=ng-grp002`, { headers: { cookie } })).json();
  assert.equal(one.errors.length, 1);
  assert.deepEqual(one.errors[0].refs, ['NG-GRP002'], 'a reference finds its own report');
});

test('an issue is marked fixed, comes back when it is reported again, and a reference finds it', async () => {
  const origin = { 'content-type': 'application/json', Origin: base };
  const login = async (username, password) => {
    const r = await fetch(`${base}/api/user/login`, { method: 'POST', headers: origin, body: JSON.stringify({ username, password }) });
    assert.ok(r.ok, `sign in: ${r.status}`);
    return r.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ');
  };
  const cookie = await login('owner1', 'owner-pass-123');
  const get = async (p) => (await fetch(`${base}/api/admin${p}`, { headers: { cookie } })).json();
  const put = (body, headers = { ...origin, cookie }) => fetch(`${base}/api/admin/client-errors/state`, { method: 'PUT', headers, body: JSON.stringify(body) });
  const issueOf = async () => (await get('/client-errors/issues?days=7')).issues.find((i) => i.route === '/gate');

  const first = await issueOf();
  assert.equal(first.state, 'open');
  assert.equal(first.times, 2);
  assert.equal(first.reports, 2);
  assert.equal(first.trend.length, 7);
  assert.equal(first.trend.at(-1), 2);
  const open = (await get('/attention')).deviceErrors;

  const issue = { kind: first.kind, route: first.route, message: first.message };
  assert.equal((await put({ ...issue, state: 'resolved' })).status, 200);
  assert.equal((await issueOf()).state, 'resolved');
  assert.equal((await issueOf()).by, 'owner1');
  assert.equal((await get('/attention')).deviceErrors, open - 1, 'the bell follows at once');

  await new Promise((r) => setTimeout(r, 5));
  assert.equal((await send({ ref: 'NG-GRP003', ...issue })).status, 204);
  assert.equal((await issueOf()).state, 'back', 'a fixed error that is reported again opens itself');

  const found = await get('/client-errors/find?ref=ng-grp003');
  assert.equal(found.issue.route, '/gate');
  assert.equal(found.issue.state, 'back');
  assert.equal((await get('/client-errors/find?ref=NG-NOPE99')).issue, null);

  assert.equal((await put({ ...issue, state: 'nonsense' })).status, 400);
  assert.ok([401, 403, 404].includes((await put({ ...issue, state: 'ignored' }, origin)).status), 'signed out: refused');
  assert.ok([401, 403, 404].includes((await fetch(`${base}/api/admin/client-errors/issues`)).status));
  assert.ok([401, 403, 404].includes((await fetch(`${base}/api/admin/attention`)).status));
});

test('it is rate limited per device', async () => {
  let limited = false;
  for (let i = 0; i < 25; i++) {
    const r = await send({ ref: `NG-RATE${String(i).padStart(2, '0')}`, route: '/x', message: 'm' });
    if (r.status === 429) limited = true;
  }
  assert.ok(limited, 'more than 20 a minute gets 429');
});

test('a build file that is not there is a 404, never the page', async () => {
  const r = await fetch(`${base}/assets/GateHomePage-0ld0ld.js`);
  assert.equal(r.status, 404);
  assert.match(r.headers.get('content-type') ?? '', /text\/plain/);
});
