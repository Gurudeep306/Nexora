'use strict';
// A timed test in a notes lesson is marked as GATE marks: a wrong MCQ costs a
// third of its marks, MSQ and NAT cost nothing, and an MSQ needs the exact set.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const rules = import(pathToFileURL(path.join(root, 'client/src/gate/notes/render/testRules.ts')).href);
const r = (id) => ({ id, title: id });
const QS = [
  { id: 'a', type: 'MCQ', answer: 'B', marks: 1, revise: r('x') },
  { id: 'b', type: 'MCQ', answer: 'C', marks: 2, revise: r('y') },
  { id: 'c', type: 'MSQ', answer: ['A', 'C'], marks: 2, revise: r('x') },
  { id: 'd', type: 'NAT', answer: [2.4, 2.6], marks: 2, revise: r('z') },
];

test('right, wrong and skipped', async () => {
  const { score } = await rules;
  const all = score(QS, { a: 'B', b: 'C', c: ['C', 'A'], d: '2.5' });
  assert.deepEqual([all.thirds, all.full, all.right, all.revise], [21, 7, 4, []]);
  const mixed = score(QS, { a: 'A', b: 'A', c: ['A'], d: '9' });
  assert.deepEqual([mixed.thirds, mixed.wrong, mixed.skipped], [-3, 4, 0]);
  const none = score(QS, { a: null, c: [], d: '' });
  assert.deepEqual([none.thirds, none.skipped], [0, 4]);
  assert.deepEqual(none.revise.map((x) => [x.id, x.questions]), [['x', [1, 3]], ['y', [2]], ['z', [4]]]);
});

test('numbers, marks and the clock as text', async () => {
  const { isCorrect, marksText, clock } = await rules;
  const nat = { id: 'n', type: 'NAT', answer: 0 };
  assert.equal(isCorrect(nat, '0'), true);
  assert.equal(isCorrect(nat, ''), false);
  assert.equal(isCorrect(nat, 'zero'), false);
  assert.deepEqual([0, 1, 2, 3, 22, -2, -4].map(marksText), ['0', '⅓', '⅔', '1', '7⅓', '−⅔', '−1⅓']);
  assert.deepEqual([27 * 60_000, 29_001, 0, -5].map(clock), ['27:00', '0:30', '0:00', '0:00']);
});

test('each mixed test of the revision chapter is a GATE part: 10 questions, 15 marks', () => {
  const payload = JSON.stringify(require('../src/gate/notes/toc.json'));
  const bank = require('../content/gate-notes/toc/11-revision/practice.json');
  const list = Array.isArray(bank) ? bank : bank.questions;
  assert.equal(list.length, 43);
  for (const from of [3, 13, 23, 33]) assert.equal(list.slice(from, from + 10).reduce((s, q) => s + q.marks, 0), 15);
  assert.ok(list.every((q) => q.revise), 'every question names the lesson to open');
  assert.ok(payload.includes('toc-revision'));
});
