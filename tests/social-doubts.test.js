// Doubts (2026-12-19): a post asked as a question; only its asker marks the reply that
// solved it, the reply must be on that doubt, and the open list drops solved doubts.
const { freePort } = require('./helpers/free-port');
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-doubts-'));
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
const [ASK, HELP, OTHER] = ['ask', 'help', 'oth'].map((n) => `t${n}${stamp}`);
const jar = {};
let doubtId, plainId, goodReply, otherReply;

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
  for (const u of [ASK, HELP, OTHER]) {
    const r = await call('POST', '/api/user/register', null, { username: u, email: `${u}@t.io`, password: 'quiet meadow 9753' });
    assert.equal(r.status, 200, JSON.stringify(r.body));
    jar[u] = cookieOf(r);
  }
  const d = await call('POST', '/api/social/posts', jar[ASK], { body: 'Why is randomised quicksort still O(n^2) in the worst case?', doubt: true });
  assert.equal(d.status, 200, JSON.stringify(d.body));
  doubtId = d.body.post.id;
  assert.equal(d.body.post.doubt, true);
  assert.equal(d.body.post.solved_comment_id, null);
  plainId = (await call('POST', '/api/social/posts', jar[ASK], { body: 'Just a note' })).body.post.id;
  goodReply = (await call('POST', `/api/social/posts/${doubtId}/comments`, jar[HELP], { body: 'A bad pivot can still be chosen every time; it is only unlikely.' })).body.comment.id;
  otherReply = (await call('POST', `/api/social/posts/${plainId}/comments`, jar[HELP], { body: 'Nice' })).body.comment.id;
});
test.after(async () => {
  if (!proc) return;
  const done = new Promise((r) => proc.once('exit', r));
  proc.kill('SIGKILL');
  await done;
  fs.rmSync(tmp, { recursive: true, force: true });
});

const openIds = async (u, open = true) => (await call('GET', `/api/social/doubts${open ? '?open=1' : ''}`, jar[u])).body.items.map((it) => it.post.id);

test('a doubt is listed as open, a plain post is not a doubt', async () => {
  assert.ok((await openIds(OTHER)).includes(doubtId));
  assert.ok(!(await openIds(OTHER, false)).includes(plainId));
});

test('only the asker marks the answer, and only a reply on that doubt', async () => {
  assert.equal((await call('POST', `/api/social/posts/${doubtId}/solved`, jar[HELP], { comment_id: goodReply })).status, 403, 'not the asker');
  assert.equal((await call('POST', `/api/social/posts/${doubtId}/solved`, jar[ASK], { comment_id: otherReply })).status, 404, 'a reply on another post');
  assert.equal((await call('POST', `/api/social/posts/${plainId}/solved`, jar[ASK], { comment_id: otherReply })).status, 400, 'not a doubt');
  const ok = await call('POST', `/api/social/posts/${doubtId}/solved`, jar[ASK], { comment_id: goodReply });
  assert.equal(ok.status, 200, JSON.stringify(ok.body));
  assert.equal(ok.body.post.solved_comment_id, goodReply);
});

test('a solved doubt leaves the open list but stays in All; the answerer is told', async () => {
  assert.ok(!(await openIds(OTHER)).includes(doubtId));
  assert.ok((await openIds(OTHER, false)).includes(doubtId));
  const n = sql(`SELECT type FROM social_notifications WHERE username = ? AND type = 'solved'`, HELP);
  assert.equal(n.length, 1);
});

test('clearing the answer opens the doubt again', async () => {
  const r = await call('POST', `/api/social/posts/${doubtId}/solved`, jar[ASK], { comment_id: null });
  assert.equal(r.status, 200);
  assert.equal(r.body.post.solved_comment_id, null);
  assert.ok((await openIds(OTHER)).includes(doubtId));
});

test('a doubt needs words and is not a poll', async () => {
  assert.equal((await call('POST', '/api/social/posts', jar[ASK], { body: '', doubt: true, code: { lang: 'cpp', source: 'int x;' } })).status, 400);
  assert.equal((await call('POST', '/api/social/posts', jar[ASK], { body: 'Which?', doubt: true, poll: { options: ['a', 'b'], hours: 24 } })).status, 400);
  assert.equal((await call('GET', '/api/social/doubts', null)).status, 401);
});
