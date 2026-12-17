// Saved → Remind me (docs/redesign/05 §12): a reminder is an Inbox row hidden
// until its time, then back unread in Priority with a link to the saved thing.
// Only things in your own saved list; a new time replaces the old one.
const { freePort } = require('./helpers/free-port');
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-remind-'));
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
const AMY = `ramy${stamp}`;
const RAJ = `rraj${stamp}`;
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

const pri = async () => (await call('GET', '/api/social/notifications?view=priority', jar[AMY])).body.groups.filter((g) => g.type === 'reminder');

test('a reminder waits until its time, then is back in Priority, unread', async () => {
  const at = Date.now() + 2 * 3600_000;
  const r = await call('PUT', '/api/saved/remind', jar[AMY], { kind: 'lesson', id: 'dl/place-value', at });
  assert.equal(r.status, 200, JSON.stringify(r.body));
  assert.equal(r.body.at, at);
  assert.deepEqual(await pri(), [], 'hidden until its time');
  const snoozed = (await call('GET', '/api/social/notifications?view=snoozed', jar[AMY])).body.groups;
  assert.equal(snoozed.filter((g) => g.type === 'reminder').length, 1);

  // A new time replaces the old one.
  assert.equal((await call('PUT', '/api/saved/remind', jar[AMY], { kind: 'lesson', id: 'dl/place-value', at: at + 3600_000 })).status, 200);
  assert.equal(sql("SELECT COUNT(*) AS n FROM social_notifications WHERE username = ? AND type = 'reminder'", AMY)[0].n, 1);

  sql("UPDATE social_notifications SET snoozed_until = ? WHERE username = ? AND type = 'reminder'", Date.now() - 1000, AMY);
  const due = await pri();
  assert.equal(due.length, 1);
  assert.equal(due[0].read, false);
  assert.equal(due[0].link, '/courses/dl/place-value');
  assert.equal(due[0].snippet, 'Place value and changing bases');
});

test('only your own saved things, at a time after now', async () => {
  const later = Date.now() + 3600_000;
  assert.equal((await call('PUT', '/api/saved/remind', jar[RAJ], { kind: 'lesson', id: 'dl/place-value', at: later })).status, 404, "not in Raj's list");
  assert.equal((await call('PUT', '/api/saved/remind', jar[AMY], { kind: 'gate', id: 'cse-1991-a-1-i', at: later })).status, 404, 'not saved');
  const past = await call('PUT', '/api/saved/remind', jar[AMY], { kind: 'gate', id: 'cse-2024-1-ga-1', at: Date.now() - 60_000 });
  assert.equal(past.status, 400);
  assert.equal(past.body.error, 'Pick a time after now');
  assert.equal((await call('PUT', '/api/saved/remind', jar[AMY], { kind: 'thing', id: '1', at: later })).status, 400);
  assert.equal((await call('PUT', '/api/saved/remind', null, { kind: 'gate', id: 'cse-2024-1-ga-1', at: later })).status, 401);
  assert.equal((await call('PUT', '/api/saved/remind', jar[AMY], { kind: 'gate', id: 'cse-2024-1-ga-1', at: later })).status, 200);
});
