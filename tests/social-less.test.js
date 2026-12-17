// "Show fewer like this" (docs/redesign/05 §5): the signal is stored for the
// member who asked, the post leaves their Explore, its author and hashtags rank
// lower there for 30 days, and nobody else's Explore changes.
const { freePort } = require('./helpers/free-port');
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-less-'));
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
const [ANN, BOB, CAT, DAN, EVE] = ['ann', 'bob', 'cat', 'dan', 'eve'].map((n) => `l${n}${stamp}`);
const jar = {};
const P = {};
const explore = async (u) => {
  const r = await call('GET', '/api/social/feed?tab=explore', jar[u]);
  assert.equal(r.status, 200, JSON.stringify(r.body));
  const mine = new Set(Object.values(P));
  return r.body.items.map((it) => it.post?.id).filter((id) => mine.has(id));
};
const post = async (u, body) => {
  const r = await call('POST', '/api/social/posts', jar[u], { body });
  assert.equal(r.status, 200, JSON.stringify(r.body));
  return r.body.post?.id ?? r.body.id;
};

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
  for (const u of [ANN, BOB, CAT, DAN, EVE]) {
    const r = await call('POST', '/api/user/register', null, { username: u, email: `${u}@t.io`, password: 'quiet meadow 9753' });
    assert.equal(r.status, 200, JSON.stringify(r.body));
    jar[u] = cookieOf(r);
  }
  P.bobDsa = await post(BOB, 'Sliding window notes #dsa');
  P.bobPlain = await post(BOB, 'Good morning');
  P.catDsa = await post(CAT, 'Heaps are trees in arrays #dsa');
  P.danPlain = await post(DAN, 'Finished the mock test');
});
test.after(async () => {
  if (!proc) return;
  const done = new Promise((r) => proc.once('exit', r));
  proc.kill('SIGKILL');
  await done;
  fs.rmSync(tmp, { recursive: true, force: true });
});

test('Explore starts newest first', async () => {
  assert.deepEqual(await explore(ANN), [P.danPlain, P.catDsa, P.bobPlain, P.bobDsa]);
});

test('show fewer: the post leaves, its author and hashtag rank lower', async () => {
  const r = await call('POST', `/api/social/posts/${P.bobDsa}/less`, jar[ANN]);
  assert.equal(r.status, 200, JSON.stringify(r.body));
  assert.equal(r.body.author, BOB);
  assert.deepEqual(r.body.tags, ['dsa']);
  const rows = sql('SELECT username, author, tag FROM social_less ORDER BY author DESC, tag');
  assert.deepEqual(rows.map((x) => ({ ...x })), [
    { username: ANN, author: BOB, tag: '' },
    { username: ANN, author: '', tag: 'dsa' },
  ]);
  // dan (x1) above cat's #dsa post (x0.5) above bob's other post (x0.2); the pressed post is gone.
  assert.deepEqual(await explore(ANN), [P.danPlain, P.catDsa, P.bobPlain]);
  // Pressing again only refreshes the signal.
  assert.equal((await call('POST', `/api/social/posts/${P.bobDsa}/less`, jar[ANN])).status, 200);
  assert.equal(sql('SELECT COUNT(*) AS n FROM social_less')[0].n, 2);
});

test('only the member who asked sees a change', async () => {
  assert.deepEqual(await explore(EVE), [P.danPlain, P.catDsa, P.bobPlain, P.bobDsa]);
});

test('signals older than 30 days no longer count', async () => {
  sql('UPDATE social_less SET created_at = ? WHERE username = ?', Date.now() - 31 * 86400000, ANN);
  assert.deepEqual(await explore(ANN), [P.danPlain, P.catDsa, P.bobPlain, P.bobDsa]);
});

test('checks: unknown post, own post, guest', async () => {
  assert.equal((await call('POST', '/api/social/posts/999999/less', jar[ANN])).status, 404);
  assert.equal((await call('POST', `/api/social/posts/${P.danPlain}/less`, jar[DAN])).status, 400);
  assert.equal((await call('POST', `/api/social/posts/${P.danPlain}/less`, null)).status, 401);
});
