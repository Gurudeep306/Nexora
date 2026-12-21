// Admin → Dashboard's numbers (src/admin-insights.js) and the console's rules
// (docs/redesign/polish/research/admin-premium.md).
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const insights = require('../src/admin-insights');

const ink = (f) => import(path.join(__dirname, '..', 'client/src/components/admin/console/ink', f));
const NOW = Date.parse('2026-12-21T12:00:00Z');
const day = (ago) => new Date(NOW - ago * 86400000).toISOString().slice(0, 10);

function store() {
  const db = new DatabaseSync(':memory:');
  db.exec(`CREATE TABLE users (username TEXT, display_name TEXT, avatar TEXT, avatar_url TEXT, role TEXT, verified INTEGER, created_at TEXT);
    CREATE TABLE user_daily_active (username TEXT, day TEXT);
    CREATE TABLE submissions (username TEXT, submitted_at TEXT);
    CREATE TABLE gate_attempts (username TEXT, subject TEXT, outcome TEXT, created_at INTEGER);
    CREATE TABLE ai_usage (username TEXT, day TEXT, tokens INTEGER);`);
  const user = db.prepare('INSERT INTO users (username, created_at) VALUES (?, ?)');
  const seen = db.prepare('INSERT INTO user_daily_active VALUES (?, ?)');
  return {
    db,
    join: (name, ago) => user.run(name, `${day(ago)}T10:00:00.000Z`),
    active: (name, ...agos) => agos.forEach((a) => seen.run(name, day(a))),
    api: { all: async (sql, args = []) => db.prepare(sql).all(...args), get: async (sql, args = []) => db.prepare(sql).get(...args) },
  };
}

test('a period is compared with the same number of days before it, and a person counts once', async () => {
  const s = store();
  s.join('a', 2);
  s.join('b', 9);
  s.join('old', 400);
  s.active('a', 0, 1, 2);
  s.active('old', 0, 8);
  s.active('b', 9, 8);
  s.db.prepare('INSERT INTO ai_usage VALUES (?, ?, ?)').run('a', day(1), 500);
  s.db.prepare('INSERT INTO ai_usage VALUES (?, ?, ?)').run('a', day(40), 9000);
  const o = await insights.readOverview(s.api, 7, NOW);
  assert.equal(o.days.length, 7);
  assert.equal(o.days.at(-1), day(0));
  assert.equal(o.previousDays.at(-1), day(7));
  assert.deepEqual(o.series.dau, [0, 0, 0, 0, 1, 1, 2]);
  assert.equal(o.totals.active, 2, 'three days of one member are one member');
  assert.equal(o.totals.active_before, 2);
  assert.equal(o.series.signups.reduce((x, y) => x + y), 1);
  assert.equal(o.previous.signups.reduce((x, y) => x + y), 1);
  assert.equal(o.totals.users, 3);
  assert.equal(o.totals.ai_tokens7, 500, 'this week only, not all time');
});

test('retention counts only weeks that are over for the whole group', async () => {
  const s = store();
  // Joined 15 days ago: the group of 14 to 20 days ago, with one full week behind it.
  s.join('stays', 15);
  s.join('leaves', 15);
  s.active('stays', 15, 7);
  s.active('leaves', 15);
  const r = await insights.readInsights(s.api, NOW);
  const c = r.cohorts[0];
  assert.equal(c.from, day(20));
  assert.equal(c.to, day(14));
  assert.equal(c.joined, 2);
  assert.deepEqual(c.weeks, [0.5]);
  assert.equal(r.cohorts.at(-1).weeks.length, 8);
  assert.equal(r.cohorts.at(-1).weeks[0], null, 'nobody joined: no number, not 0%');
  assert.deepEqual(r.newMembers, { days: 30, joined: 2, answered: 0, returned: 1, regular: 0, week: 0 });
});

test('only the ranges on offer are read', () => {
  assert.equal(insights.rangeOf('7'), 7);
  assert.equal(insights.rangeOf('365'), 30);
  assert.equal(insights.rangeOf(undefined), 30);
});

test('the chart: honest changes, whole-number steps, evenly spaced days', async () => {
  const d = await ink('dashboard.ts');
  assert.deepEqual(d.changeOf(150, 100), { dir: 'up', text: '50%' });
  assert.deepEqual(d.changeOf(0, 0), { dir: 'flat', text: '0%' });
  assert.deepEqual(d.changeOf(5, 0), { dir: 'up', text: 'New' });
  assert.equal(d.changeOf(1, 2).dir, 'down');
  assert.deepEqual(d.ticks(0), [0, 1]);
  assert.deepEqual(d.ticks(191), [0, 50, 100, 150, 200]);
  for (const [n, room] of [[7, 10], [30, 10], [90, 10], [30, 2]]) {
    const days = d.labelDays(n, room);
    assert.equal(days.at(-1), n - 1, 'today is always named');
    assert.ok(days.length <= room);
    assert.equal(new Set(days.slice(1).map((x, i) => x - days[i])).size <= 1, true, 'the same gap between every two');
  }
});

test('the bell lists only what needs someone, and only what they may open', async () => {
  const { attentionItems } = await ink('attentionRules.ts');
  assert.deepEqual(attentionItems(null), []);
  assert.deepEqual(attentionItems({ reports: 0, deviceErrors: null, serverErrors: 0, database: { warning: false, share: 0.1 } }), []);
  const items = attentionItems({ reports: 1, deviceErrors: 4, serverErrors: 0, database: { warning: true, share: 0.92 } });
  assert.deepEqual(items.map((i) => i.to), ['moderation', 'errors', 'system']);
  assert.equal(items[0].text, '1 report waiting in Moderation');
  assert.match(items[2].text, /92%/);
});

test('device errors: views, references and the report to paste', async () => {
  const e = await ink('errors.ts');
  const base = { key: 'k', kind: 'page', route: '/gate', message: 'x is undefined', times: 1, reports: 1, firstAt: 1, lastAt: 2, state: 'open', by: null, trend: [] };
  const list = [base, { ...base, state: 'back' }, { ...base, state: 'resolved' }, { ...base, kind: 'link' }];
  assert.deepEqual(e.countsOf(list), { open: 2, resolved: 1, ignored: 0, links: 1 });
  assert.equal(e.refOf(' ng-tdk4jr '), 'NG-TDK4JR');
  assert.equal(e.refOf('undefined'), null);
  assert.ok(e.matches(base, 'GATE'));
  const text = e.reportText(base, { stack: 'at Page', browsers: [{ name: 'Safari 18', n: 2 }], builds: [], refs: [{ ref: 'NG-TDK4JR', at: 1, ua: '' }] }, String);
  assert.match(text, /Page: \/gate/);
  assert.match(text, /Safari 18 \(2\)/);
  assert.match(text, /NG-TDK4JR/);
  assert.match(text, /at Page/);
});
