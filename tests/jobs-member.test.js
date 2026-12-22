// Jobs, what a member keeps (src/jobs/member.js): saved searches with alerts,
// the skills they know, best match, reminders for last dates and next steps
// (once each), and where Nexora teaches a skill. Runs on the seeded made-up
// openings; no network, nothing is pushed anywhere.
const test = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const root = path.join(__dirname, '..');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-jobs-member-'));
process.env.DB_PATH = path.join(tmp, 'test.db');
process.env.NODE_ENV = 'test';
let db, member, feed;
const H = 3600e3;
const ME = 'asha';
const inbox = async () => (await db.all("SELECT ref FROM social_notifications WHERE username = ? AND type = 'job_alert' ORDER BY id", [ME])).map((r) => JSON.parse(r.ref));

test.before(async () => {
  execFileSync(process.execPath, ['scripts/jobs/dev-seed.cjs'], { cwd: root, env: { ...process.env, JOBS_LOGO_DIR: path.join(tmp, 'logos') }, stdio: 'pipe' });
  db = require('../src/db');
  await db.initDb();
  await db.initSocialTables();
  member = require('../src/jobs/member');
  feed = require('../src/jobs/feed');
  await member.ensureMemberSchema();
});
test.after(() => fs.rmSync(tmp, { recursive: true, force: true }));

test('a search is saved once, whatever order its filters come in', async () => {
  const a = await member.addSearch(ME, { name: '  Pune   interns ', query: '?city=pune&type=internship&evil=1' });
  assert.equal(a.name, 'Pune interns');
  assert.equal(a.query, 'city=pune&type=internship');
  assert.equal(a.fresh, 0);
  const b = await member.addSearch(ME, { name: 'Pune', query: 'type=internship&city=pune' });
  assert.equal(b.id, a.id);
  assert.equal((await member.searches(ME)).length, 1);
  await assert.rejects(member.addSearch(ME, { name: 'x', query: 'evil=1' }), { status: 400 });
  await assert.rejects(member.addSearch(ME, { name: ' ', query: 'q=go' }), { status: 400 });
});

test('another member cannot change or remove it', async () => {
  const [s] = await member.searches(ME);
  await assert.rejects(member.changeSearch('ravi', s.id, { name: 'mine now' }), { status: 404 });
  await member.removeSearch('ravi', s.id);
  assert.equal((await member.searches(ME)).length, 1);
});

test('searches have a limit', async () => {
  for (let i = 0; i < member.MAX_SEARCHES; i++) await member.addSearch('many', { name: `s${i}`, query: `q=word${i}` });
  await assert.rejects(member.addSearch('many', { name: 'one more', query: 'q=more' }), { status: 409 });
  await db.run("DELETE FROM jobs_searches WHERE username = 'many'");
});

test('the count is the feed’s own count for the same filters', async () => {
  const s = await member.addSearch(ME, { name: 'Freshers', query: 'exp=0-1&where=india' });
  const { total } = await feed.search({ where: 'india', exp_from: '0', exp_to: '1' });
  assert.ok(total > 0);
  assert.equal(s.total, total);
  await member.removeSearch(ME, s.id);
});

test('new openings are announced once, at most twice a day, and never with alerts off', async () => {
  const [s] = await member.searches(ME);
  await member.changeSearch(ME, s.id, { alert: false });
  const now = Date.now();
  const set = (t) => db.run('UPDATE jobs_searches SET notified_at = ? WHERE id = ?', [new Date(t).toISOString(), s.id]);
  await set(now - 400 * 24 * H);
  assert.equal((await member.step(now)).searches, 0, 'alerts off');
  await db.run('UPDATE jobs_searches SET alert = 1 WHERE id = ?', [s.id]);
  assert.equal((await member.step(now)).searches, 1);
  assert.equal((await member.step(now)).searches, 0, 'not twice');
  assert.equal((await member.step(now + 13 * H)).searches, 0, 'nothing new since');
  await set(now - 2 * H);
  assert.equal((await member.step(now)).searches, 0, 'too soon');
  const [n] = await inbox();
  assert.match(n.title, /^\d+ new openings?: Pune$/);
  assert.match(n.link, /^\/jobs\?.*sort=new/);
});

test('skills: unknown ones are dropped, and best match puts the most shared first', async () => {
  const got = await member.setSkills(ME, ['python', 'python', 'no-such-skill', 'algorithms']);
  assert.deepEqual(got.map((s) => s.id), ['python', 'algorithms']);
  await assert.rejects(member.setSkills(ME, 'python'), { status: 400 });
  const mine = new Set(got.map((s) => s.name));
  const { items } = await feed.search({ where: 'world', sort: 'match', have: 'python,algorithms', limit: '30' });
  const share = items.map((j) => j.skills.filter((x) => mine.has(x)).length / Math.max(4, j.skills.length));
  assert.ok(share[0] > 0);
  for (let i = 1; i < share.length; i++) assert.ok(share[i] <= share[i - 1] + 1e-9, `row ${i} matches better than the one above`);
});

