'use strict';
/*
  Solve → Run (client/src/components/solve/compare.ts): a Run is never called "Accepted", the
  comparison with a sample decides "matches" or "differs", and a program that printed nothing is
  shown as "(no output)", not "∅".
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const load = () => import(pathToFileURL(path.join(__dirname, '..', 'client', 'src', 'components', 'solve', 'compare.ts')).href);

test('a clean run is "Ran", and the sample decides match or differ', async () => {
  const { runSummary } = await load();
  assert.deepEqual(runSummary({ verdict: 'OK', output: '15\n' }, '15'), { ranOk: true, compared: true, match: true, badge: 'Ran' });
  const wrong = runSummary({ verdict: 'OK', output: '14\n' }, '15');
  assert.equal(wrong.badge, 'Ran');
  assert.equal(wrong.match, false);
  assert.equal(runSummary({ verdict: 'OK', output: 'x' }).compared, false);
  assert.equal(runSummary({ verdict: 'RE', error: 'boom' }, '15').badge, 'RE');
});

test('empty output reads "(no output)"; missing lines read "(no line)"', async () => {
  const { firstMismatch, NO_OUTPUT, NO_LINE } = await load();
  assert.deepEqual(firstMismatch('15', ''), { line: 1, expected: '15', actual: NO_OUTPUT });
  assert.deepEqual(firstMismatch('1\n2', '1'), { line: 2, expected: '2', actual: NO_LINE });
  assert.deepEqual(firstMismatch('1', '1\n2'), { line: 2, expected: NO_LINE, actual: '2' });
  assert.equal(firstMismatch('a  \r\nb\n\n', 'a\nb'), null);
  assert.ok(!JSON.stringify(firstMismatch('15', '')).includes('∅'));
});

test('the dry run draws an empty variables frame, never a blank stage', async () => {
  const L = await import(pathToFileURL(path.join(__dirname, '..', 'client', 'src', 'motion', 'layout.ts')).href);
  const frame = { structures: [{ id: 'vars:1', kind: 'scope', title: 'Variables', order: [] }], blocks: {}, links: {}, pointers: [] };
  const lay = L.layoutFrame(frame, L.measureFrames([frame]), 600);
  assert.ok(lay.marks.some((m) => m.text === 'No variables yet'), 'the empty frame says so');
  assert.ok(lay.trays.length >= 1, 'and draws its box');
});
