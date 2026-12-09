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
