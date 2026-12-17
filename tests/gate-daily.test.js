// The question of the day (GET /api/gate/daily, 04 §3.1): members' numbers
// for today's question (members, share right, median seconds on each
// member's first answer; null under 20 members) and yesterday's share right.
const test = require('node:test');
const assert = require('node:assert/strict');
const { startGateServer } = require('./helpers/gate-server');
const { dailyQuestionId } = require('../src/routes/gate-me');
const { isoDay, addDays } = require('../src/gate/attempts');
const { loadGateBank } = require('../src/routes/gate');
const { median } = require('../src/gate/community');

const bank = loadGateBank();
let srv;
test.before(async () => { srv = await startGateServer('daily'); });
test.after(async () => { if (srv) await srv.stop(); });

test('median', () => {
  assert.equal(median([]), null);
  assert.equal(median([5]), 5);
  assert.equal(median([3, 1, 2]), 2);
  assert.equal(median([4, 1, 3, 2]), 2.5);
});

test('daily: stats for today, yesterday\'s share right', async () => {
  const today = isoDay();
  const q = bank.byId.get(dailyQuestionId(today));
  const yq = bank.byId.get(dailyQuestionId(addDays(today, -1)));
  assert.ok(q && yq);

  // Yesterday's question: 19 members, so no share yet.
  srv.seed(Array.from({ length: 19 }, (_, i) => ({ username: `y${i}`, q: yq, outcome: 'correct', timeMs: 1000 })));
  // Today's question: 25 members, first answers 15 right; times 10 s … 250 s.
  const rows = [];
  for (let i = 0; i < 25; i++) rows.push({ username: `m${i}`, q, outcome: i < 15 ? 'correct' : 'wrong', timeMs: (i + 1) * 10000 });
  // Later retries never change a member's first answer.
  for (let i = 15; i < 25; i++) rows.push({ username: `m${i}`, q, outcome: 'correct', timeMs: 1000 });
  // A shown answer is not an answer.
  rows.push({ username: 'peek', q, outcome: 'revealed' });
  srv.seed(rows);

  const r = await srv.get('/api/gate/daily');
  assert.equal(r.status, 200);
  assert.equal(r.body.questionId, q.id);
  assert.deepEqual(r.body.stats, { members: 25, rightShare: 0.6, medianSeconds: 130 });
  assert.deepEqual(r.body.yesterday, { date: addDays(today, -1), questionId: yq.id, members: 19, rightShare: null });
});
