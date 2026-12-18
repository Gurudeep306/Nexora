// The Inbox (docs/redesign/05 §7, src/inbox.js): read and unread, snooze that
// comes back at its time or earlier on new activity, clear kept 30 days, bulk
// actions that only touch your own rows, priority by type, and likes on one
// post in one day shown as one row.
const { freePort } = require('./helpers/free-port');
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-inbox-'));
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
const names = ['ann', 'bob', 'cat', 'dev'].map((n) => `${n}${stamp}`);
const [ANN, BOB, CAT, DEV] = names;
const jar = {};
let postId;

const inbox = async (view = 'all') => {
  const r = await call('GET', `/api/social/notifications?view=${view}`, jar[ANN]);
  assert.equal(r.status, 200, JSON.stringify(r.body));
  return r.body;
};
const likeGroup = (b) => b.groups.find((g) => g.type === 'like');
const commentGroup = (b) => b.groups.find((g) => g.type === 'comment');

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
  for (const u of names) {
    const r = await call('POST', '/api/user/register', null, { username: u, email: `${u}@t.io`, password: 'quiet meadow 9753' });
    assert.equal(r.status, 200, JSON.stringify(r.body));
    jar[u] = cookieOf(r);
  }
  const p = await call('POST', '/api/social/posts', jar[ANN], { body: 'Why does Dijkstra fail with negative edges?' });
  assert.equal(p.status, 200, JSON.stringify(p.body));
  postId = p.body.post?.id ?? p.body.id;
  assert.ok(postId, JSON.stringify(p.body));
  const l1 = await call('PUT', `/api/social/posts/${postId}/like`, jar[BOB]);
  assert.equal(l1.status, 200, JSON.stringify(l1.body));
  assert.equal((await call('PUT', `/api/social/posts/${postId}/like`, jar[CAT])).status, 200);
  const c = await call('POST', `/api/social/posts/${postId}/comments`, jar[BOB], { body: 'Because a shorter path can appear later.' });
  assert.equal(c.status, 200, JSON.stringify(c.body));
});
test.after(async () => {
  if (!proc) return;
  const done = new Promise((r) => proc.once('exit', r));
  proc.kill('SIGKILL');
  await done;
  fs.rmSync(tmp, { recursive: true, force: true });
});

test('likes on one post in one day are one row; priority holds only what needs you', async () => {
  const all = await inbox('all');
  const likes = likeGroup(all);
  assert.equal(likes.actor_count, 2, 'no row per like');
  assert.equal(likes.ids.length, 2);
  assert.equal(likes.priority, false);
  assert.equal(all.unread, 3);
  const pri = await inbox('priority');
  assert.ok(commentGroup(pri), 'a comment needs you');
  assert.equal(likeGroup(pri), undefined, 'likes are not priority');
});

test('read and unread, one at a time', async () => {
  const id = commentGroup(await inbox()).id;
  assert.equal((await call('PATCH', `/api/social/notifications/${id}`, jar[ANN], { read: true })).status, 200);
  assert.equal(commentGroup(await inbox()).read, true);
  assert.equal((await inbox()).unread, 2);
  assert.equal((await call('PATCH', `/api/social/notifications/${id}`, jar[ANN], { read: false })).status, 200);
  assert.equal(commentGroup(await inbox()).read, false);
  assert.equal((await call('PATCH', `/api/social/notifications/${id}`, jar[ANN], {})).status, 400, 'nothing to change');
  assert.equal((await call('PATCH', `/api/social/notifications/${id}`, jar[ANN], { read: 'yes' })).status, 400);
});

test('only your own rows: someone else gets 404 or changes nothing', async () => {
  const ids = likeGroup(await inbox()).ids;
  assert.equal((await call('PATCH', `/api/social/notifications/${ids[0]}`, jar[BOB], { read: true })).status, 404);
  const bulk = await call('POST', '/api/social/notifications/bulk', jar[BOB], { ids, action: 'clear' });
  assert.equal(bulk.status, 200);
  assert.equal(bulk.body.changed, 0);
  assert.ok(likeGroup(await inbox()), 'still in Ann\'s inbox');
  assert.equal((await call('POST', '/api/social/notifications/bulk', null, { ids, action: 'clear' })).status, 401);
});

