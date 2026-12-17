// Deleting your own account (the owner's answer 67; src/account-delete.js):
// profile, progress, messages and sessions go; public posts, comments, shared
// handwritten solutions and public videos stay as "Deleted member"; other
// members' threads stay whole; no row anywhere still names the member.
const { freePort } = require('./helpers/free-port');
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { USER_COLUMNS, GHOST } = require('../src/account-delete');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-delete-'));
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
const OWNER = `downr${stamp}`;
const AMY = `damy${stamp}`;
const ZED = `dzed${stamp}`;
const OAU = `doau${stamp}`;
const PASS = 'quiet meadow 9753';
const jar = {};
const ids = {};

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
  for (const u of [OWNER, AMY, ZED, OAU]) {
    const r = await call('POST', '/api/user/register', null, { username: u, email: `${u}@t.io`, password: PASS });
    assert.equal(r.status, 200, JSON.stringify(r.body));
    jar[u] = cookieOf(r);
  }
  // Amy's post, with Zed's comment and like; Zed's own post; Zed follows Amy.
  const amyPost = await call('POST', '/api/social/posts', jar[AMY], { body: 'Prim or Kruskal for dense graphs?' });
  ids.amyPost = amyPost.body.post?.id ?? amyPost.body.id;
  const zedPost = await call('POST', '/api/social/posts', jar[ZED], { body: 'Prim with a heap, every time.' });
  ids.zedPost = zedPost.body.post?.id ?? zedPost.body.id;
  assert.ok(ids.amyPost && ids.zedPost);
  assert.equal((await call('POST', `/api/social/posts/${ids.amyPost}/comments`, jar[ZED], { body: 'Prim, since E is near V squared.' })).status, 200);
  assert.equal((await call('POST', `/api/social/posts/${ids.amyPost}/comments`, jar[AMY], { body: 'Thanks!' })).status, 200);
  assert.equal((await call('PUT', `/api/social/posts/${ids.amyPost}/like`, jar[ZED])).status, 200);
  assert.equal((await call('PUT', `/api/social/follow/${AMY}`, jar[ZED])).status, 200);
  // Amy asks to see fewer posts like Zed's (the row names Zed as the author).
  assert.equal((await call('POST', `/api/social/posts/${ids.zedPost}/less`, jar[AMY])).status, 200);
  // A chat between them.
  const dm = await call('POST', '/api/chat/dm', jar[ZED], { username: AMY });
  ids.conv = dm.body.id;
  assert.equal((await call('POST', `/api/chat/conversations/${ids.conv}/messages`, jar[ZED], { body: 'My phone number is in my bio' })).status, 200);
  assert.equal((await call('POST', `/api/chat/conversations/${ids.conv}/messages`, jar[AMY], { body: 'Got it' })).status, 200);
  // Progress, a saved problem, and handwritten work and videos (tables made the way their routers make them).
  sql('INSERT INTO gate_qstate(username, question_id, bookmarked, attempts, correct, last_at) VALUES(?,?,?,?,?,?)', ZED, 'cse-2024-1-ga-1', 1, 2, 1, Date.now());
  sql(`CREATE TABLE IF NOT EXISTS hand_solutions (id TEXT PRIMARY KEY, username TEXT NOT NULL, kind TEXT NOT NULL, target TEXT NOT NULL, source TEXT NOT NULL,
       images TEXT NOT NULL, note TEXT NOT NULL DEFAULT '', visibility TEXT NOT NULL DEFAULT 'private', created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL)`);
  sql("INSERT INTO hand_solutions VALUES('h-private',?,'gate','q1','upload','[]','','private',1,1)", ZED);
  sql("INSERT INTO hand_solutions VALUES('h-shared',?,'gate','q1','upload','[]','','shared',1,1)", ZED);
  sql(`CREATE TABLE IF NOT EXISTS explain_videos (id TEXT PRIMARY KEY, username TEXT NOT NULL, kind TEXT NOT NULL, target TEXT NOT NULL, title TEXT NOT NULL,
       note TEXT NOT NULL DEFAULT '', source TEXT NOT NULL, mime TEXT NOT NULL, size INTEGER NOT NULL, duration_ms INTEGER NOT NULL,
       visibility TEXT NOT NULL DEFAULT 'public', status TEXT NOT NULL DEFAULT 'uploading', created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL)`);
  sql("INSERT INTO explain_videos(id, username, kind, target, title, source, mime, size, duration_ms, visibility, status, created_at, updated_at) VALUES('v-public',?,'gate','q1','Why Prim','camera','video/webm',1,1,'public','ready',1,1)", ZED);
  sql("INSERT INTO explain_videos(id, username, kind, target, title, source, mime, size, duration_ms, visibility, status, created_at, updated_at) VALUES('v-draft',?,'gate','q1','Draft','camera','video/webm',1,1,'public','uploading',1,1)", ZED);
});
test.after(async () => {
  if (!proc) return;
  const done = new Promise((r) => proc.once('exit', r));
  proc.kill('SIGKILL');
  await done;
  fs.rmSync(tmp, { recursive: true, force: true });
});

