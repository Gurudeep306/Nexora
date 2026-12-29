'use strict';
// Chapter 12 of the Computer Organisation course: the whole machine agrees with a second engine in Python.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const load = () => import(pathToFileURL(path.join(root, 'client/src/motion/computer/rules/whole.ts')).href);
const python = (cases) => {
  const py = spawnSync('python3', ['content/gate-notes/_checks/coa/_whole.py'], { cwd: root, input: JSON.stringify(cases), encoding: 'utf8' });
  assert.equal(py.status, 0, py.stderr);
  return JSON.parse(py.stdout);
};

test('one address costs the same in both engines, and the same cases are impossible', async () => {
  const M = await load();
  const cases = Array.from({ length: 8 }, (_, i) => [Boolean(i & 4), Boolean(i & 2), Boolean(i & 1)]);
  python(cases.map((c) => ['path', c])).forEach((theirs, i) => {
    const p = M.path(...cases[i]);
    assert.deepEqual(p.possible ? [p.memory, p.disk, p.ns] : null, theirs, JSON.stringify(cases[i]));
  });
});

test('200 random programs go through the pipeline in the same cycles', async () => {
  const M = await load();
  let seed = 12;
  const rnd = (n) => (seed = (seed * 48271) % 2147483647) % n;
  const codes = Array.from({ length: 200 }, () => Array.from({ length: 1 + rnd(7) }, () => {
    const op = ['LOAD', 'ADDI', 'STORE'][rnd(3)];
    return { op, text: op, reads: op === 'STORE' ? [rnd(4), 5] : [rnd(4)], ...(op === 'STORE' ? {} : { writes: rnd(4) }) };
  }));
  python(codes.map((c) => ['times', [c.map((l) => [l.writes ?? null, l.reads, l.op === 'LOAD'])]])).forEach((theirs, i) => {
    const cycles = M.schedule(codes[i]);
    const ours = codes[i].map((_, k) => M.STAGES.map((s) => cycles.findIndex((c) => c[s] === k) + 1));
    assert.deepEqual(ours, theirs, JSON.stringify(codes[i]));
  });
});

test('the run ends at the same nanosecond, with the right sum on the screen', async () => {
  const M = await load();
  const events = M.run();
  const last = events.at(-1);
  const [first, away, second] = python([['run', []]])[0];
  assert.equal(last.at, first + away + second);
  assert.equal(events.find((e) => e.kind === 'trap').at, first);
  assert.equal(last.after.screen, 35);
  assert.equal(events.filter((e) => e.takes === M.TIME.memory).length, 5);
});

test('the average instruction costs the same in both engines, before and after each change', async () => {
  const M = await load();
  let seed = 7;
  const rnd = (n) => (seed = (seed * 48271) % 2147483647) % n;
  const machines = Array.from({ length: 50 }, () => ({ clock: 1 + rnd(3), ns: 10 * (1 + rnd(12)), branches: rnd(30) / 100, wrong: rnd(50) / 100, lost: 1 + rnd(4), data: rnd(50) / 100, used: rnd(20) / 100, codeMiss: rnd(50) / 1000, dataMiss: rnd(90) / 1000 }));
  const all = machines.flatMap((m) => M.FIXES.map((f) => M.improve(m, f)));
  python(all.map((m) => ['cost', [m]])).forEach((theirs, i) => assert.ok(Math.abs(M.cost(all[i]).cpi - theirs) < 1e-4, JSON.stringify(all[i])));
});