test('snooze: hidden until its time, then back unread; earlier on new activity', async () => {
  const later = Date.now() + 3600_000;
  assert.equal((await call('PATCH', `/api/social/notifications/1`, jar[ANN], { snoozeUntil: Date.now() - 1000 })).body.error, 'Pick a time after now');

  // The like row: snoozed in bulk, back early when someone else likes the post.
  const likeIds = likeGroup(await inbox()).ids;
  const s = await call('POST', '/api/social/notifications/bulk', jar[ANN], { ids: likeIds, action: 'snooze', until: later });
  assert.equal(s.body.changed, 2);
  assert.equal(likeGroup(await inbox()), undefined, 'hidden while snoozed');
  assert.equal(likeGroup(await inbox('snoozed')).snoozed_until, later);
  assert.equal((await call('PUT', `/api/social/posts/${postId}/like`, jar[DEV])).status, 200);
  const back = likeGroup(await inbox());
  assert.ok(back, 'new activity on the post brings it back');
  assert.equal(back.actor_count, 3);
  assert.equal(likeGroup(await inbox('snoozed')), undefined);

  // The comment: snoozed, then its time passes.
  const c = commentGroup(await inbox());
  await call('PATCH', `/api/social/notifications/${c.id}`, jar[ANN], { read: true });
  assert.equal((await call('PATCH', `/api/social/notifications/${c.id}`, jar[ANN], { snoozeUntil: new Date(later).toISOString() })).status, 200);
  assert.equal(commentGroup(await inbox()), undefined);
  const before = (await inbox()).unread;
  sql('UPDATE social_notifications SET snoozed_until = ? WHERE id = ?', Date.now() - 1000, c.id);
  const due = commentGroup(await inbox());
  assert.ok(due, 'back at its time');
  assert.equal(due.read, false, 'comes back unread');
  assert.equal(due.snoozed_until, null);
  assert.equal((await inbox()).unread, before + 1);
});

test('clear: moves to Cleared, undo brings it back, gone after 30 days', async () => {
  const c = commentGroup(await inbox());
  assert.equal((await call('PATCH', `/api/social/notifications/${c.id}`, jar[ANN], { cleared: true })).status, 200);
  assert.equal(commentGroup(await inbox()), undefined);
  assert.equal(commentGroup(await inbox('priority')), undefined);
  assert.ok(commentGroup(await inbox('cleared')).cleared_at);
  assert.equal((await call('POST', '/api/social/notifications/bulk', jar[ANN], { ids: [c.id], action: 'unclear' })).body.changed, 1);
  assert.ok(commentGroup(await inbox()), 'undo');
  await call('PATCH', `/api/social/notifications/${c.id}`, jar[ANN], { cleared: true });
  sql('UPDATE social_notifications SET cleared_at = ? WHERE id = ?', Date.now() - 31 * 24 * 3600_000, c.id);
  assert.equal(commentGroup(await inbox('cleared')), undefined);
  assert.equal(sql('SELECT COUNT(*) AS n FROM social_notifications WHERE id = ?', c.id)[0].n, 0, 'deleted for good');
});

test('bulk input is checked', async () => {
  const bad = (body) => call('POST', '/api/social/notifications/bulk', jar[ANN], body);
  assert.equal((await bad({ ids: [], action: 'read' })).status, 400);
  assert.equal((await bad({ ids: [1], action: 'explode' })).status, 400);
  assert.equal((await bad({ ids: Array.from({ length: 201 }, (_, i) => i + 1), action: 'read' })).status, 400);
  assert.equal((await bad({ ids: [1], action: 'snooze' })).status, 400, 'snooze needs a time');
});
