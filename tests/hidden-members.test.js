// The deleted-member account (src/account-delete.js, GHOST) is a placeholder,
// not a person: it never shows in member lists, leaderboards or search.
// docs/redesign/04-practice-gate.md §4 (Lane C3, T2).
const { freePort } = require('./helpers/free-port');
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const hidden = require('../src/members/hidden');
const ranks = require('../src/nexus/ranks');

test('isHiddenMember knows the deleted-member account and nobody else', () => {
  assert.equal(hidden.isHiddenMember('deleted-member'), true);
  assert.equal(hidden.isHiddenMember('asha'), false);
  assert.equal(hidden.isHiddenMember(''), false);
  assert.equal(hidden.isHiddenMember(null), false);
  assert.deepEqual(hidden.withoutHidden([{ username: 'deleted-member' }, { username: 'asha' }]), [{ username: 'asha' }]);
});

test('the hidden name matches account deletion (when that file is present)', () => {
  let mod = null;
  try { mod = require('../src/account-delete'); } catch { /* not merged yet */ }
  if (mod) assert.ok(hidden.isHiddenMember(mod.GHOST), `GHOST "${mod.GHOST}" must be hidden`);
  // Nobody can register it: usernames have no hyphen.
  assert.match(hidden.DELETED_MEMBER, /-/);
});

test('notHiddenSql filters rows in SQL and refuses anything but a column name', () => {
  const db = new DatabaseSync(':memory:');
  db.exec("CREATE TABLE users(username TEXT); INSERT INTO users VALUES ('asha'), ('deleted-member'), (NULL)");
  const rows = db.prepare(`SELECT username FROM users u WHERE ${hidden.notHiddenSql('u.username')} ORDER BY username`).all();
  assert.deepEqual(rows.map((r) => r.username), [null, 'asha']);
  assert.throws(() => hidden.notHiddenSql("username); DROP TABLE users; --"));
  assert.throws(() => hidden.notHiddenSql(''));
});

test('the Nexus leaderboard never ranks the deleted-member account', async () => {
  const db = new DatabaseSync(':memory:');
  db.exec(`CREATE TABLE users(username TEXT PRIMARY KEY, display_name TEXT, avatar TEXT, avatar_url TEXT);
    CREATE TABLE user_bans(username TEXT, lifted_at INTEGER, expires_at INTEGER);
    CREATE TABLE nexus_scores(username TEXT PRIMARY KEY, web_xp INTEGER, web_solved INTEGER, web_level INTEGER, subjects TEXT, week TEXT, week_base_xp INTEGER, updated_at INTEGER);`);
  const week = ranks.weekKey(Date.now());
  const ins = db.prepare('INSERT INTO nexus_scores VALUES (?,?,?,?,?,?,?,?)');
  ins.run('deleted-member', 99999, 999, 11, '{"dsa":100}', week, 0, 1);
  ins.run('asha', 100, 3, 2, '{"dsa":40}', week, 0, 1);
  const all = async (sql, params = []) => db.prepare(sql).all(...params);
  for (const scope of ['all', 'week', 'subject']) {
    const rows = await ranks.leaderboard({ all }, { scope, subject: 'dsa' });
    assert.deepEqual(rows.map((r) => r.username), ['asha'], scope);
    assert.equal(rows[0].rank, 1);
  }
});

// The site's own leaderboard, through the real server. (Member search lives in
// src/routes/auth.js and src/routes/social.js, Lane C2's files: asked in
// docs/redesign/LANES.md §4 to use notHiddenSql there.)
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-hidden-'));
const DB = path.join(tmp, 'test.db');
let proc, base;
let serverLog = '';
const stamp = Date.now().toString(36);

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

let cookie;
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
  const r = await call('POST', '/api/user/register', null, { username: `hm${stamp}`, email: `hm${stamp}@t.io`, password: 'secret123' });
  assert.equal(r.status, 200, JSON.stringify(r.body));
  cookie = r.headers.get('set-cookie').split(';')[0];
  // The placeholder account, with a huge score so it would top every board.
  const db = new DatabaseSync(DB, { timeout: 10000 });
  db.prepare("INSERT OR IGNORE INTO users(username, display_name, created_at) VALUES('deleted-member', 'Deleted member', ?)").run(new Date().toISOString());
  db.prepare("UPDATE users SET xp_override = 999999, solved_override = 9999 WHERE username = 'deleted-member'").run();
  db.close();
});
test.after(async () => {
  if (!proc) return;
  const done = new Promise((r) => proc.once('exit', r));
  proc.kill('SIGKILL');
  await done;
});

test('GET /api/leaderboard leaves the deleted-member account out', async () => {
  for (const type of ['xp', 'solved', 'streak']) {
    const r = await call('GET', `/api/leaderboard?type=${type}&limit=100`, cookie);
    assert.equal(r.status, 200);
    const names = r.body.leaderboard.map((x) => x.username);
    assert.ok(!names.includes('deleted-member'), `${type}: ${names}`);
    assert.ok(names.includes(`hm${stamp}`), `${type}: real members still listed`);
  }
});
