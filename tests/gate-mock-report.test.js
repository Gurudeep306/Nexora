// The one report after a GATE mock (client/src/gate/report): marks by subject and
// topic, what to do next, and answers written the way people read them.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const rules = () => import(pathToFileURL(path.join(__dirname, '..', 'client/src/gate/report/reportData.ts')).href);

const item = (id, over) => ({ id, n: 1, subject: 'os', topic: 'x', type: 'MCQ', outcome: 'correct', marks: 1, max: 1, timeMs: 60_000, ...over });
const ITEMS = [
  item('a', { marks: 2, max: 2 }),
  item('b', { topic: 'y', outcome: 'wrong', marks: -0.33 }),
  item('c', { topic: 'y', outcome: 'skipped', marks: 0, timeMs: 0 }),
  item('d', { subject: 'db', topic: 'sql', type: 'NAT', outcome: 'skipped', marks: 0, max: 2, timeMs: 0 }),
  item('e', { subject: 'db', topic: 'sql', outcome: 'wrong', marks: -0.67, max: 2, timeMs: 600_000 }),
];

test('subjects hold their topics, most marks missed first', async () => {
  const r = await rules();
  const rows = r.subjectRows(ITEMS);
  assert.deepEqual(rows.map((x) => [x.subject, x.questions, x.attempted, x.correct, x.score, x.max]), [['db', 2, 1, 0, -0.67, 4], ['os', 3, 2, 1, 1.67, 4]]);
  assert.deepEqual(rows[1].topics.map((x) => x.key), ['os/y', 'os/x']);
});

test('the totals add up, and nothing answered has no accuracy', async () => {
  const r = await rules();
  const t = r.totals(ITEMS);
  assert.deepEqual([t.correct, t.wrong, t.skipped, t.gained, t.lost, t.timeMs], [1, 2, 2, 2, 1, 720_000]);
  assert.equal(t.accuracy, 1 / 3);
  assert.equal(r.totals([item('z', { outcome: 'skipped', marks: 0 })]).accuracy, null);
});

test('what to do next: at most three facts, each with its own questions', async () => {
  const r = await rules();
  const steps = r.nextSteps(ITEMS, 108_000);
  assert.deepEqual(steps.map((s) => s.kind), ['subject', 'negative', 'free']);
  assert.equal(steps[0].subject, 'db');
  assert.deepEqual([steps[1].lost, steps[1].ids], [1, ['b', 'e']]);
  // Only a type that never loses marks counts as free: the skipped MCQ is left out.
  assert.deepEqual([steps[2].marks, steps[2].ids], [2, ['d']]);
  assert.deepEqual(r.nextSteps([item('a')], 108_000), []);
  // Slow means 1.5 times the pace for the question's marks, and not right.
  assert.deepEqual(r.nextSteps([item('s', { outcome: 'skipped', marks: 0, timeMs: 200_000 })], 108_000), [{ kind: 'slow', count: 1, ids: ['s'] }]);
});

test('answers and marks read as people write them', async () => {
  const r = await rules();
  assert.deepEqual(['C;A'.split(';'), 'A;C', '0.58 to 0.60', '7 to 7', '-3', 'MTA', '', null].map(r.answerText), ['A, C', 'A, C', '0.58 to 0.60', '7', '−3', 'Marks to all', '–', '–']);
  assert.deepEqual([r.marks(-1.666), r.signed(2), r.signed(0)], ['−1.67', '+2', '0']);
});