test('it asks for the username and the password; guests and the owner are refused', async () => {
  assert.equal((await call('DELETE', '/api/me', null, { confirm: ZED })).status, 401);
  assert.equal((await call('DELETE', '/api/me', jar[ZED], { confirm: 'someone', password: PASS })).status, 400);
  const wrong = await call('DELETE', '/api/me', jar[ZED], { confirm: ZED, password: 'not my password' });
  assert.equal(wrong.status, 403);
  assert.equal(wrong.body.code, 'password');
  assert.equal((await call('DELETE', '/api/me', jar[OWNER], { confirm: OWNER, password: PASS })).status, 409);
  assert.equal(sql('SELECT COUNT(*) AS n FROM users WHERE username = ?', ZED)[0].n, 1, 'nothing deleted yet');
});

test('deleting: personal data gone, public content kept as Deleted member, threads whole', async () => {
  const r = await call('DELETE', '/api/me', jar[ZED], { confirm: ZED, password: PASS });
  assert.equal(r.status, 200, JSON.stringify(r.body));

  // Signed out everywhere, and can't sign in again.
  const status = await call('GET', '/api/auth/status', jar[ZED]);
  assert.ok(!status.body.user, 'the old session is gone');
  assert.notEqual((await call('POST', '/api/user/login', null, { username: ZED, password: PASS })).status, 200);

  // Kept under the deleted-member name.
  assert.equal(sql('SELECT username FROM social_posts WHERE id = ?', ids.zedPost)[0].username, GHOST);
  const comments = sql('SELECT username, body FROM social_comments WHERE post_id = ? ORDER BY id', ids.amyPost);
  assert.deepEqual(comments.map((c) => c.username), [GHOST, AMY], "Amy's thread keeps both comments");
  assert.equal(sql("SELECT username FROM hand_solutions WHERE id = 'h-shared'")[0].username, GHOST);
  assert.equal(sql("SELECT COUNT(*) AS n FROM hand_solutions WHERE id = 'h-private'")[0].n, 0);
  assert.equal(sql("SELECT username FROM explain_videos WHERE id = 'v-public'")[0].username, GHOST);
  assert.equal(sql("SELECT COUNT(*) AS n FROM explain_videos WHERE id = 'v-draft'")[0].n, 0);
  assert.equal(sql('SELECT display_name FROM users WHERE username = ?', GHOST)[0].display_name, 'Deleted member');

  // Messages: the words are gone, Amy's conversation keeps its shape.
  const msgs = sql('SELECT username, body, deleted FROM chat_messages WHERE conversation_id = ? ORDER BY id', ids.conv);
  assert.deepEqual(msgs.map((m) => [m.username, m.body, m.deleted]), [[GHOST, '', 1], [AMY, 'Got it', 0]]);
  assert.equal((await call('GET', '/api/chat/conversations', jar[AMY])).status, 200);

  // Amy's "show fewer" choice about Zed is gone with him.
  assert.equal(sql('SELECT COUNT(*) AS n FROM social_less WHERE author = ?', ZED)[0].n, 0);

  // Amy's own post and the like count without Zed.
  assert.equal(sql('SELECT COUNT(*) AS n FROM social_posts WHERE id = ?', ids.amyPost)[0].n, 1);
  assert.equal(sql('SELECT COUNT(*) AS n FROM social_likes WHERE post_id = ?', ids.amyPost)[0].n, 0);

  // Recorded.
  assert.equal(sql("SELECT COUNT(*) AS n FROM audit_log WHERE action = 'account.delete' AND target = ?", ZED)[0].n, 1);
});

test('no row anywhere still names the member (except the audit log)', () => {
  const tables = sql("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").map((t) => t.name);
  const left = [];
  for (const t of tables) {
    if (t === 'audit_log') continue;
    // Counts of failed sign-ins hold whatever name was typed, account or not (src/login-throttle.js),
    // so the sign-in attempt above, made after the deletion, adds one. It names no account.
    if (t === 'login_fail') continue;
    const cols = sql(`PRAGMA table_info(${t})`).map((c) => c.name).filter((c) => USER_COLUMNS.has(c));
    for (const c of cols) {
      const n = sql(`SELECT COUNT(*) AS n FROM ${t} WHERE ${c} = ?`, ZED)[0].n;
      if (n) left.push(`${t}.${c}: ${n}`);
    }
  }
  const sessions = sql("SELECT COUNT(*) AS n FROM sessions WHERE sess LIKE ?", `%"${ZED}"%`)[0].n;
  assert.deepEqual(left, []);
  assert.equal(sessions, 0);
});

test('an account with no password needs a recent sign-in', async () => {
  sql('UPDATE users SET password_hash = NULL WHERE username = ?', OAU);
  const r = await call('DELETE', '/api/me', jar[OAU], { confirm: OAU });
  assert.equal(r.status, 200, JSON.stringify(r.body));
  assert.equal(sql('SELECT COUNT(*) AS n FROM users WHERE username = ?', OAU)[0].n, 0);
});
