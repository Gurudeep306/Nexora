// The redesigned leaderboard (docs/redesign/05, src/leaderboard.js): metric, period and scope,
// ties share a rank, your own row, friends boards, and members who left the leaderboards
// (Settings → Privacy) are never ranked.
const test = require('node:test');
const assert = require('node:assert/strict');
const { dayOf, addDays } = require('../src/day');
const { startServer } = require('./helpers/spawn-server');
const { periodStart } = require('../src/leaderboard');

const stamp = Date.now().toString(36).slice(-5);
const [A, B, C, D] = ['la', 'lb', 'lc', 'ld'].map((p) => `${p}${stamp}`);
let s;
const jar = {};
const today = dayOf();
const longAgo = addDays(dayOf(), -70);
const board = async (q, who = A) => {
  const r = await s.call('GET', `/api/leaderboard?${q}`, who ? jar[who] : null);
  assert.equal(r.status, 200, JSON.stringify(r.body));
  return r.body;
};
const names = (b) => b.rows.map((r) => r.username).filter((u) => [A, B, C, D].includes(u));

test.before(async () => {
  s = await startServer('nexora-lb-');
  for (const u of [A, B, C, D]) jar[u] = await s.signup(u);
  const day = (u, date, xp, solved) =>
    s.sql('INSERT OR REPLACE INTO daily_activity(username, date, problems_solved, problems_attempted, xp_earned) VALUES(?,?,?,?,?)', u, date, solved, solved, xp);
  day(A, today, 50, 2);
  day(B, today, 80, 1);
  day(C, longAgo, 500, 9);
  s.sql('UPDATE users SET xp_override = 100000 WHERE username = ?', C);
  const now = Date.now();
  for (const l of ['l1', 'l2', 'l3']) s.sql("INSERT INTO gate_notes_progress(username, subject, lesson, completed, completed_at, updated_at) VALUES(?, 'os', ?, 1, ?, ?)", A, l, now, now);
  s.sql("INSERT INTO gate_notes_progress(username, subject, lesson, completed, completed_at, updated_at) VALUES(?, 'os', 'half', 0, NULL, ?)", D, now);
  s.sql("INSERT INTO learn_progress(username, item, status, attempts, first_done_at, updated_at) VALUES(?, 'arrays/intro', 'read', 0, ?, ?)", B, new Date().toISOString(), new Date().toISOString());
  s.sql("INSERT INTO friendships(from_user, to_user, status, created_at) VALUES(?, ?, 'accepted', ?)", A, B, new Date().toISOString());
});
test.after(() => s && s.stop());

test('weeks start on Monday and months on the 1st (in India)', () => {
  assert.equal(periodStart('week', Date.parse('2026-12-17T10:00:00Z')), '2026-12-14'); // a Thursday
  assert.equal(periodStart('week', Date.parse('2026-12-14T00:00:00Z')), '2026-12-14');
  assert.equal(periodStart('week', Date.parse('2026-12-20T18:29:00Z')), '2026-12-14'); // Sunday, a minute to midnight
  assert.equal(periodStart('week', Date.parse('2026-12-20T18:30:00Z')), '2026-12-21'); // Monday, midnight
  assert.equal(periodStart('month', Date.parse('2026-12-17T10:00:00Z')), '2026-12-01');
  assert.equal(periodStart('all'), null);
});

test('xp this week counts only this week', async () => {
  const b = await board('metric=xp&period=week');
  assert.deepEqual(names(b), [B, A]);
  assert.deepEqual(b.rows.filter((r) => [A, B].includes(r.username)).map((r) => r.value), [80, 50]);
  assert.equal(b.metric, 'xp');
  assert.equal(b.period, 'week');
  assert.equal(b.scope, 'everyone');
  assert.equal(b.you.username, A);
  assert.equal(b.you.value, 50);
});

test('xp of all time includes the admin override', async () => {
  const b = await board('metric=xp&period=all');
  assert.equal(names(b)[0], C);
});

test('solved this month', async () => {
  const b = await board('metric=solved&period=month');
  assert.deepEqual(names(b), [A, B]);
});

test('lessons count finished written lessons and DSA lessons read', async () => {
  const b = await board('metric=lessons&period=all');
  assert.deepEqual(names(b), [A, B]);
  assert.deepEqual(b.rows.filter((r) => [A, B].includes(r.username)).map((r) => r.value), [3, 1]);
  assert.ok(!names(b).includes(D), 'an unfinished lesson does not count');
});

test('days active: ties share a rank', async () => {
  const b = await board('metric=days&period=all');
  const mine = b.rows.filter((r) => [A, B, C].includes(r.username));
  assert.equal(mine.length, 3);
  assert.ok(mine.every((r) => r.value === 1 && r.rank === mine[0].rank));
});

test('friends: your friends and you, ranked among yourselves; signed out is refused', async () => {
  const b = await board('metric=xp&period=week&scope=friends');
  assert.deepEqual(b.rows.map((r) => r.username).sort(), [A, B].sort());
  assert.equal(b.rows[0].rank, 1);
  assert.equal((await s.call('GET', '/api/leaderboard?metric=xp&scope=friends')).status, 401);
});

test('a member who left the leaderboards is not ranked, on the new board or the old one', async () => {
  const r = await s.call('POST', '/api/settings', jar[B], { show_on_boards: 'off' });
  assert.equal(r.status, 200);
  const b = await board('metric=solved&period=week');
  assert.deepEqual(names(b), [A]);
  const old = await s.call('GET', '/api/leaderboard?type=solved&limit=100');
  assert.ok(!old.body.leaderboard.some((x) => x.username === B));
  // Their own board says where they would stand: not ranked.
  assert.equal((await board('metric=solved&period=week', B)).you, null);
});

test('bad values fall back to the defaults', async () => {
  const b = await board('metric=nope&period=forever&scope=all-of-india');
  assert.equal(b.metric, 'xp');
  assert.equal(b.period, 'all');
  assert.equal(b.scope, 'everyone');
});
