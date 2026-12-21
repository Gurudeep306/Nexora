// Milestones (docs/redesign/04-practice-gate.md §4.1): plain names, the next
// five within reach, "% of members", and hidden milestones never described
// before they are earned.
const test = require('node:test');
const assert = require('node:assert/strict');
const { DatabaseSync } = require('node:sqlite');
const m = require('../src/milestones');

const row = (id, o = {}) => ({ id, title: id, title_plain: null, description: '', category: 'solve', target: 10, progress: 0, unlocked_at: null, hidden: 0, ...o });

test('every built-in achievement has a plain name, and judge badges read plainly', () => {
  for (const [id, name] of Object.entries(m.PLAIN_TITLES)) {
    assert.ok(name.length > 5, id);
    assert.doesNotMatch(name, /Blood|Warrior|Beast|Legend|Demon|Centurion|XP/i, `${id}: ${name}`);
  }
  assert.equal(m.plainTitle({ id: 'first_blood', title: 'First Blood' }), 'Solve your first problem');
  assert.equal(
    m.plainTitle({ id: 'codeforces_solved_100', title: 'Codeforces Gold', description: 'Solve 100 problems on Codeforces (linked account)' }),
    'Solve 100 problems on Codeforces',
  );
  for (const def of require('../src/accounts').badgeDefs()) {
    assert.doesNotMatch(m.plainTitle({ id: def[0], title: def[1], description: def[2] }), /linked account/);
  }
});

test('hidden milestones are counted, never described, until earned', () => {
  const rows = [
    row('solve_10', { progress: 3 }),
    row('night_owl', { hidden: 1, title: 'Night Owl', description: 'Solve at midnight', category: 'special', target: 1 }),
    row('early_bird', { hidden: 1, category: 'special', target: 1, unlocked_at: '2026-12-01T06:00:00Z' }),
  ];
  const v = m.buildMilestones(rows, { active: 10, shares: {} });
  assert.equal(v.counts.hidden, 1);
  assert.equal(v.counts.total, 3);
  const json = JSON.stringify(v);
  assert.doesNotMatch(json, /night_owl|Night Owl|midnight/);
  // Earned hidden ones are shown like any other.
  assert.ok(v.earned.some((i) => i.id === 'early_bird'));
  assert.ok(v.all.some((i) => i.id === 'early_bird'));
});

test('"Next" is the five closest, with exact remaining counts, and the default until something is earned', () => {
  const rows = [
    row('a', { target: 5, progress: 4 }), // 80%
    row('b', { target: 100, progress: 61 }), // 61%
    row('c', { target: 10, progress: 6 }), // 60%, 4 left
    row('d', { target: 5, progress: 3 }), // 60%, 2 left -> before c
    row('e', { target: 1, progress: 0 }),
    row('f', { target: 500, progress: 0 }),
    row('g', { target: 3, progress: 9 }), // over target -> capped, but not earned
  ];
  const v = m.buildMilestones(rows, null);
  assert.equal(v.defaultTab, 'next');
  assert.deepEqual(v.next.map((i) => i.id), ['g', 'a', 'b', 'd', 'c']);
  assert.equal(v.next.find((i) => i.id === 'a').remaining, 1);
  assert.equal(v.next.find((i) => i.id === 'g').progress, 3);
  assert.equal(v.next.find((i) => i.id === 'g').remaining, 0);
  for (const i of v.all) {
    assert.equal(i.share, null, 'no share while nothing is measured');
    assert.ok(!('xp_reward' in i) && !('icon' in i), 'no XP or icon art');
  }
  const earned = m.buildMilestones([row('a', { unlocked_at: '2026-12-12T10:00:00Z' }), row('b', { unlocked_at: '2026-11-01T10:00:00Z' })], null);
  assert.equal(earned.defaultTab, 'earned');
  assert.equal(earned.latest.id, 'a');
});

test('judge-account milestones are grouped as "Elsewhere"', () => {
  const v = m.buildMilestones([row('codeforces_rated_1900', { category: 'platforms', target: 1 }), row('solve_10')], null);
  assert.equal(v.all.find((i) => i.id === 'codeforces_rated_1900').group, 'elsewhere');
  assert.deepEqual(v.groups.map((g) => g.group).sort(), ['elsewhere', 'solve']);
});

test("someone else's page shows earned milestones only", () => {
  const v = m.buildMilestones([row('a', { unlocked_at: '2026-12-12T10:00:00Z' }), row('b', { progress: 5 }), row('h', { hidden: 1 })], null, { own: false });
  assert.deepEqual(v.earned.map((i) => i.id), ['a']);
  assert.equal(v.next, undefined);
  assert.equal(v.all, undefined);
  assert.doesNotMatch(JSON.stringify(v), /"h"|hidden/);
});

