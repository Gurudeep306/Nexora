'use strict';
// Input and output in the Computer Organisation course: the rules behind the figures agree with a second engine in
// Python, and an interrupt leaves a program as it was.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const load = () => import(pathToFileURL(path.join(root, 'client/src/motion/computer/rules/io.ts')).href);

test('both engines agree on 600 random cases', async () => {
  const M = await load();
  let seed = 11;
  const rnd = (n) => (seed = (seed * 48271) % 2147483647) % n;
  const cases = Array.from({ length: 600 }, (_, i) => {
    const kind = ['frame', 'found_at', 'refills', 'serve', 'bus'][i % 5];
    if (kind === 'frame') return [kind, [rnd(128), 7 + rnd(2), Boolean(rnd(2)), 1 + rnd(2)]];
    if (kind === 'found_at') return [kind, [rnd(50), 1 + rnd(25)]];
    if (kind === 'refills') return [kind, [1 + rnd(300000), 10 + rnd(8)]];
    if (kind === 'serve') return [kind, [[1, 2, 3, 4].slice(rnd(3)).map((level) => [`S${level}`, rnd(20), 1 + rnd(8), level]), 40, Boolean(rnd(2))]];
    return [kind, [['burst', 'steal', 'hidden'][rnd(3)], 1 + rnd(4), 1 + rnd(6), 24]];
  });
  const py = spawnSync('python3', ['content/gate-notes/_checks/coa/_devices.py'], { cwd: root, input: JSON.stringify(cases), encoding: 'utf8' });
  assert.equal(py.status, 0, py.stderr);
  JSON.parse(py.stdout).forEach((theirs, i) => {
    const [kind, a] = cases[i];
    const ours = {
      frame: () => M.frame(...a).map((b) => b.bit),
      found_at: () => M.foundAt(...a),
      refills: () => M.refills(...a),
      serve: () => M.serve(a[0].map(([id, at, needs, level]) => ({ id, at, needs, level })), a[1], a[2]).map((s) => [s.id, s.from, s.to]),
      bus: () => {
        const cs = M.busCycles(...a);
        const at = (f) => cs.flatMap((c, t) => (f(c) ? [t] : []));
        return [at((c) => c.owner === 'dma'), at((c) => c.waits)];
      },
    }[kind]();
    assert.deepEqual(ours, theirs, JSON.stringify(cases[i]));
  });
});

test('a careful handler is never noticed, wherever the key is pressed', async () => {
  const M = await load();
  const program = 'LI R1, 3\nLI R2, 0\nloop: ADD R2, R2, R1\nADDI R1, R1, -1\nBNE R1, R0, loop\nOUT R2\nHALT';
  for (let k = 1; k <= 11; k++) {
    const all = M.interrupt(program, ['STORE R1, 30(R0)', 'LOAD R1, -1(R0)', 'OUT R1', 'LOAD R1, 30(R0)', 'RETI'], k);
    const end = all.at(-1).state;
    assert.equal(end.out.length, 2);
    assert.deepEqual(end.out.filter((v) => v !== M.KEY.code), [6]);
    assert.equal(all.find((m) => m.kind === 'return').state.pc, all.find((m) => m.kind === 'finish').state.pc);
  }
  assert.throws(() => M.interrupt(program, ['OUT R1', 'RETI'], 13), /over|HALT/);
});
