// The Problems page's overview (GET /api/problems/summary): counts per judge
// and difficulty band come from the catalog, the solved counts only from the
// signed-in member's own progress, and the problem of the day is one rated
// 800–1600 problem, the same for everyone on a date.
const { freePort } = require('./helpers/free-port');
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-summary-'));
const DB = path.join(tmp, 'test.db');
const stamp = Date.now().toString(36);
let proc, base, alice, bob;
let serverLog = '';

async function waitFor(url) {
  for (let i = 0; i < 160; i++) {
    try {
      if ((await fetch(url)).ok) return;
    } catch {}
    if (proc && proc.exitCode !== null) throw new Error(`server exited early (${proc.exitCode}): ${serverLog}`);
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`server not ready within 40s: ${serverLog}`);
}
async function signup(name) {
  const r = await fetch(`${base}/api/user/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: name, email: `${name}@t.io`, password: 'secret123' }),
  });
  assert.equal(r.status, 200, `register ${name}`);
  return r.headers.get('set-cookie').split(';')[0];
}
const summary = async (cookie) => (await fetch(`${base}/api/problems/summary`, { headers: { Cookie: cookie } })).json();

test.before(async () => {
  const port = await freePort();
  base = `http://127.0.0.1:${port}`;
  proc = spawn(process.execPath, ['src/server.js'], {
    cwd: path.join(__dirname, '..'),
    env: { ...process.env, PORT: String(port), NODE_ENV: 'test', JUDGE_MODE: 'local', DB_PATH: DB, DISABLE_PUPPETEER: '1', DISABLE_SCRAPER: '1' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  proc.stdout.on('data', (d) => (serverLog += d));
  proc.stderr.on('data', (d) => (serverLog += d));
  await waitFor(`${base}/api/health`);
  alice = await signup(`al${stamp}`);
  bob = await signup(`bo${stamp}`);
  const { DatabaseSync } = require('node:sqlite');
  const db = new DatabaseSync(DB, { timeout: 10000 });
  try {
    const add = db.prepare('INSERT INTO problems(platform, problem_id, title, url, rating, tags) VALUES (?,?,?,?,?,?)');
    // codeforces: 3 easy, 2 medium, 1 hard; atcoder: 1 unrated, 1 easy
    for (const [plat, pid, rating] of [
      ['codeforces', 'A1', 800],
      ['codeforces', 'A2', 900],
      ['codeforces', 'A3', 1100],
      ['codeforces', 'B1', 1300],
      ['codeforces', 'B2', 1500],
      ['codeforces', 'C1', 2000],
      ['atcoder', 'x1', 0],
      ['atcoder', 'x2', 1000],
    ])
      add.run(plat, pid, `${plat} ${pid}`, `https://x/${plat}/${pid}`, rating, '[]');
    const id = (pid) => db.prepare('SELECT id FROM problems WHERE problem_id = ?').get(pid).id;
    const prog = db.prepare('INSERT INTO progress(username, problem_rowid, status, attempts) VALUES (?,?,?,?)');
    prog.run(`al${stamp}`, id('A1'), 'solved', 1);
    prog.run(`al${stamp}`, id('B1'), 'solved', 2);
    prog.run(`al${stamp}`, id('C1'), 'attempted', 3);
  } finally {
    db.close();
  }
});
test.after(async () => {
  if (!proc) return;
  const done = new Promise((r) => proc.once('exit', r));
  proc.kill('SIGKILL');
  await done;
});

test('counts per judge and band come from the catalog', async () => {
  const s = await summary(alice);
  assert.equal(s.ok, true);
  assert.equal(s.total, 8);
  assert.deepEqual(s.platforms, [
    { id: 'codeforces', count: 6 },
    { id: 'atcoder', count: 2 },
  ]);
  assert.equal(s.bands.easy.total, 4);
  assert.equal(s.bands.medium.total, 2);
  assert.equal(s.bands.hard.total, 1);
  assert.equal(s.bands.unrated.total, 1);
});

test('solved counts are your own', async () => {
  const a = await summary(alice);
  assert.equal(a.solved, 2);
  assert.equal(a.attempted, 1);
  assert.equal(a.bands.easy.solved, 1);
  assert.equal(a.bands.medium.solved, 1);
  assert.equal(a.bands.hard.solved, 0);
  const b = await summary(bob);
  assert.equal(b.solved, 0);
  assert.equal(b.attempted, 0);
});

test('the problem of the day is rated 800-1600 and the same for everyone', async () => {
  const a = await summary(alice);
  const b = await summary(bob);
  assert.ok(a.daily, 'a daily problem');
  assert.equal(a.daily.id, b.daily.id);
  assert.ok(a.daily.rating >= 800 && a.daily.rating <= 1600);
  assert.match(a.daily.day, /^\d{4}-\d{2}-\d{2}$/);
});
