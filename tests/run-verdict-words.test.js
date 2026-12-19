'use strict';
/*
  Solve's verdict strip under Nexora Ink (docs/redesign/04-practice-gate.md §2.3.5): a Run never
  says "Accepted" (it says Ran, matches or differs); only the judge can, and only when its own
  tests ran; a failed submit names the first failing test.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const load = () => import(pathToFileURL(path.join(__dirname, '..', 'client', 'src', 'components', 'solve', 'ink', 'verdictWords.ts')).href);

test('a Run never says Accepted, whatever the runner answers', async () => {
  const { runWords } = await load();
  const cases = [
    [{ verdict: 'OK', output: '15\n', timeMs: 12 }, '15\n', 'Sample 1'],
    [{ verdict: 'OK', output: '14\n', timeMs: 12 }, '15\n', 'Sample 1'],
    [{ verdict: 'OK', output: '15\n', timeMs: 12 }, undefined, undefined],
    [{ verdict: 'AC', output: '15\n', timeMs: 12 }, '15\n', 'Sample 1'],
    [{ verdict: 'AC', output: '', error: 'boom' }, '15\n', 'Sample 1'],
    [{ verdict: 'RE', output: '', error: 'segfault' }, '1', 'Sample 2'],
    [{ verdict: 'CE', output: '' }, '1', 'Sample 2'],
  ];
  for (const [r, exp, label] of cases) {
    const w = runWords(r, exp, label);
    assert.doesNotMatch(`${w.title} ${w.facts.join(' ')} ${w.say}`, /accepted/i, JSON.stringify(r));
  }
});

test('a Run compares with the sample: matches, differs at a line, or just ran', async () => {
  const { runWords } = await load();
  assert.equal(runWords({ verdict: 'OK', output: '15 \r\n', timeMs: 3 }, '15\n', 'Sample 1').title, 'Sample 1 matches');
  const d = runWords({ verdict: 'OK', output: '1\n5\n', timeMs: 3 }, '1\n6\n', 'Sample 2');
  assert.equal(d.title, 'Sample 2 differs');
  assert.equal(d.tone, 'err');
  assert.deepEqual(d.facts, ['line 2', '3 ms']);
  assert.equal(runWords({ verdict: 'OK', output: 'x' }, '', undefined).title, 'Ran');
  assert.equal(runWords({ verdict: 'RE', output: '' }, '1', 'Sample 1').title, 'Runtime error');
});

test('the judge: Accepted only on its own tests, else "Passed the examples"; failures name the test', async () => {
  const { judgeWords } = await load();
  const ok = [{ passed: true, timeMs: 10 }, { passed: true, timeMs: 46 }];
  const ac = judgeWords({ verdict: 'AC', results: ok });
  assert.equal(ac.title, 'Accepted');
  assert.ok(ac.facts.includes('46 ms'));
  assert.equal(judgeWords({ verdict: 'AC', results: ok, coverage: { full: false } }).title, 'Passed the examples');
  const wa = judgeWords({ verdict: 'WA', results: [...ok, { passed: false, timeMs: 5 }, { passed: false }] });
  assert.equal(wa.title, 'Wrong answer on test 3');
  assert.ok(wa.facts.includes('2 of 4 passed'));
  assert.equal(judgeWords({ verdict: 'WA', results: [{ label: 'Sample 2', passed: false }] }).title, 'Wrong answer on Sample 2');
  assert.equal(judgeWords({ verdict: 'CE', results: [] }).title, 'Compile error');
  assert.equal(judgeWords({ verdict: 'TLE', results: [{ passed: false }] }).tone, 'warn');
});