test('a saved opening closing soon and a next step are each reminded once', async () => {
  const before = (await inbox()).length;
  const now = Date.now();
  const at = new Date(now).toISOString();
  const day = new Date(now + 5.5 * H).toISOString().slice(0, 10);
  const [a, b] = await db.all("SELECT id FROM jobs_openings WHERE status = 'open' ORDER BY id LIMIT 2");
  await db.run('UPDATE jobs_openings SET closes_at = ? WHERE id = ?', [new Date(now + 20 * H).toISOString(), a.id]);
  await db.run('UPDATE jobs_openings SET closes_at = NULL WHERE id = ?', [b.id]);
  const add = (id, state, next, what) => db.run('INSERT INTO jobs_tracker (username, opening_id, state, created_at, updated_at, next_at, next_what) VALUES (?,?,?,?,?,?,?)', [ME, id, state, at, at, next, what]);
  await add(a.id, 'saved', null, null);
  await add(b.id, 'applied', day, 'Online test');
  assert.equal((await member.step(now)).reminders, 2);
  assert.equal((await member.step(now + H)).reminders, 0);
  const titles = (await inbox()).slice(before).map((n) => n.title);
  assert.ok(titles.some((t) => /^Last date (today|tomorrow): /.test(t)), titles.join(' / '));
  assert.ok(titles.some((t) => /^Online test today: /.test(t)), titles.join(' / '));
  // A new day for the step is a new reminder.
  await db.run('UPDATE jobs_tracker SET next_what = ? WHERE opening_id = ? AND username = ?', ['Interview', b.id, ME]);
  assert.equal((await member.step(now + 2 * H)).reminders, 1);
});

test('the weekly summary: Monday from 9 AM in India, once, only for members who asked', async () => {
  const monday = Date.parse('2027-01-04T04:00:00Z'); // 9:30 AM in India
  assert.equal(member.weekOf(monday), '2027-01-04');
  assert.equal(member.weekOf(monday - H), '2026-12-28', 'before 9 AM it is still last week');
  await member.setSkills('meera', ['python']);
  assert.equal(await member.weeklyOf('meera'), false, 'never on by itself');
  await member.setSkills('meera', ['python', 'java', 'javascript', 'sql', 'react'], true);
  assert.equal(await member.weeklyOf('meera'), true);
  await member.setSkills('meera', ['python', 'java', 'javascript', 'sql', 'react']);
  assert.equal(await member.weeklyOf('meera'), true, 'changing skills alone keeps it');
  const row = await db.get("SELECT weekly_for FROM jobs_skills WHERE username = 'meera'");
  assert.equal(row.weekly_for, member.weekOf(Date.now()), 'starts with the next Monday');
  await db.run('UPDATE jobs_openings SET first_seen = ?', [new Date(monday - 24 * H).toISOString()]);
  await feed.reload();
  await db.run("UPDATE jobs_skills SET weekly_for = '2026-12-28' WHERE username = 'meera'");
  assert.equal((await member.step(monday + 72 * H)).weekly, 0, 'not on a Thursday');
  assert.equal((await member.step(monday)).weekly, 1);
  assert.equal((await member.step(monday + 5 * H)).weekly, 0);
  const n = JSON.parse((await db.get("SELECT ref FROM social_notifications WHERE username = 'meera' ORDER BY id DESC LIMIT 1")).ref);
  assert.match(n.title, /^This week: \d+ new openings? for the skills you know/);
  assert.equal(n.link, '/jobs?posted=7&sort=match');
});

test('"Learn on Nexora" names real skills and published places only', () => {
  const { learn } = require('../content/jobs/skill-learn.json');
  const ids = new Set(require('../content/jobs/skills.json').skills.map((s) => s.id));
  const app = fs.readFileSync(path.join(root, 'client/src/App.tsx'), 'utf8');
  const tree = JSON.stringify(require('../content/courses/_tree.json'));
  for (const [id, x] of Object.entries(learn)) {
    assert.ok(ids.has(id), `${id} is not a skill the reader knows`);
    assert.ok(x.label, id);
    const course = /^\/courses\/([a-z0-9-]+)$/.exec(x.to);
    if (course) assert.ok(tree.includes(`"${course[1]}"`), `${x.to} is not in the course tree`);
    else assert.ok(app.includes(x.to.replace(/^\//, '')), `${x.to} is not a page`);
  }
});

test('pay with only a top figure says so; one stated figure stays as stated', () => {
  const pay = (min, max) => feed.payText({ pay_min: min, pay_max: max, pay_currency: 'INR', pay_period: 'year' });
  assert.equal(pay(null, 1e6), 'Up to ₹10L a year');
  assert.equal(pay(8e5, null), '₹8L a year');
  assert.equal(pay(8e5, 1e6), '₹8L–₹10L a year');
  assert.equal(pay(1e6, 1e6), '₹10L a year');
});
