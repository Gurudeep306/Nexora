// Following a topic (docs/redesign/05 §5): posts with a followed hashtag join
// your Following feed, from people you don't follow; unfollowing takes them out;
// only your own feed changes.
const { freePort } = require('./helpers/free-port');
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-tagfollow-'));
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
const [ANN, BOB, CAT] = ['ann', 'bob', 'cat'].map((n) => `t${n}${stamp}`);
const jar = {};
let dsaPost, otherPost;
const feedIds = async (u) => {
  const r = await call('GET', '/api/social/feed', jar[u]);
  assert.equal(r.status, 200, JSON.stringify(r.body));
  return r.body.items.map((it) => it.post?.id);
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
  for (const u of [ANN, BOB, CAT]) {
    const r = await call('POST', '/api/user/register', null, { username: u, email: `${u}@t.io`, password: 'quiet meadow 9753' });
    assert.equal(r.status, 200, JSON.stringify(r.body));
    jar[u] = cookieOf(r);
  }
  const a = await call('POST', '/api/social/posts', jar[BOB], { body: 'Two pointers beat brute force here #dsa' });
  const b = await call('POST', '/api/social/posts', jar[BOB], { body: 'Lunch was good #food' });
  dsaPost = a.body.post?.id ?? a.body.id;
  otherPost = b.body.post?.id ?? b.body.id;
  assert.ok(dsaPost && otherPost, JSON.stringify(a.body));
});
test.after(async () => {
  if (!proc) return;
  const done = new Promise((r) => proc.once('exit', r));
  proc.kill('SIGKILL');
  await done;
  fs.rmSync(tmp, { recursive: true, force: true });
});

test('follow a topic: its posts join Following, from people you do not follow', async () => {
  assert.ok(!(await feedIds(ANN)).includes(dsaPost), 'not before');
  const f = await call('POST', '/api/social/tags/DSA/follow', jar[ANN]);
  assert.equal(f.status, 200, JSON.stringify(f.body));
  assert.equal(f.body.tag, 'dsa');
  const ids = await feedIds(ANN);
  assert.ok(ids.includes(dsaPost), 'the #dsa post is in Following');
  assert.ok(!ids.includes(otherPost), 'other topics stay out');
  assert.equal((await call('GET', '/api/social/tags/dsa', jar[ANN])).body.following, true);
  assert.deepEqual((await call('GET', '/api/social/tags-followed', jar[ANN])).body.tags, ['dsa']);
  assert.equal((await call('POST', '/api/social/tags/dsa/follow', jar[ANN])).status, 200, 'following twice is fine');
});

test('only your own feed changes', async () => {
  assert.ok(!(await feedIds(CAT)).includes(dsaPost));
  assert.equal((await call('GET', '/api/social/tags/dsa', jar[CAT])).body.following, false);
});

test('unfollow takes the posts out again', async () => {
  assert.equal((await call('DELETE', '/api/social/tags/dsa/follow', jar[ANN])).status, 200);
  assert.ok(!(await feedIds(ANN)).includes(dsaPost));
  assert.equal((await call('GET', '/api/social/tags/dsa', jar[ANN])).body.following, false);
});

test('input and sign-in are checked', async () => {
  assert.equal((await call('POST', '/api/social/tags/x/follow', jar[ANN])).status, 400, 'too short');
  assert.equal((await call('POST', '/api/social/tags/9lives/follow', jar[ANN])).status, 400);
  assert.equal((await call('POST', '/api/social/tags/dsa/follow', null)).status, 401);
});
