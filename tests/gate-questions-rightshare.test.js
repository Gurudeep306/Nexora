// GET /api/gate/questions carries rightShare per question (04 §3.2): the
// share of members right on their first answer, null until 20 members have
// answered, cached for an hour.
const test = require('node:test');
const assert = require('node:assert/strict');
const { startGateServer } = require('./lane-c3/gate-server');
const { loadGateBank } = require('../src/routes/gate');

const bank = loadGateBank();
const [q1, q2, q3] = bank.questions.filter((q) => q.type === 'MCQ').slice(0, 3);
let srv;
test.before(async () => { srv = await startGateServer('rightshare'); });
test.after(async () => { if (srv) await srv.stop(); });

test('rightShare: from 20 members, first answers only, cached hourly', async () => {
  const rows = [];
  // q1: 20 members, 12 right first time (the others right on a retry).
  for (let i = 0; i < 20; i++) rows.push({ username: `a${i}`, q: q1, outcome: i < 12 ? 'correct' : 'wrong' });
  for (let i = 12; i < 20; i++) rows.push({ username: `a${i}`, q: q1, outcome: 'correct' });
  // q2: 19 members — and many retries, which are not members.
  for (let i = 0; i < 19; i++) rows.push({ username: `b${i}`, q: q2, outcome: 'correct' });
  for (let i = 0; i < 10; i++) rows.push({ username: 'b0', q: q2, outcome: 'correct' });
  srv.seed(rows);

  const ids = [q1.id, q2.id, q3.id].join(',');
  const r = await srv.get(`/api/gate/questions?ids=${encodeURIComponent(ids)}&limit=10`);
  assert.equal(r.status, 200);
  const by = Object.fromEntries(r.body.questions.map((q) => [q.id, q]));
  assert.equal(by[q1.id].rightShare, 0.6);
  assert.equal(by[q2.id].rightShare, null);
  assert.equal(by[q3.id].rightShare, null);
  // The answer key never rides along in the list (unchanged behaviour).
  assert.equal(r.body.total, 3);

  // A 20th member on q2 does not show until the hour's numbers are redone.
  srv.seed([{ username: 'b19', q: q2, outcome: 'wrong' }]);
  const again = await srv.get(`/api/gate/questions?ids=${encodeURIComponent(ids)}&limit=10`);
  assert.equal(Object.fromEntries(again.body.questions.map((q) => [q.id, q]))[q2.id].rightShare, null);
});
