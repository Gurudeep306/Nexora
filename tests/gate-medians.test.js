// GET /api/gate/medians?exam= (04 §3.8): members' median share right per
// subject (members with 5 answers) and topic (3 answers), listed only once
// 30 members count; IT papers sit inside CSE; cached for an hour.
const test = require('node:test');
const assert = require('node:assert/strict');
const { startGateServer } = require('./helpers/gate-server');
const { loadGateBank } = require('../src/routes/gate');

const bank = loadGateBank();
const cse = bank.questions.find((q) => q.exam === 'CSE');
const it = bank.questions.find((q) => q.exam === 'IT');
const da = bank.questions.find((q) => q.exam === 'DA');
let srv;
test.before(async () => { srv = await startGateServer('medians'); });
test.after(async () => { if (srv) await srv.stop(); });

test('medians: floors, exam filter, cache', async () => {
  const rows = [];
  // Subject "s-alpha", topic "t-one": 30 members with 5 answers each;
  // member i gets (i % 6) right → shares 0, .2, .4, .6, .8, 1 five times each.
  for (let i = 0; i < 30; i++) {
    for (let k = 0; k < 5; k++) {
      // Half the members answer IT questions: they still count for CSE.
      rows.push({ username: `u${i}`, q: i % 2 ? it : cse, subject: 's-alpha', topic: 't-one', outcome: k < i % 6 ? 'correct' : 'wrong' });
    }
  }
  // Subject "s-beta": 29 members only. One more with 2 answers counts in neither.
  for (let i = 0; i < 29; i++) for (let k = 0; k < 5; k++) rows.push({ username: `v${i}`, q: cse, subject: 's-beta', topic: 't-two', outcome: 'correct' });
  for (let k = 0; k < 2; k++) rows.push({ username: 'v-extra', q: cse, subject: 's-beta', topic: 't-two', outcome: 'correct' });
  // DA answers do not count for CSE.
  for (let i = 0; i < 30; i++) for (let k = 0; k < 5; k++) rows.push({ username: `d${i}`, q: da, subject: 's-gamma', topic: 't-three', outcome: 'correct' });
  srv.seed(rows);

  const r = await srv.get('/api/gate/medians?exam=CSE');
  assert.equal(r.status, 200);
  assert.equal(r.body.exam, 'CSE');
  assert.equal(r.body.minMembers, 30);
  // 30 shares: 5 each of 0, .2, .4, .6, .8, 1 → median (0.4 + 0.6) / 2.
  assert.deepEqual(r.body.subjects, { 's-alpha': { members: 30, rightShare: 0.5 } });
  assert.deepEqual(r.body.topics, { 's-alpha/t-one': { members: 30, rightShare: 0.5 } });

  const d = await srv.get('/api/gate/medians?exam=DA');
  assert.deepEqual(Object.keys(d.body.subjects), ['s-gamma']);
  assert.equal(d.body.subjects['s-gamma'].rightShare, 1);

  const all = await srv.get('/api/gate/medians');
  assert.equal(all.body.exam, null);
  assert.deepEqual(Object.keys(all.body.subjects).sort(), ['s-alpha', 's-gamma']);

  assert.equal((await srv.get('/api/gate/medians?exam=XYZ')).status, 400);

  // The 30th s-beta member appears only when the hour's numbers are redone.
  srv.seed(Array.from({ length: 5 }, () => ({ username: 'v29', q: cse, subject: 's-beta', topic: 't-two', outcome: 'correct' })));
  assert.equal((await srv.get('/api/gate/medians?exam=CSE')).body.subjects['s-beta'], undefined);
});
