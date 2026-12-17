// The deleted-member placeholder (src/members/hidden.js) is not a person: when
// an account is deleted, its public posts move to it, but member search, the
// social search and "who to follow" never show it (asked by Lane C3, LANES §4).
const { freePort } = require('./helpers/free-port');
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-hidden-search-'));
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
const stamp = Date.now().toString(36).slice(-6);
const [GONE, ANN] = [`gone${stamp}`, `ann${stamp}`];
const PW = 'quiet meadow 9753';
const jar = {};
function sql(stmt, ...args) {
  const { DatabaseSync } = require('node:sqlite');
  const db = new DatabaseSync(DB, { timeout: 10000 });
  try { return db.prepare(stmt).all(...args); } finally { db.close(); }
}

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
  for (const u of [GONE, ANN]) {
    const r = await call('POST', '/api/user/register', null, { username: u, email: `${u}@t.io`, password: PW });
    assert.equal(r.status, 200, JSON.stringify(r.body));
    jar[u] = sid(r);
  }
  assert.equal((await call('POST', '/api/social/posts', jar[GONE], { body: 'my last post' })).status, 200);
  const del = await call('DELETE', '/api/me', jar[GONE], { confirm: GONE, password: PW });
  assert.equal(del.status, 200, JSON.stringify(del.body));
  assert.equal(sql("SELECT COUNT(*) AS n FROM users WHERE username = 'deleted-member'")[0].n, 1, 'the placeholder exists now');
});
test.after(async () => {
  if (!proc) return;
  const done = new Promise((r) => proc.once('exit', r));
  proc.kill('SIGKILL');
  await done;
  fs.rmSync(tmp, { recursive: true, force: true });
});

test('member search never finds the deleted-member account', async () => {
  for (const q of ['deleted', 'Deleted member', 'member']) {
    const r = await call('GET', `/api/user/search?q=${encodeURIComponent(q)}`, jar[ANN]);
    assert.equal(r.status, 200, JSON.stringify(r.body));
    assert.ok(!r.body.users.some((u) => u.username === 'deleted-member'), q);
  }
  // Real members are still found.
  const me = await call('GET', `/api/user/search?q=${ANN}`, jar[ANN]);
  assert.deepEqual(me.body.users.map((u) => u.username), [ANN]);
});

test('the social search leaves it out, but its kept posts are still found', async () => {
  const r = await call('GET', '/api/social/search?q=deleted', jar[ANN]);
  assert.equal(r.status, 200, JSON.stringify(r.body));
  assert.ok(!r.body.users.some((u) => u.username === 'deleted-member'));
  const posts = await call('GET', '/api/social/search?q=last%20post', jar[ANN]);
  assert.ok(posts.body.items.some((it) => it.post?.author?.username === 'deleted-member'), 'the post stays, under the placeholder');
});

test('who to follow never suggests it', async () => {
  const r = await call('GET', '/api/social/suggestions', jar[ANN]);
  assert.equal(r.status, 200, JSON.stringify(r.body));
  assert.ok(!r.body.users.some((u) => u.username === 'deleted-member'), JSON.stringify(r.body.users.map((u) => u.username)));
});
