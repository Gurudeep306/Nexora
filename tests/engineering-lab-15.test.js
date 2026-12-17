'use strict';
/*
  The Module 15 lab (content/engineering/15-from-zero/lab, hidden tests in
  src/engineering/labs/15-from-zero.js): two toy machine programs, written as
  plain text. Correct programs score 1, the starter scores 0, each common
  mistake fails the test meant to catch it, and no report holds a hidden
  variant's numbers.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createJudge } = require('../src/engineering/judge');

const ROOT = path.join(__dirname, '..');
const CONTENT = path.join(ROOT, 'content', 'engineering');
const LABS = path.join(ROOT, 'src', 'engineering', 'labs');
const MODULE = '15-from-zero';

// The model answers: n in cell 14; a in 14, b in 15.
const SUM = `# total in cell 13, 1 in cell 15
load 13
add 14
store 13
load 14
subtract 15
store 14
ifzero 8
jump 0
load 13
print
stop
0
0
0
0
1
`;
const MULTIPLY = `load 13
add 14
store 13
load 15
subtract 12
store 15
ifzero 8
jump 0
load 13
print
stop
0
1
0
`;
const starter = (f) => fs.readFileSync(path.join(CONTENT, MODULE, 'lab', 'starter', f), 'utf8');

function memoryStore() {
  const rows = [];
  return {
    async insert(r) {
      rows.push({ ...r });
      return rows.length;
    },
    async update(id, f) {
      Object.assign(rows[id - 1], f);
    },
    async latest(u, m) {
      const r = [...rows].reverse().find((x) => x.user === u && x.module === m);
      return r ? { state: r.state, score: r.score, report: r.report, seed: r.seed } : null;
    },
    rows,
  };
}

async function judgeOf(sum, multiply) {
  const store = memoryStore();
  const judge = createJudge({ contentDir: CONTENT, labsDir: LABS, store, log: () => {} });
  const s = await judge.submit('u', MODULE, { 'sum.txt': sum, 'multiply.txt': multiply });
  assert.equal(s.status, 202, JSON.stringify(s.body));
  await judge.idle();
  return { body: (await judge.result('u', MODULE)).body, row: store.rows[store.rows.length - 1] };
}
const failed = (r) => r.body.report.failures.map((f) => f.test);

test('the model answers pass every hidden test in every variant', async () => {
  const { body } = await judgeOf(SUM, MULTIPLY);
  assert.equal(body.score, 1, JSON.stringify(body.report));
});

test('the starter passes nothing', async () => {
  const { body } = await judgeOf(starter('sum.txt'), starter('multiply.txt'));
  assert.equal(body.score, 0);
});

test('a loop that stops one round early fails part one, from n = 1 up', async () => {
  // takes 1 away before adding, so it adds n − 1 + … + 1 and misses n
  const early = 'load 14\nsubtract 15\nstore 14\nifzero 7\nadd 13\nstore 13\njump 0\nload 13\nprint\nstop\n0\n0\n0\n0\n0\n1\n';
  const r = await judgeOf(early, MULTIPLY);
  assert.equal(r.body.score, 0);
  for (const t of ['sum-of-one', 'sum-any', 'sum-largest']) assert.ok(failed(r).includes(t), t);
  assert.deepEqual(r.body.report.failures.find((f) => f.test === 'sum-of-one').values, { got: '0' });
});

test('showing inside the loop fails, naming how many numbers it showed', async () => {
  const r = await judgeOf(SUM.replace('store 13\nload 14', 'print\nload 14').replace('load 13\nprint\nstop', 'load 13\nstop\nstop'), MULTIPLY);
  assert.ok(failed(r).includes('sum-largest'), JSON.stringify(r.body.report));
  const f = r.body.report.failures.find((x) => x.test === 'sum-largest');
  assert.equal(f.message, 'eng.ui.lab.fail.shown-count');
});

test('a program that never stops fails at the step limit', async () => {
  const r = await judgeOf(SUM, 'load 14\nprint\njump 0\n');
  assert.ok(['multiply-any', 'multiply-by-one', 'multiply-largest', 'multiply-past-255'].every((t) => failed(r).includes(t)));
  assert.ok(r.body.report.failures.filter((f) => f.test.startsWith('multiply')).every((f) => f.message === 'eng.ui.lab.fail.limit'));
  assert.ok(!failed(r).some((t) => t.startsWith('sum')));
});

test('a line that is not an instruction is named by its line number', async () => {
  const r = await judgeOf(SUM.replace('add 14', 'plus 14'), MULTIPLY);
  const f = r.body.report.failures.find((x) => x.test === 'sum-of-one');
  assert.equal(f.message, 'eng.ui.lab.fail.program');
  assert.deepEqual(f.values, { file: 'sum.txt', line: 3 });
});

test('a wrong answer on a hidden variant reports none of its numbers', async () => {
  // shows n itself instead of the total
  const r = await judgeOf('load 14\nprint\nstop\n', 'load 15\nprint\nstop\n');
  for (const f of r.body.report.failures.filter((x) => x.test.endsWith('-any'))) {
    assert.equal(f.message, 'eng.ui.lab.fail.shown-other');
    assert.equal(f.values, undefined);
  }
  const fixed = r.body.report.failures.find((x) => x.test === 'multiply-largest');
  assert.deepEqual(fixed.values, { got: '17' }, 'a fixed case may say what the program showed');
});
