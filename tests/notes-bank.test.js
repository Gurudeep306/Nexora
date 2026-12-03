/*
  The question bank of a notes subject and its "Related questions"
  (src/gate/notes-bank.js): every worked example, practice question and
  linked PYQ is found, a search by words or by id narrows it, and related
  questions mix the other kinds and favour shared concepts.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const { queryBank, relatedTo } = require('../src/gate/notes-bank');

const p = (text) => ({ t: 'p', c: [text] });
const example = (id, title, text, section) => [
  { t: 'h', d: 2, id: section, c: [section] },
  { t: 'block', name: 'example', id, attrs: { title }, c: [p(text), { t: 'block', name: 'answer', c: [p('9')] }] },
];

function subject() {
  const lessons = new Map([
    [
      'paging',
      {
        lesson: {
          id: 'paging',
          title: 'Page replacement',
          body: [...example('ex-fifo', 'FIFO faults', 'Count page faults under FIFO with three frames; Belady anomaly appears.', 'fifo'), ...example('ex-lru', 'LRU faults', 'Count page faults under LRU replacement.', 'lru')],
          pyqLinks: [{ id: 'gate-pyq-1', year: 2014, type: 'NAT', tests: ['fifo'] }],
        },
        practice: {
          'nx-q1': { id: 'nx-q1', type: 'NAT', text: [p('How many page faults does FIFO give with Belady reference string?')], blocks: ['fifo'] },
          'nx-q2': { id: 'nx-q2', type: 'MCQ', text: [p('Which policy never shows the anomaly?')], options: [{ l: 'A', t: 'LRU' }], blocks: ['lru'] },
        },
      },
    ],
    [
      'deadlock',
      {
        lesson: { id: 'deadlock', title: 'Deadlock', body: example('ex-bank', "Banker's safety", 'Run the banker algorithm for a safe sequence.', 'banker'), pyqLinks: [] },
        practice: { 'nx-q3': { id: 'nx-q3', type: 'NAT', text: [p('Banker algorithm: how many safe sequences exist?')], blocks: ['banker'] } },
      },
    ],
  ]);
  return { tree: { chapters: [{ n: 1, lessons: [{ id: 'paging' }, { id: 'deadlock' }] }] }, lessons };
}
const find = (id) => (id === 'gate-pyq-1' ? { text: 'Page faults under FIFO for a reference string with 3 frames (Belady).', type: 'NAT', year: 2014 } : null);

test('the bank holds every example, practice question and linked PYQ, in lesson order', () => {
  const b = queryBank(subject(), find, { limit: 50 });
  assert.equal(b.total, 7);
  assert.deepEqual(b.totals, { example: 3, practice: 3, pyq: 1 });
  assert.deepEqual(
    b.items.map((i) => `${i.kind}:${i.id}`),
    ['example:paging#ex-fifo', 'example:paging#ex-lru', 'practice:nx-q1', 'practice:nx-q2', 'pyq:gate-pyq-1', 'example:deadlock#ex-bank', 'practice:nx-q3'],
  );
  assert.ok(b.items.every((i) => !('_hay' in i) && !('_vec' in i)), 'internal fields stay on the server');
});

test('search narrows by every word, by kind, lesson and type, and finds a question by its id', () => {
  const s = subject();
  assert.equal(queryBank(s, find, { q: 'belady fifo' }).total, 3);
  assert.equal(queryBank(s, find, { q: 'belady', kind: 'pyq' }).total, 1);
  assert.equal(queryBank(s, find, { lesson: 'deadlock' }).total, 2);
  assert.equal(queryBank(s, find, { type: 'MCQ' }).total, 1);
  assert.deepEqual(queryBank(s, find, { q: 'nx-q3' }).items.map((i) => i.id), ['nx-q3']);
  const page = queryBank(s, find, { offset: 5, limit: 5 });
  assert.equal(page.items.length, 2);
});

test('related questions mix the other kinds and favour a shared concept', () => {
  const s = subject();
  const r = relatedTo(s, find, 'practice', 'nx-q1');
  assert.ok(r.length > 0);
  assert.equal(r[0].kind, 'pyq', 'the other kinds come first');
  assert.equal(r[0].id, 'gate-pyq-1');
  const ex = r.filter((x) => x.kind === 'example').map((x) => x.id);
  assert.equal(ex[0], 'paging#ex-fifo', 'the example in the same section ranks first');
  assert.ok(!r.some((x) => x.id === 'nx-q1'), 'never itself');
  const fromPyq = relatedTo(s, find, 'pyq', 'gate-pyq-1');
  assert.ok(fromPyq.some((x) => x.id === 'nx-q1'));
  assert.equal(relatedTo(s, find, 'pyq', 'nope'), null);
});
