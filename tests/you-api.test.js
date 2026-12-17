// The "You" pages' APIs through the real server (docs/redesign/04 §4.0–4.2):
// GET /api/milestones, GET /api/analytics/summary and the showPoints /
// showStreak settings.
const { freePort } = require('./helpers/free-port');
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-you-'));
const DB = path.join(tmp, 'test.db');
let proc, base;
let serverLog = '';
const stamp = Date.now().toString(36);
const NAME = `yo${stamp}`;
let cookie;

async function waitFor(url) {
  for (let i = 0; i < 160; i++) {
    try { if ((await fetch(url)).ok) return; } catch {}
    if (proc && proc.exitCode !== null) throw new Error(`server exited early (${proc.exitCode}): ${serverLog}`);
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`server not ready within 40s: ${serverLog}`);
}
const call = async (method, p, c, body) => {
  const r = await fetch(`${base}${p}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(c ? { Cookie: c } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: r.status, body: await r.json().catch(() => ({})), headers: r.headers };
};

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
  const r = await call('POST', '/api/user/register', null, { username: NAME, email: `${NAME}@t.io`, password: 'secret123' });
  assert.equal(r.status, 200, JSON.stringify(r.body));
  cookie = r.headers.get('set-cookie').split(';')[0];
  // One solved problem today, two judged submissions, one earned milestone.
  const db = new DatabaseSync(DB, { timeout: 10000 });
  const now = new Date().toISOString();
  const today = now.slice(0, 10);
  db.exec("INSERT INTO problems(platform, problem_id, title, url, rating, tags) VALUES('codeforces','8888Y','Sum it','https://x',1300,'[\"math\"]')");
  const pid = Number(db.prepare("SELECT id FROM problems WHERE problem_id='8888Y'").get().id);
  db.prepare("INSERT INTO progress(username, problem_rowid, status, attempts, solved_at) VALUES(?,?,'solved',2,?)").run(NAME, pid, now);
  const sub = db.prepare("INSERT INTO submissions(username, problem_rowid, code, verdict, submitted_at) VALUES(?,?,'x',?,?)");
  sub.run(NAME, pid, 'WA', now);
  sub.run(NAME, pid, 'AC', now);
  db.prepare("INSERT OR REPLACE INTO daily_activity(username, date, problems_solved, problems_attempted) VALUES(?,?,1,1)").run(NAME, today);
  db.prepare("INSERT OR REPLACE INTO user_achievements(username, achievement_id, progress, unlocked_at) VALUES(?, 'first_blood', 1, ?)").run(NAME, now);
  db.prepare("INSERT OR REPLACE INTO user_achievements(username, achievement_id, progress) VALUES(?, 'solve_10', 1)").run(NAME);
  db.close();
});
test.after(async () => {
  if (!proc) return;
  const done = new Promise((r) => proc.once('exit', r));
  proc.kill('SIGKILL');
  await done;
});

test('both need you signed in', async () => {
  assert.equal((await call('GET', '/api/milestones')).status, 401);
  assert.equal((await call('GET', '/api/analytics/summary')).status, 401);
});

test('GET /api/milestones: plain names, share, next, hidden only counted', async () => {
  const r = await call('GET', '/api/milestones', cookie);
  assert.equal(r.status, 200, JSON.stringify(r.body));
  const v = r.body;
  assert.equal(v.own, true);
  assert.equal(v.counts.earned, 1);
  assert.equal(v.latest.id, 'first_blood');
  assert.equal(v.latest.name, 'Solve your first problem');
  assert.equal(v.membersActive, 1);
  assert.equal(v.latest.share, 1, 'the one active member earned it');
  assert.equal(v.next.length, 5);
  assert.ok(v.counts.hidden >= 4);
  assert.equal(v.counts.total, v.all.length + v.counts.hidden, 'hidden ones are in the total');
  const text = JSON.stringify(v);
  assert.doesNotMatch(text, /night_owl|Night Owl|First Blood|xp_reward/);
  assert.ok(v.all.some((i) => i.group === 'elsewhere'), 'judge-account milestones grouped as Elsewhere');
});

test('GET /api/analytics/summary: the four numbers and the tables', async () => {
  const r = await call('GET', '/api/analytics/summary?period=4w', cookie);
  assert.equal(r.status, 200, JSON.stringify(r.body));
  const s = r.body;
  assert.equal(s.empty, false);
  assert.equal(s.numbers.solved, 1);
  assert.equal(s.numbers.accuracy, 50);
  assert.equal(s.numbers.activeDays, 1);
  assert.deepEqual(s.byBand, [{ band: '1200–1599', solved: 1, attemptsPerSolve: 2 }]);
  assert.equal(s.byTopic[0].topic, 'math');
  assert.equal(s.weekly.length, 12);
  assert.deepEqual(s.lastWeek, { active: 1, of: 7 });
  assert.equal((await call('GET', '/api/analytics/summary?period=all', cookie)).body.period, 'all');
});

test('showPoints is on and showStreak off until a member chooses', async () => {
  let s = (await call('GET', '/api/settings', cookie)).body.settings;
  assert.equal(s.showPoints, '1');
  assert.equal(s.showStreak, '0');
  assert.equal((await call('POST', '/api/settings', cookie, { showPoints: false, showStreak: 'on' })).status, 200);
  s = (await call('GET', '/api/settings', cookie)).body.settings;
  assert.equal(s.showPoints, '0');
  assert.equal(s.showStreak, '1');
  // /api/stats keeps returning XP and the level for the clients that use them.
  const stats = (await call('GET', '/api/stats', cookie)).body;
  assert.ok('totalXp' in stats && stats.level);
});
