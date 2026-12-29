'use strict';
// The ALU of the Computer Organisation course: the rules behind its figures agree with a second engine in Python.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const load = () => import(pathToFileURL(path.join(root, 'client/src/motion/computer/rules/alu.ts')).href);

test('both engines agree on 900 random cases', async () => {
  const M = await load();
  let seed = 7;
  const rnd = (n) => (seed = (seed * 48271) % 2147483647) % n;
  const kinds = ['add_sub', 'carries', 'arith', 'ripple_times', 'ahead_times', 'shift', 'multiply', 'divide', 'additions'];
  const cases = Array.from({ length: 900 }, (_, i) => {
    const kind = kinds[i % kinds.length], n = 2 + rnd(7), v = () => rnd(2 ** n);
    return [kind, {
      add_sub: () => [v(), v(), Boolean(rnd(2)), n], carries: () => [v(), v(), rnd(2), n], arith: () => [v(), v(), rnd(4), rnd(2), n],
      ripple_times: () => [1 + rnd(32), 1 + rnd(5), 1 + rnd(5)], ahead_times: () => [4 * (1 + rnd(8)), 4],
      shift: () => { const w = [4, 8, 16][rnd(3)]; return [rnd(2 ** w), rnd(w), ['left', 'right', 'arith', 'rotate'][rnd(4)], w]; },
      multiply: () => [v(), v(), n], divide: () => [v(), 1 + rnd(2 ** n - 1), n], additions: () => [v(), 1 + rnd(2 ** n - 1), n, Boolean(rnd(2))],
    }[kind]()];
  });
  const py = spawnSync('python3', ['content/gate-notes/_checks/coa/_alu.py'], { cwd: root, input: JSON.stringify(cases), encoding: 'utf8' });
  assert.equal(py.status, 0, py.stderr);
  const b = M.bitsOf, val = M.valueOf;
  const ours = {
    add_sub: (x, y, s, n) => { const r = M.addSub(b(x, n), b(y, n), s); return [val(r.sum), r.flags.Z, r.flags.C, r.flags.N, r.flags.V]; },
    carries: (x, y, c, n) => { const r = M.addRow(b(x, n), b(y, n), c).carries; assert.deepEqual(M.lookAhead(b(x, n), b(y, n), c).carries, r); return r; },
    arith: (x, y, s, c, n) => val(M.arith(b(x, n), b(y, n), s, c).sum),
    ripple_times: (n, x, g) => { const r = M.rippleTimes(n, x, g); return [r.carry, r.sum]; },
    ahead_times: (n, k) => { const r = M.aheadTimes(n, k); return [r.carry, r.sum]; },
    shift: (x, by, kind, n) => val(M.shiftRows(b(x, n), by, kind).at(-1).bits),
    multiply: (m, q, n) => M.multiply(m, q, n).map((s) => val([...s.after.q, ...s.after.a, s.after.c])),
    divide: (x, d, n) => {
      const fast = M.divide(x, d, n, false);
      assert.deepEqual([fast.q, fast.r], [Math.floor(x / d), x % d]);
      return M.divide(x, d, n, true).steps.map((s) => [s.bit, s.after.a]);
    },
    additions: (x, d, n, restore) => { const r = M.divide(x, d, n, restore); return n + (restore ? r.steps.filter((s) => s.restored).length : Number(r.last)); },
  };
  JSON.parse(py.stdout).forEach((theirs, i) => assert.deepEqual(ours[cases[i][0]](...cases[i][1]), theirs, JSON.stringify(cases[i])));
});

test('a slice and the codes of the arithmetic unit do what their names say', async () => {
  const M = await load();
  for (let i = 0; i < 64; i++) {
    const [a, b, c, s] = [i & 1, (i >> 1) & 1, (i >> 2) & 1, i >> 4];
    assert.equal(M.slice(a, b, c, 0, 0, s).out, [a & b, a | b, a ^ b ^ c, 0][s]);
  }
  const says = { 'A + B': (a, b) => a + b, 'A + B + 1': (a, b) => a + b + 1, 'A − B − 1': (a, b) => a - b - 1, 'A − B': (a, b) => a - b, A: (a) => a, 'A + 1': (a) => a + 1, 'A − 1': (a) => a - 1 };
  M.OPERATION.forEach((row, s) => row.forEach((name, c) => {
    for (let a = 0; a < 16; a++) for (let b = 0; b < 16; b++) assert.equal(M.valueOf(M.arith(M.bitsOf(a, 4), M.bitsOf(b, 4), s, c).sum), (says[name](a, b) + 32) % 16, name);
  }));
});
