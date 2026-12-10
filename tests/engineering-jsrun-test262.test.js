'use strict';
/*
  test262 through jsrun (phase P03; ENGINES.md §5, RISKS.md R5): every test of
  the vendored subset (tests/fixtures/engineering/test262, 1,628 tests) runs
  plain and instrumented in jsrun, and the two results must be identical, so
  recording steps never changes what a program does. The tests that fail
  both ways are QuickJS's own gaps (no proper tail calls, a few old
  assignment-order cases); they are listed so a change in them is noticed.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const ROOT = path.join(__dirname, '..');

test('the test262 subset gives identical results plain and instrumented', { timeout: 600000 }, async () => {
  const t = await import(pathToFileURL(path.join(ROOT, 'scripts', 'engineering', 'test262.mjs')).href);
  const res = await t.runAll();
  assert.equal(res.total, 1628);
  assert.deepEqual(res.differ, [], 'instrumentation never changes a result');
  assert.equal(res.plain.pass, res.instrumented.pass);
  // QuickJS's known gaps: tail calls (6 tco-* tests) and 13 old assignment-order tests (S11.13.*).
  const failing = res.failing.map((f) => f.file);
  assert.equal(failing.length, 19, `the both-fail list changed: ${failing.join(', ')}`);
  assert.ok(failing.every((f) => /\/tco-|\/S11\.13\./.test(f)), `an unexpected test fails: ${failing.join(', ')}`);
});

// jsrun 1.2.0 (P44): threads mode turns functions into pausable generators, calls into hand-offs and
// field writes into compute-pause-write. Forced on for every test, it must change no result either.
test('the test262 subset gives identical results in threads mode', { timeout: 600000 }, async () => {
  const t = await import(pathToFileURL(path.join(ROOT, 'scripts', 'engineering', 'test262.mjs')).href);
  const differ = [];
  for (const f of t.tests()) {
    const a = await t.runOne(f, { instrument: false });
    const b = await t.runOne(f, { instrument: true, threads: true });
    if (a.pass !== b.pass) differ.push(`${path.relative(ROOT, f)}: plain ${a.pass ? 'pass' : a.why}, threads ${b.pass ? 'pass' : b.why}`);
  }
  assert.deepEqual(differ, [], 'threads mode never changes a result');
});
