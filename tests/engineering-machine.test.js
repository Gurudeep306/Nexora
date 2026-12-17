'use strict';
/*
  The toy machine (phase P42, docs/engineering/ENGINES.md §11): every
  instruction, numbers wrapping like a byte, an endless loop stopped at the
  step limit, text written as UTF-8 bytes, and the same record always giving
  the same events (the browsers are checked by scripts/engineering/determinism.mjs).
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const ROOT = path.join(__dirname, '..');
const load = (f) => import(pathToFileURL(path.join(ROOT, 'client', 'src', 'engineering', 'engines', 'machine', 'core', f)).href);
const kindsOf = () => import(pathToFileURL(path.join(ROOT, 'client', 'src', 'engineering', 'engines', 'kinds.ts')).href);

async function play(cells, actions, knobs = {}) {
  const { machineEngine, machineRecord } = await load('engine.ts');
  const e = machineEngine();
  await e.start(machineRecord(cells, actions, knobs));
  return { events: e.events(), state: e.state() };
}

test('an instruction is a number: 16 × what to do + which cell', async () => {
  const { decode, encode, assemble } = await load('machine.ts');
  assert.deepEqual(decode(62), { op: 'add', cell: 14 });
  assert.deepEqual(decode(0), { op: 'stop', cell: 0 });
  assert.deepEqual(decode(127), { op: 'print', cell: 15 });
  assert.equal(decode(128), null);
  assert.equal(decode(255), null);
  for (let v = 0; v < 128; v++) assert.equal(encode(decode(v).op, decode(v).cell), v);
  assert.deepEqual(assemble(['load 13', 'add 14', 'ifzero 8', 'print', 'stop', '200']), [29, 62, 104, 112, 0, 200]);
  assert.throws(() => encode('add', 16), RangeError);
  assert.throws(() => assemble(['multiply 3']), RangeError);
});

test('every instruction does exactly its one job', async () => {
  const { assemble } = await load('machine.ts');
  // load, add, store, print, subtract, ifzero (not taken, then taken), jump, stop
  const cells = assemble(['load 14', 'add 15', 'store 13', 'print', 'subtract 14', 'subtract 15', 'ifzero 9', 'stop', 'stop', 'jump 11', 'stop', 'print', 'stop', '0', '20', '22']);
  const { events, state } = await play(cells, [{ type: 'run' }]);
  const steps = events.filter((e) => e.kind === 'machine.step').map((e) => [e.data.pc, e.data.op, e.data.acc, e.data.next]);
  assert.deepEqual(steps, [
    [0, 'load', 20, 1],
    [1, 'add', 42, 2],
    [2, 'store', 42, 3],
    [3, 'print', 42, 4],
    [4, 'subtract', 22, 5],
    [5, 'subtract', 0, 6],
    [6, 'ifzero', 0, 9],
    [9, 'jump', 0, 11],
    [11, 'print', 0, 12],
    [12, 'stop', 0, 12],
  ]);
  assert.deepEqual(state.shown, [42, 0]);
  assert.equal(state.cells[13], 42);
  const store = events.find((e) => e.kind === 'machine.step' && e.data.op === 'store');
  assert.deepEqual(store.data.wrote, [{ at: 13, from: 0, to: 42 }]);
  const load1 = events.find((e) => e.kind === 'machine.step' && e.data.op === 'load');
  assert.deepEqual(load1.data.read, [{ cell: 14, value: 20 }]);
  assert.deepEqual(load1.data.wrote, [{ at: 'acc', from: 0, to: 20 }]);
  const halt = events.at(-1);
  assert.equal(halt.kind, 'machine.halt');
  assert.deepEqual(halt.data, { reason: 'stop', pc: 12, count: 10 });
  // ifzero does not jump while the working number is not 0
  const { events: e2 } = await play(assemble(['load 15', 'ifzero 5', 'print', 'stop', 'stop', 'stop', '0', '0', '0', '0', '0', '0', '0', '0', '0', '7']), [{ type: 'run' }]);
  assert.deepEqual(e2.filter((e) => e.kind === 'machine.print').map((e) => e.data.value), [7]);
});

test('numbers wrap like a byte, and the step says so', async () => {
  const { assemble } = await load('machine.ts');
  const up = await play(assemble(['load 14', 'add 15', 'print', 'stop', '0', '0', '0', '0', '0', '0', '0', '0', '0', '0', '250', '10']), [{ type: 'run' }]);
  const add = up.events.find((e) => e.data.op === 'add');
  assert.equal(add.data.acc, 4);
  assert.equal(add.data.wrapped, true);
  assert.deepEqual(up.state.shown, [4]);
  const down = await play(assemble(['load 14', 'subtract 15', 'print', 'stop', '0', '0', '0', '0', '0', '0', '0', '0', '0', '0', '3', '5']), [{ type: 'run' }]);
  assert.deepEqual(down.state.shown, [254]);
  assert.equal(down.events.find((e) => e.data.op === 'subtract').data.wrapped, true);
  // a number put in a cell wraps too
  const set = await play([], [{ type: 'set', cell: 15, value: 300 }]);
  assert.deepEqual(set.events.at(-1).data, { cell: 15, from: 0, to: 44, asked: 300, wrapped: true });
});

test('adding 1 to 10 prints 55; adding 1 to 30 overflows to 209', async () => {
  const { assemble } = await load('machine.ts');
  const program = (n) => assemble(['load 13', 'add 14', 'store 13', 'load 14', 'subtract 15', 'store 14', 'ifzero 8', 'jump 0', 'load 13', 'print', 'stop', '0', '0', '0', String(n), '1']);
  assert.deepEqual((await play(program(10), [{ type: 'run' }])).state.shown, [55]);
  const big = await play(program(30), [{ type: 'run' }]);
  assert.deepEqual(big.state.shown, [465 % 256]);
  assert.ok(big.events.some((e) => e.data.wrapped === true));
});

test('an endless loop is stopped at the step limit; a cell that holds no instruction stops it too', async () => {
  const { assemble } = await load('machine.ts');
  const loop = await play(assemble(['jump 0']), [{ type: 'run' }], { limit: 50 });
  assert.equal(loop.events.filter((e) => e.kind === 'machine.step').length, 50);
  assert.deepEqual(loop.events.at(-1).data, { reason: 'limit', pc: 0, count: 50 });
  // the default limit is 1000
  const deflt = await play(assemble(['jump 0']), [{ type: 'run' }]);
  assert.equal(deflt.state.count, 1000);
  const bad = await play([200], [{ type: 'run' }]);
  assert.equal(bad.events.find((e) => e.kind === 'machine.step').data.op, 'none');
  assert.equal(bad.events.at(-1).data.reason, 'not-an-instruction');
  // stepping a stopped machine does nothing
  const after = await play([0], [{ type: 'step' }, { type: 'step' }]);
  assert.equal(after.events.filter((e) => e.kind === 'machine.step').length, 1);
  // after cell 15 comes cell 0
  const round = await play([...Array(15).fill(16 * 1 + 0), 0], [{ type: 'step' }]);
  assert.equal(round.events.find((e) => e.kind === 'machine.step').data.next, 1);
});

test('text becomes UTF-8 bytes in the cells (RFC 3629), and a long one does not fit', async () => {
  const { utf8 } = await load('engine.ts');
  assert.deepEqual(utf8('A').map((c) => c.bytes), [[65]]);
  assert.deepEqual(utf8('é')[0], { text: 'é', point: 0xe9, bytes: [0xc3, 0xa9] });
  assert.deepEqual(utf8('आ')[0], { text: 'आ', point: 0x0906, bytes: [0xe0, 0xa4, 0x86] });
  assert.deepEqual(utf8('😀')[0].bytes, [0xf0, 0x9f, 0x98, 0x80]);
  for (const s of ['Asha', 'आशा', 'naïve ₹50 😀']) assert.deepEqual(utf8(s).flatMap((c) => c.bytes), [...Buffer.from(s, 'utf8')]);
  const { events, state } = await play([], [{ type: 'encode', text: 'आशा', cell: 0 }]);
  const enc = events.at(-1);
  assert.equal(enc.kind, 'machine.encode');
  assert.equal(enc.data.bytes, 9);
  assert.equal(enc.data.fit, true);
  assert.deepEqual(state.cells.slice(0, 9), [...Buffer.from('आशा', 'utf8')]);
  const long = await play([], [{ type: 'encode', text: 'Gurudeep Krishnan', cell: 4 }]);
  assert.equal(long.events.at(-1).data.fit, false);
  assert.equal(long.state.cells[15], 'Gurudeep Krishnan'.charCodeAt(11));
});

test('the same record gives the same events; act() equals a replay; every kind is registered', async () => {
  const { machineEngine, machineRecord } = await load('engine.ts');
  const { assemble } = await load('machine.ts');
  const { KINDS, checkEventData } = await kindsOf();
  const cells = assemble(['load 13', 'add 14', 'store 13', 'load 14', 'subtract 15', 'store 14', 'ifzero 8', 'jump 0', 'load 13', 'print', 'stop', '0', '0', '0', '10', '1']);
  const actions = [{ type: 'step' }, { type: 'step' }, { type: 'set', cell: 14, value: 4 }, { type: 'run' }, { type: 'reset' }, { type: 'run' }];
  const a = machineEngine();
  const one = JSON.stringify(await a.replay(machineRecord(cells, actions)));
  const two = JSON.stringify(await machineEngine().replay(machineRecord(cells, actions)));
  assert.equal(one, two);
  const b = machineEngine();
  await b.start(machineRecord(cells, []));
  for (const x of actions) await b.act(x);
  assert.equal(JSON.stringify(b.events()), one);
  for (const e of b.events()) {
    assert.equal(KINDS[e.kind]?.engine, 'machine', e.kind);
    assert.deepEqual(checkEventData(KINDS, e.kind, e.data), [], e.kind);
    assert.equal(e.t, 0);
  }
  // every action's events carry its index
  assert.deepEqual([...new Set(b.events().map((e) => e.action))], [0, 1, 2, 3, 4, 5, 6]);
  await assert.rejects(machineEngine().start({ ...machineRecord(cells, []), engine: 'git' }));
});

test('a program as a learner writes it: one cell per line, notes after #, errors name the line', async () => {
  const { readProgram, ProgramError } = await load('machine.ts');
  assert.deepEqual(readProgram('# total in 13\nload 13\n\n  ADD 14  # n\nprint\n9\n'), [29, 62, 112, 9]);
  const lineOf = (text) => {
    try {
      readProgram(text);
      return null;
    } catch (e) {
      assert.ok(e instanceof ProgramError);
      return e.line;
    }
  };
  assert.equal(lineOf('load 13\nfly 2'), 2, 'no such instruction');
  assert.equal(lineOf('# a note\nadd'), 2, 'an instruction that uses a cell needs one');
  assert.equal(lineOf('load 16'), 1, 'cells are 0 to 15');
  assert.equal(lineOf('256'), 1, 'a number is one byte');
  assert.equal(lineOf(Array(17).fill('0').join('\n')), 17, 'at most 16 cells');
});

test('runProgram: inputs set, numbers shown, why and where it halted, steps', async () => {
  const { runProgram } = await load('engine.ts');
  const { assemble } = await load('machine.ts');
  const mul = assemble(['load 13', 'add 14', 'store 13', 'load 15', 'subtract 12', 'store 15', 'ifzero 8', 'jump 0', 'load 13', 'print', 'stop', '0', '1', '0']);
  assert.deepEqual(await runProgram(mul, { 14: 7, 15: 9 }), { shown: [63], reason: 'stop', at: 10, steps: 74 });
  assert.deepEqual((await runProgram(mul, { 14: 16, 15: 16 })).shown, [0], '256 wraps to 0');
  const loop = assemble(['print', 'jump 0']);
  const r = await runProgram(loop, {}, 10);
  assert.equal(r.reason, 'limit');
  assert.equal(r.shown.length, 5);
  assert.equal((await runProgram([200])).reason, 'not-an-instruction');
});
