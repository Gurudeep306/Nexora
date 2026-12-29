'use strict';
// The data path of the Computer Organisation course: its steps, signal by signal, do what the instruction set says.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const load = (f) => import(pathToFileURL(path.join(__dirname, '../client/src/motion/computer/rules', f)).href);

test('one, two and three buses run 300 random programs like N16', async () => {
  const [C, N] = [await load('control.ts'), await load('n16.ts')];
  let seed = 11;
  const rnd = (n) => (seed = (seed * 48271) % 2147483647) % n;
  const r = () => `R${rnd(8)}`;
  const seen = new Set();
  for (let t = 0; t < 300; t++) {
    const lines = Array.from({ length: 12 }, (_, at) => {
      const op = N.OPS[1 + rnd(15)][0];
      return { ADD: 1, SUB: 1, AND: 1, OR: 1, SLT: 1 }[op] ? `${op} ${r()}, ${r()}, ${r()}` : { LOAD: 1, STORE: 1 }[op] ? `${op} ${r()}, ${20 + rnd(8)}` : op === 'ADDI' ? `ADDI ${r()}, ${r()}, ${rnd(64) - 32}`
        : op === 'LI' ? `LI ${r()}, ${rnd(40) - 20}` : op === 'CALL' ? `CALL ${r()}, ${at + 1 + rnd(12 - at)}` : op === 'JUMP' ? `JUMP ${at + 1 + rnd(12 - at)}` : op === 'OUT' ? `OUT ${r()}` : op === 'JR' ? 'OUT R0' : `${op} ${r()}, ${r()}, ${rnd(12 - at)}`;
    });
    const p = N.assemble([...lines, 'HALT', ...Array.from({ length: 16 }, () => rnd(99))].join('\n'));
    const truth = N.run(p, 40);
    for (const buses of [1, 2, 3]) {
      let s = C.power(p);
      for (const d of truth) {
        const ran = C.instruction(s, buses);
        s = ran.at(-1).after;
        seen.add(d.instr.op);
        assert.deepEqual([s.regs, s.mem, s.out, s.halted], [d.after.regs, { ...s.mem, ...d.after.mem }, d.after.out, d.after.halted], `${buses} buses, ${N.text(d.instr)}`);
        if (!s.halted) assert.equal(s.pc, d.after.pc, N.text(d.instr));
      }
    }
  }
  assert.equal(seen.size, 15);
});

test('steps of every instruction on one, two and three buses', async () => {
  const [C, N] = [await load('control.ts'), await load('n16.ts')];
  const count = (src, b) => C.instruction(C.power(N.assemble(src)), b).length;
  const table = { 'ADD R3, R1, R2': [6, 5, 4], 'LOAD R1, 5': [8, 7, 6], 'STORE R1, 5': [8, 7, 6], 'BEQ R1, R1, 2': [8, 7, 5], 'BNE R1, R1, 2': [6, 6, 5], 'LI R1, 4': [4, 4, 4], 'JUMP 3': [4, 4, 4], 'CALL R7, 3': [5, 5, 5] };
  for (const [src, want] of Object.entries(table)) assert.deepEqual([1, 2, 3].map((b) => count(src, b)), want, src);
});

test('signals that cannot work together are explained', async () => {
  const [C, N] = [await load('control.ts'), await load('n16.ts')];
  const s = C.power(N.assemble('ADD R3, R1, R2'));
  const bad = (on, why, from = s) => assert.throws(() => C.tick(from, on), why);
  bad(['PCout', 'Zout', 'MARin'], /same time/);
  bad(['MARin'], /nothing is on the bus/);
  bad(['RAout', 'Add', 'Zin'], /first number/);
  bad(['WMFC'], /nobody has asked/);
  bad(['MDRout', 'IRin'], /before memory has answered/, C.tick(s, ['PCout', 'MARin', 'Read']).after);
});

test('equations, fields and orders of moves', async () => {
  const C = await load('control.ts');
  const table = { I1: [['a'], ['b', 'c'], ['a']], I2: [['a'], ['c'], ['b']] };
  assert.equal(C.written(C.equation(table, 'a')), 'T1 + T3·I1');
  assert.equal(C.written(C.equation(table, 'c')), 'T2');
  assert.deepEqual([C.field(20, false), C.field(70, false), C.field(8, false), C.field(8, true), C.field(1, true)], [5, 7, 3, 4, 1]);
  const at = C.schedule([{ id: 'a', name: '', uses: ['bus'] }, { id: 'b', name: '', uses: ['bus'] }, { id: 'c', name: '', uses: ['mem'], after: ['a'], len: 2 }]);
  assert.deepEqual(at.map((x) => [x.at, x.end]), [[1, 1], [2, 2], [2, 3]]);
});
