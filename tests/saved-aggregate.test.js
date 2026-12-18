// Saved (docs/redesign/05 §12, src/routes/saved.js): problems, GATE
// questions, lessons, posts and messages saved in five places come back as
// one list; sorting, counts and search work across them; a source that fails
// is named while the rest still show; and nobody sees another member's list.
const { freePort } = require('./helpers/free-port');
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { collect, view } = require('../src/routes/saved');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-saved-'));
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
const AMY = `samy${stamp}`;
const RAJ = `sraj${stamp}`;
const jar = {};
const T = (min) => Date.now() - min * 60_000; // minutes ago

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
  for (const u of [AMY, RAJ]) {
    const r = await call('POST', '/api/user/register', null, { username: u, email: `${u}@t.io`, password: 'quiet meadow 9753' });
    assert.equal(r.status, 200, JSON.stringify(r.body));
    jar[u] = cookieOf(r);
  }
  // A post by Raj and a message from Raj, both saved by Amy.
  const post = await call('POST', '/api/social/posts', jar[RAJ], { body: 'Notes on Kruskal and union-find' });
  assert.equal(post.status, 200, JSON.stringify(post.body));
  const postId = post.body.post?.id ?? post.body.id;
  const dm = await call('POST', '/api/chat/dm', jar[RAJ], { username: AMY });
  assert.equal(dm.status, 200, JSON.stringify(dm.body));
  const msg = await call('POST', `/api/chat/conversations/${dm.body.id}/messages`, jar[RAJ], { body: 'Try the 2023 paging question tonight' });
  assert.equal(msg.status, 200, JSON.stringify(msg.body));
  const msgId = msg.body.message?.id;
  assert.ok(msgId, JSON.stringify(msg.body));

  // Saved in each source's own table, at different times.
  sql("INSERT INTO problems(platform, problem_id, title, url, rating) VALUES('Codeforces','1A','Theatre Square','https://codeforces.com/problemset/problem/1/A',1000)");
  const pid = sql("SELECT id FROM problems WHERE problem_id='1A'")[0].id;
  sql("INSERT INTO bookmarks(username, problem_id, created_at) VALUES(?,?,?)", AMY, pid, new Date(T(50)).toISOString().slice(0, 19).replace('T', ' '));
  sql('INSERT INTO gate_qstate(username, question_id, bookmarked, attempts, correct, last_at) VALUES(?,?,?,?,?,?)', AMY, 'cse-2024-1-ga-1', 1, 1, 0, T(40));
  sql('INSERT INTO gate_notes_progress(username, subject, lesson, completed, scroll_pct, bookmarked, updated_at) VALUES(?,?,?,?,?,?,?)', AMY, 'dl', 'place-value', 0, 35, 1, T(30));
  sql('INSERT INTO social_bookmarks(username, post_id, created_at) VALUES(?,?,?)', AMY, postId, T(20));
  sql('INSERT INTO chat_saved(username, message_id, saved_at) VALUES(?,?,?)', AMY, msgId, new Date(T(10)).toISOString());
});
test.after(async () => {
  if (!proc) return;
  const done = new Promise((r) => proc.once('exit', r));
  proc.kill('SIGKILL');
  await done;
  fs.rmSync(tmp, { recursive: true, force: true });
});

test('every kind merges into one list, most recently saved first', async () => {
  const r = await call('GET', '/api/saved', jar[AMY]);
  assert.equal(r.status, 200, JSON.stringify(r.body));
  assert.deepEqual(r.body.failed, []);
  assert.deepEqual(r.body.items.map((x) => x.kind), ['message', 'post', 'lesson', 'gate', 'problem']);
  assert.deepEqual(r.body.counts, { all: 5, problem: 1, gate: 1, lesson: 1, post: 1, message: 1 });
  const by = Object.fromEntries(r.body.items.map((x) => [x.kind, x]));
  assert.equal(by.problem.title, 'Theatre Square');
  assert.match(by.problem.fact, /Codeforces · 1000 · Unsolved/);
  assert.match(by.problem.link, /^\/solve\/\d+$/);
  assert.equal(by.gate.title, 'GATE 2024 set 1 · Q1');
  assert.match(by.gate.fact, /^General Aptitude · Wrong last time$/, 'the subject by its name, not its code');
  assert.equal(by.gate.link, '/gate/practice?ids=cse-2024-1-ga-1');
  assert.equal(by.lesson.link, '/courses/dl/place-value');
  assert.match(by.lesson.fact, /Digital Logic · 35% read/);
  assert.match(by.post.link, /^\/social\/post\/\d+$/);
  assert.match(by.message.link, /^\/social\?tab=messages&c=\d+$/);
  assert.equal(by.message.fact, `From @${RAJ}`);
});

test('sort, kind tabs and search', async () => {
  const oldest = await call('GET', '/api/saved?sort=oldest', jar[AMY]);
  assert.equal(oldest.body.items[0].kind, 'problem');
  const todo = await call('GET', '/api/saved?sort=todo', jar[AMY]);
  assert.deepEqual(todo.body.items.slice(0, 3).map((x) => x.done), [false, false, false], 'not done first');
  const gate = await call('GET', '/api/saved?kind=gate', jar[AMY]);
  assert.deepEqual(gate.body.items.map((x) => x.kind), ['gate']);
  assert.equal(gate.body.counts.all, 5, 'tab counts stay whole');
  const q = await call('GET', '/api/saved?q=kruskal', jar[AMY]);
  assert.deepEqual(q.body.items.map((x) => x.kind), ['post']);
  assert.equal(q.body.counts.all, 1);
});

test('only the owner: another member sees an empty list; guests are refused', async () => {
  const other = await call('GET', '/api/saved', jar[RAJ]);
  assert.equal(other.status, 200);
  assert.equal(other.body.counts.all, 0);
  assert.equal((await call('GET', '/api/saved')).status, 401);
});

test('a failing source is named; the others still show', async () => {
  const sources = {
    problem: async () => [{ kind: 'problem', id: '1', title: 'A', fact: '', link: '/solve/1', savedAt: 2, done: false }],
    post: async () => { throw new Error('store offline'); },
    message: async () => [{ kind: 'message', id: '9', title: 'B', fact: '', link: '/x', savedAt: 3, done: null }],
  };
  const r = await collect('anyone', sources);
  assert.deepEqual(r.failed, ['post']);
  assert.deepEqual(view(r.items).items.map((x) => x.id), ['9', '1']);
});

test('paging: 50 a page with a cursor', () => {
  const items = Array.from({ length: 120 }, (_, i) => ({ kind: 'post', id: String(i), title: `t${i}`, fact: '', link: '/', savedAt: i, done: null }));
  const p1 = view(items);
  assert.equal(p1.items.length, 50);
  assert.equal(p1.next, 50);
  const p3 = view(items, { cursor: 100 });
  assert.equal(p3.items.length, 20);
  assert.equal(p3.next, null);
});
