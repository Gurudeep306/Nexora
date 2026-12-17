// Reading position sync (docs/redesign/03 §E14, src/routes/reading.js): save,
// read back, the newest wins (a late beacon never moves you back), another
// member can't read yours, and a sendBeacon text/plain body is accepted.
const { freePort } = require('./helpers/free-port');
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { parsePosition } = require('../src/routes/reading');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-reading-'));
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
const cookieOf = (r) => (r.headers.get('set-cookie') || '').split(';')[0];

const stamp = Date.now().toString(36).slice(-6);
const MIA = `pmia${stamp}`;
const TOM = `ptom${stamp}`;
const jar = {};
const KEY = 'notes:os/paging-and-tlb';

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
    const r = await call('POST', '/api/user/register', null, { username: u, email: `${u}@t.io`, password: 'quiet meadow 9753' });
    assert.equal(r.status, 200, JSON.stringify(r.body));
    jar[u] = cookieOf(r);
  }
});
test.after(async () => {
  if (!proc) return;
  const done = new Promise((r) => proc.once('exit', r));
  proc.kill('SIGKILL');
  await done;
  fs.rmSync(tmp, { recursive: true, force: true });
});

test('save and read back', async () => {
  const at = Date.now() - 5000;
  const s = await call('PUT', '/api/me/reading-position', jar[MIA], { key: KEY, anchor: 'the-tlb', frac: 0.42, device: 'phone', at });
  assert.equal(s.status, 200, JSON.stringify(s.body));
  const g = await call('GET', `/api/me/reading-position?key=${encodeURIComponent(KEY)}`, jar[MIA]);
  assert.deepEqual(g.body.position, { key: KEY, anchor: 'the-tlb', frac: 0.42, page: null, step: null, device: 'phone', at });
  const none = await call('GET', '/api/me/reading-position?key=notes:os/never-opened', jar[MIA]);
  assert.equal(none.body.position, null);
});

test('the newest wins: a late save from another device never moves you back', async () => {
  const newer = Date.now() - 1000;
  await call('PUT', '/api/me/reading-position', jar[MIA], { key: KEY, anchor: 'page-faults', frac: 0.1, device: 'desktop', at: newer });
  const late = await call('POST', '/api/me/reading-position', jar[MIA], { key: KEY, anchor: 'what-is-paging', frac: 0.9, device: 'tablet', at: newer - 60_000 });
  assert.equal(late.status, 200);
  assert.equal(late.body.position.anchor, 'page-faults', 'the older save is ignored');
  const g = await call('GET', `/api/me/reading-position?key=${encodeURIComponent(KEY)}`, jar[MIA]);
  assert.equal(g.body.position.device, 'desktop');
});

test('a sendBeacon body (text/plain) is accepted', async () => {
  const body = JSON.stringify({ key: 'dsa:arrays/what-is-an-array', page: 3, frac: 0.5, device: 'desktop' });
  const b = await call('POST', '/api/me/reading-position', jar[MIA], body, 'text/plain;charset=UTF-8');
  assert.equal(b.status, 200, JSON.stringify(b.body));
  assert.equal(b.body.position.page, 3);
  assert.equal((await call('POST', '/api/me/reading-position', jar[MIA], 'not json', 'text/plain')).status, 400);
});

test('most recent places, newest first', async () => {
  const r = await call('GET', '/api/me/reading-positions?limit=5', jar[MIA]);
  assert.deepEqual(r.body.positions.map((p) => p.key), ['dsa:arrays/what-is-an-array', KEY]);
});

test("another member can't read yours; guests are refused", async () => {
  const g = await call('GET', `/api/me/reading-position?key=${encodeURIComponent(KEY)}`, jar[TOM]);
  assert.equal(g.body.position, null);
  assert.deepEqual((await call('GET', '/api/me/reading-positions', jar[TOM])).body.positions, []);
  assert.equal((await call('GET', '/api/me/reading-positions')).status, 401);
  assert.equal((await call('PUT', '/api/me/reading-position', null, { key: KEY, frac: 0.2 })).status, 401);
});

test('input is checked', () => {
  const now = 1_800_000_000_000;
  assert.throws(() => parsePosition({ key: '../etc' }, now), /key/);
  assert.throws(() => parsePosition({ key: KEY, frac: 2 }, now), /frac/);
  assert.throws(() => parsePosition({ key: KEY, anchor: '<script>' }, now), /anchor/);
  assert.throws(() => parsePosition({ key: KEY, page: -1 }, now), /page/);
  assert.equal(parsePosition({ key: KEY, device: 'fridge' }, now).device, 'desktop');
  assert.equal(parsePosition({ key: KEY, at: now + 60_000 }, now).updatedAt, now, 'never in the future');
  assert.equal(parsePosition({ key: KEY, at: now - 30 * 86400_000 }, now).updatedAt, now, 'a wild clock is ignored');
});