test('share = active members who earned it ÷ members active in the last 90 days', async () => {
  const db = new DatabaseSync(':memory:');
  db.exec(`CREATE TABLE daily_activity(username TEXT, date TEXT, problems_solved INTEGER, problems_attempted INTEGER);
    CREATE TABLE user_achievements(username TEXT, achievement_id TEXT, progress INTEGER, unlocked_at TEXT);`);
  const now = Date.parse('2026-12-17T12:00:00Z');
  const da = db.prepare('INSERT INTO daily_activity VALUES (?,?,?,?)');
  da.run('a', '2026-12-10', 1, 1);
  da.run('a', '2026-12-11', 2, 2); // one member, two days
  da.run('b', '2026-11-01', 0, 1);
  da.run('c', '2026-10-01', 1, 1);
  da.run('d', '2026-12-01', 1, 0);
  da.run('old', '2026-01-01', 5, 5); // not active in 90 days
  da.run('idle', '2026-12-15', 0, 0); // a row with no work
  da.run('deleted-member', '2026-12-15', 9, 9); // a placeholder, never counted
  const ua = db.prepare('INSERT INTO user_achievements VALUES (?,?,?,?)');
  ua.run('a', 'first_blood', 1, '2026-12-10');
  ua.run('b', 'first_blood', 1, '2026-11-01');
  ua.run('old', 'first_blood', 1, '2026-01-01'); // inactive: not counted
  ua.run('c', 'solve_10', 4, null); // in progress: not earned
  ua.run('deleted-member', 'first_blood', 1, '2026-12-15');
  const all = async (sql, p = []) => db.prepare(sql).all(...p);
  const get = async (sql, p = []) => db.prepare(sql).get(...p);
  const s = await m.computeShares({ all, get }, { now });
  assert.equal(s.active, 4); // a, b, c, d
  assert.deepEqual(s.shares.first_blood, { earned: 2, share: 0.5 });
  assert.equal(s.shares.solve_10, undefined);
  const v = m.buildMilestones([row('first_blood', { target: 1 }), row('solve_10')], s);
  assert.equal(v.all.find((i) => i.id === 'first_blood').share, 0.5);
  assert.equal(v.all.find((i) => i.id === 'solve_10').share, 0);
});

test('seedMilestoneNames fills plain names and the hidden flags once', async () => {
  const db = new DatabaseSync(':memory:');
  db.exec("CREATE TABLE achievements(id TEXT PRIMARY KEY, title TEXT, description TEXT, title_plain TEXT, hidden INTEGER DEFAULT 0)");
  db.exec("INSERT INTO achievements(id, title, description) VALUES ('first_blood','First Blood','Solve your first problem'), ('night_owl','Night Owl','Solve at midnight'), ('x_new','X','Do the thing')");
  const all = async (sql, p = []) => db.prepare(sql).all(...p);
  let writes = 0;
  const run = async (sql, p = []) => { writes++; return db.prepare(sql).run(...p); };
  await m.seedMilestoneNames({ all, run });
  const rows = Object.fromEntries(db.prepare('SELECT id, title, title_plain, hidden FROM achievements').all().map((r) => [r.id, r]));
  assert.equal(rows.first_blood.title, 'First Blood', 'the old name and the id stay');
  assert.equal(rows.first_blood.title_plain, 'Solve your first problem');
  assert.equal(rows.night_owl.hidden, 1);
  assert.equal(rows.x_new.title_plain, 'Do the thing');
  writes = 0;
  await m.seedMilestoneNames({ all, run });
  assert.equal(writes, 0, 'nothing rewritten on the next boot');
});

test('"Next" puts milestones earned here before outside ratings at the same distance', () => {
  const rows = [
    row('cf_1400', { category: 'platforms', target: 1, progress: 0 }),
    row('gh', { category: 'platforms', target: 1, progress: 0 }),
    row('solve_10', { target: 10, progress: 0 }),
    row('streak_3', { category: 'streak', target: 3, progress: 0 }),
  ];
  const v = m.buildMilestones(rows, null, { nextCount: 2 });
  assert.deepEqual(v.next.map((i) => i.id).sort(), ['solve_10', 'streak_3']);
});

test('"Next" mixes groups: at most two from one group while others are open', () => {
  const rows = [
    row('r1', { category: 'rating', target: 1 }),
    row('r2', { category: 'rating', target: 1 }),
    row('r3', { category: 'rating', target: 1 }),
    row('r4', { category: 'rating', target: 1 }),
    row('first', { category: 'milestone', target: 1 }),
    row('s10', { target: 10 }),
  ];
  const v = m.buildMilestones(rows, null);
  assert.equal(v.next.length, 5);
  assert.equal(v.next.filter((i) => i.group === 'rating').length, 3);
  assert.ok(v.next.some((i) => i.id === 'first') && v.next.some((i) => i.id === 's10'));
});
