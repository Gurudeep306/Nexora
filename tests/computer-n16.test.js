'use strict';
// N16, the machine of the Computer Organisation course: the engine in the browser and the one in Python agree on
// every step of random programs, and the assembler explains what it cannot read.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const load = () => import(pathToFileURL(path.join(root, 'client/src/motion/computer/rules/n16.ts')).href);

test('both engines agree on every step of 300 random programs', async () => {
  const M = await load();
  let seed = 7;
  const rnd = (n) => (seed = (seed * 48271) % 2147483647) % n;
  const r = () => `R${rnd(8)}`;
  const line = (n) => {
    const [op, f] = M.OPS[rnd(20) ? 1 + rnd(15) : 0];
    const at = () => `L${rnd(n)}`;
    if (f === 'R') return `${op} ${r()}, ${r()}, ${r()}`;
    if (f === 'I') return `${op} ${r()}, ${r()}, ${rnd(64) - 32}`;
    if (f === 'M') return rnd(2) ? `${op} ${r()}, ${rnd(64) - 32}(${r()})` : `${op} ${r()}, ${at()}`;
    if (f === 'B') return `${op} ${r()}, ${r()}, ${at()}`;
    if (f === 'L') return `${op} ${r()}, ${op === 'CALL' ? at() : rnd(512) - 256}`;
    if (f === 'J') return `${op} ${at()}`;
    return f === 'S' ? `${op} ${r()}` : op;
  };
  const sources = Array.from({ length: 300 }, () => {
    const n = 8 + rnd(20);
    return Array.from({ length: n }, (_, i) => `L${i}: ${rnd(9) ? line(n) : rnd(65536) - 32768 + ''}`).join('\n');
  });
  const py = spawnSync('python3', ['content/gate-notes/_checks/coa/_n16.py'], { cwd: root, input: JSON.stringify(sources), encoding: 'utf8', maxBuffer: 1e9 });
  assert.equal(py.status, 0, py.stderr);
  JSON.parse(py.stdout).forEach((theirs, i) => {
    const ours = M.run(M.assemble(sources[i]), 60).map((d) => ({
      at: d.at, op: d.instr.op, pc: d.pc, regs: d.after.regs, out: d.after.out, trips: d.data ? 2 : 1,
      mem: Object.fromEntries(Object.entries(d.after.mem).filter(([, v]) => v)),
    }));
    assert.deepEqual(ours, theirs, sources[i]);
  });
});

test('a word read back is the instruction that was written', async () => {
  const M = await load();
  for (const line of ['ADD R3, R1, R2', 'ADDI R1, R1, -1', 'LI R1, -256', 'LOAD R1, 6(R2)', 'LOAD R1, 5', 'STORE R3, -1(R7)', 'BEQ R1, R2, -3', 'JUMP 4095', 'CALL R7, 300', 'JR R7', 'OUT R4', 'HALT']) assert.equal(M.text(M.decode(M.assemble(line).words[0])), line);
});

test('what the assembler cannot read, it explains', async () => {
  const M = await load();
  for (const [src, say] of [['', /at least one/], ['MOV R1, R2', /no instruction “MOV”/], ['ADD R1, R2', /needs 3 operands/], ['ADD R1, R2, R9', /R0 to R7/], ['LI R1, 300', /-256 to 255/], ['JUMP away', /no name “away”/], ['a: HALT\na: HALT', /used twice/], ['70000', /16 bits/]]) assert.throws(() => M.assemble(src), say);
});
