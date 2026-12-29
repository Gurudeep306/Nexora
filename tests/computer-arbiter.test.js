'use strict';
// Who may use the bus (COA lesson 11-06): the rules behind the figures agree with a second engine in Python.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const load = () => import(pathToFileURL(path.join(root, 'client/src/motion/computer/rules/arbiter.ts')).href);

test('both engines give the bus to the same master', async () => {
  const M = await load();
  let seed = 5;
  const rnd = (n) => (seed = (seed * 48271) % 2147483647) % n;
  const cases = [];
  for (const order of ['fixed', 'turn']) for (let last = -1; last < 4; last++) for (let m = 0; m < 16; m++) cases.push(['choose', [[0, 1, 2, 3].map((i) => Boolean((m >> i) & 1)), order, last]]);
  for (let i = 0; i < 200; i++) cases.push(['rides', [Array.from({ length: 2 + rnd(3) }, () => rnd(12)), 1 + rnd(4), 40, ['fixed', 'turn'][rnd(2)]]]);
  for (let i = 0; i < 200; i++) cases.push(['winner', [Array.from({ length: 1 + rnd(5) }, () => rnd(16))]]);
  for (let n = 1; n < 40; n++) cases.push(['wires', [n]]);
  const py = spawnSync('python3', ['content/gate-notes/_checks/coa/_arbiter.py'], { cwd: root, input: JSON.stringify(cases), encoding: 'utf8' });
  assert.equal(py.status, 0, py.stderr);
  const ours = {
    choose: M.choose,
    rides: (...a) => M.rides(...a).runs.map((r) => [r.who, r.from, r.to]),
    winner: (ids) => parseInt(M.contest(ids, 4).at(-1).lines, 2),
    wires: (n) => Object.values(M.wiresFor(n)),
  };
  JSON.parse(py.stdout).forEach((theirs, i) => assert.deepEqual(ours[cases[i][0]](...cases[i][1]), theirs, JSON.stringify(cases[i])));
});

test('in turn nobody waits longer than one ride of every other master', async () => {
  const { rides } = await load();
  for (const n of [2, 3, 4]) assert.ok(rides(Array(n).fill(0), 2, 60, 'turn').longest.every((w) => w <= 2 * (n - 1)), `${n} masters`);
  assert.ok(rides([0, 0], 2, 60, 'fixed').longest[1] === 60, 'the second one never gets it');
});
