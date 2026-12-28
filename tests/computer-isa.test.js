'use strict';
// Instructions in the Computer Organisation course: the rules behind the figures and a second engine in Python
// (content/gate-notes/_checks/coa/_isa.py) agree on random work, and the GATE cases come out right.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const load = (f) => import(pathToFileURL(path.join(root, 'client/src/motion/computer/rules', `${f}.ts`)).href);
const python = (work) => {
  const py = spawnSync('python3', ['content/gate-notes/_checks/coa/_isa.py'], { cwd: root, input: JSON.stringify(work), encoding: 'utf8', maxBuffer: 1e9 });
  assert.equal(py.status, 0, py.stderr);
  return JSON.parse(py.stdout);
};
let seed = 11;
const rnd = (n) => (seed = (seed * 48271) % 2147483647) % n;
const pick = (a) => a[rnd(a.length)];
const times = (n, f) => Array.from({ length: n }, (_, i) => f(i));

test('fields and growing opcodes', async () => {
  const F = await load('fields');
  const cases = times(400, () => {
    const width = 10 + rnd(8);
    const kinds = times(2 + rnd(3), () => [rnd(width - 1), 1 + rnd(12)]).sort((a, b) => b[0] - a[0]);
    return { width, kinds };
  });
  const theirs = python([...cases.map((c) => ['open_codes', [c.width, c.kinds]]), ...cases.map((c) => ['shortest', [c.kinds]]), ...times(70, (n) => ['bits_for', [n + 1]]), ...times(70, (n) => ['stored', [n + 1, 8]])]);
  let full = 0;
  cases.forEach((c, i) => {
    const kinds = c.kinds.map(([operands, used]) => ({ operands, used }));
    if (theirs[i]) assert.deepEqual(F.expand(c.width, kinds).map((l) => l.open), theirs[i], JSON.stringify(c));
    else { full++; assert.throws(() => F.expand(c.width, kinds), /codes/); }
    const l = F.lengths(kinds);
    assert.deepEqual([l.opcode, l.fixed, l.growing], theirs[400 + i]);
  });
  assert.ok(full > 20 && full < 380);
  times(70, (n) => { assert.equal(F.bitsFor(n + 1), theirs[800 + n]); assert.equal(F.stored(n + 1, 8), theirs[870 + n]); });
});

test('one statement on five kinds of machine: the same value everywhere, at the cost worked out from the tree', async () => {
  const A = await load('addresses');
  const expr = (d) => (d === 0 || !rnd(4) ? pick([...'XYWV']) : `(${expr(d - 1)} ${pick(['+', '-', '*'])} ${expr(d - 1)})`);
  const cases = times(300, () => [`Z = ${expr(3)}`, pick(['3', '2', '1', '0', 'ls'])]);
  cases.push(['Z = X * Y * W + V', '1'], ['Z = X * Y * W ^ V', '1'], ['Z = X - Y - W', '0'], ['Z = X ^ Y ^ W', '0']);
  const theirs = python(cases.map((c) => ['cost', c]));
  const mem = { X: 3, Y: 2, W: 2, V: 1 };
  cases.forEach(([src, style], i) => {
    const want = Function('X', 'Y', 'W', 'V', `return ${src.slice(4).replace(/\^/g, '**')}`)(3, 2, 2, 1);
    for (const reuse of [false, true]) {
      const rs = A.execute(A.compile(src, style, reuse), style, mem);
      assert.equal(rs.at(-1).mem.Z, want, `${src} on ${style}`);
      assert.deepEqual([rs.length, A.dataTrips(rs)], theirs[i], `${src} on ${style}`);
    }
  });
});

