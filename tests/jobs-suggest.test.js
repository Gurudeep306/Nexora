// Jobs, suggestions while typing (src/jobs/suggest.js): the role inside a job
// title, and roles, skills, companies, cities and openings from the seeded
// made-up openings. No network.
const test = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const root = path.join(__dirname, '..');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-jobs-suggest-'));
process.env.DB_PATH = path.join(tmp, 'test.db');
process.env.NODE_ENV = 'test';
let suggest, roleOf, feed;

test.before(async () => {
  execFileSync(process.execPath, ['scripts/jobs/dev-seed.cjs'], { cwd: root, env: { ...process.env, JOBS_LOGO_DIR: path.join(tmp, 'logos') }, stdio: 'pipe' });
  await require('../src/db').initDb();
  ({ suggest, roleOf } = require('../src/jobs/suggest'));
  feed = require('../src/jobs/feed');
});
test.after(() => fs.rmSync(tmp, { recursive: true, force: true }));

test('a role is the title without its level, team, place or batch', () => {
  assert.equal(roleOf('Senior Data Engineer II, Payments (Pune)'), 'Data Engineer');
  assert.equal(roleOf('Sr. Staff Software Engineer - Cloud'), 'Software Engineer');
  assert.equal(roleOf('Software Engineer Intern | 2027 batch'), 'Software Engineer Intern');
  assert.equal(roleOf('Part-time Python Developer'), 'Python Developer');
  assert.equal(roleOf('Front-end Developer'), 'Front-end Developer');
  assert.equal(roleOf('Engineer'), null, 'one word says too little');
  assert.equal(roleOf('Batch 2027 Hiring Drive'), null);
  assert.equal(roleOf(''), null);
});

test('nothing typed, or nothing known, suggests nothing', async () => {
  for (const q of ['', '   ', '???', 'zzqqxx']) {
    const s = await suggest(q, { openings: 5 });
    assert.deepEqual(Object.values(s).flat(), [], q);
  }
});

test('a skill is found by its name and its other names', async () => {
  const { rows } = await feed.index();
  const here = new Set(rows.filter((r) => r.in_india === 1).flatMap((r) => r.skills.map((s) => s.id)));
  const known = require('../content/jobs/skills.json').skills.filter((s) => here.has(s.id));
  const named = known.find((s) => s.aliases?.length && s.aliases[0].toLowerCase() !== s.name.toLowerCase());
  assert.ok(named, 'the sample openings ask for a skill with another name');
  for (const q of [named.name, named.name.toUpperCase(), named.aliases[0]]) assert.equal((await suggest(q)).skills[0]?.id, named.id, q);
});

test('companies and cities carry the feed’s own counts, and a few of each at most', async () => {
  const { rows } = await feed.index();
  const r = rows.find((x) => x.in_india === 1 && x.citiesIn.length);
  const c = (await suggest(r.company.name)).companies[0];
  assert.equal(c.id, r.company_id);
  assert.equal(c.count, (await feed.search({ company: r.company_id })).total);
  const city = (await suggest(r.citiesIn[0].replace(/-/g, ' '))).cities[0];
  assert.equal(city.count, (await feed.search({ city: city.id })).total);
  for (const q of 'abcdeps') {
    const s = await suggest(q);
    assert.ok(s.roles.length <= 3 && s.skills.length <= 2 && s.companies.length <= 3 && s.cities.length <= 1);
  }
});

test('openings come only when asked for, and hold every word typed', async () => {
  const { rows } = await feed.index();
  const r = rows[0];
  const q = `${r.title.split(' ')[0]} ${r.company.name.split(' ')[0]}`;
  assert.deepEqual((await suggest(q)).openings, []);
  const found = (await suggest(q, { openings: 5 })).openings;
  assert.ok(found.length > 0 && found.length <= 5);
  assert.ok(found.some((o) => o.company === r.company.name));
});