test('addressing modes, moved programs, distances and byte order', async () => {
  const M = await load('modes');
  const modes = ['immediate', 'direct', 'indirect', 'register', 'register-indirect', 'displacement', 'base-index', 'relative', 'auto-increment', 'auto-decrement'];
  const mem = Object.fromEntries(times(200, (i) => [i, rnd(200)]));
  const cases = times(300, () => [{ mode: pick(modes), a: rnd(40), reg: 'R1', index: 'R2', size: pick([1, 2, 4]) }, { R1: 20 + rnd(60), R2: rnd(9) }, 100 + rnd(50)]);
  const moves = times(60, () => [pick(['absolute', 'relative', 'base', 'indirect']), 100, 2 + rnd(5), 10 + rnd(9), rnd(3) * 20 + 40, !rnd(2)]);
  const words = times(60, () => [rnd(2 ** 31), 4, pick(['big', 'little'])]);
  const theirs = python([...cases.map(([o, regs, pc]) => ['find', [o, regs, { ...mem }, pc]]), ...moves.map((m) => ['leads', m]), ...words.map((w) => ['to_bytes', w])].map(([n, a]) => (n === 'find' ? ['find_json', a] : [n, a])));
  cases.forEach(([o, regs, pc], i) => {
    const f = M.find(o, { regs: { ...regs, PC: pc }, mem, pc });
    assert.deepEqual([f.ea ?? null, f.value, f.trips, f.regs], theirs[i], JSON.stringify(o));
  });
  moves.forEach((m, i) => { const r = M.moved(...m); assert.deepEqual([r.leads, r.right], theirs[300 + i], JSON.stringify(m)); });
  words.forEach((w, i) => { const b = M.bytesOf(...w); assert.deepEqual(b, theirs[360 + i]); assert.equal(M.numberOf(b, w[2]), w[0]); });
  assert.equal(M.offset(3, 0, 4), -16); // GATE CSE 2017, set 1
  for (let pos = 0; pos < 8; pos++) for (let v = 0; v < 256; v++) assert.equal((v & M.maskOf('one', pos, 8)) !== 0, ((v >> pos) & 1) === 1);
});

test('the stack in all four orders, calls and windows', async () => {
  const S = await load('stack');
  const cases = times(200, () => {
    let depth = 0;
    const todo = times(1 + rnd(8), () => (depth && rnd(2) ? (depth--, null) : (depth++, 1000 + rnd(500) * 2)));
    return [todo, 500, 300, pick([2, 4]), 2, pick([0, 2]), pick(['up', 'down']), pick(['top', 'free'])];
  });
  const theirs = python([...cases.map((c) => ['calls', c]), ...times(40, (i) => ['window_registers', [2 + (i % 6), 1 + (i % 5), i % 7, i % 4]])]);
  cases.forEach(([todo, pc, sp, call, size, psw, grows, at], i) => {
    const ms = S.calls(todo, { call, pc: size, psw: psw || undefined }, { pc, sp, order: { grows, sp: at } });
    const [last, stack] = [ms.at(-1), ms.findLast((m) => 'sp' in m)];
    assert.deepEqual([last.pc, stack.sp], theirs[i].slice(0, 2), JSON.stringify(cases[i]));
  });
  times(40, (i) => assert.equal(S.windowRegisters({ windows: 2 + (i % 6), ins: 1 + (i % 5), locals: i % 7, globals: i % 4 }), theirs[200 + i]));
});

test('random small programs', async () => {
  const T = await load('toy');
  const r = () => `R${1 + rnd(3)}`;
  const from = () => pick([r, () => `#${rnd(50)}`, () => `(${r()})`, () => `${rnd(9)}(${r()})`, () => `(${20 + rnd(9)})`, () => `(${r()})+`, () => `-(${r()})`])();
  const to = () => pick([r, r, () => `(${r()})`, () => `(${20 + rnd(9)})`])();
  const line = (n) => pick([() => `${pick(['MOV', 'ADD', 'SUB', 'AND', 'OR', 'XOR', 'MUL'])} ${to()}, ${from()}`, () => `${pick(['INC', 'DEC', 'SHR', 'SHL', 'RRC', 'RLC'])} ${r()}`, () => `CMP ${r()}, ${from()}`, () => `${pick(['JMP', 'JZ', 'JNZ', 'JC', 'BNZ'])} L${rnd(n)}`])();
  const cases = times(400, () => { const n = 4 + rnd(9); return [times(n, (i) => `L${i}: ${line(n)}`).join('\n') + '\nHALT', { R1: rnd(60), R2: rnd(60), R3: rnd(60) }, { 20: 7, 21: 9, 22: 30 }, 8, rnd(2), 80]; });
  const theirs = python(cases.map((c) => ['toy', c]));
  cases.forEach(([src, regs, mem, bits, carry, most], i) => {
    const all = T.runToy(T.read(src), { regs, mem, bits, carry }, most);
    const last = all.at(-1);
    const sum = (k) => all.reduce((a, x) => a + x[k], 0);
    assert.deepEqual({ regs: last.regs, mem: Object.fromEntries(Object.entries(last.mem)), reads: sum('reads'), writes: sum('writes'), steps: all.length, carry: last.carry }, theirs[i], src);
  });
});

test('what a program cannot say is explained', async () => {
  const T = await load('toy');
  for (const [src, say] of [['', /at least one/], ['FLY R1', /no instruction “FLY”/], ['MOV R1', /needs 2 operands/]]) assert.throws(() => T.read(src), say);
  assert.throws(() => T.runToy(T.read('JMP AWAY'), { regs: {} }), /no line called/);
});
