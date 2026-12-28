'use strict';
// The rules behind chapters 2 and 3 of Computer Organisation, held against a second way of working them out.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const load = (f) => import(pathToFileURL(path.join(__dirname, '..', 'client/src/motion/computer', f)).href);

test('the small compiler writes programs that do what the line of C says', async () => {
  const { compile, value } = await load('cpu/tools.ts');
  const { assemble, run } = await load('rules/n16.ts');
  const at = { a: 20, b: 21, c: 22, x: 23 };
  const lines = ['x = a', 'x = 0', 'x = a + b', 'x = a - b - c', 'x = a - (b - c)', 'x = (a + b) * 4 - c', 'x = 2 * 8 + a', 'a = a + 1', 'x = a - 200', 'x = (a - b) - (c - 7)', 'x = b * 2 * 4'];
  for (const vars of [{ a: 9, b: 4, c: 2, x: 0 }, { a: 0, b: 700, c: 65535, x: 5 }]) {
    for (const src of lines) {
      const code = [...compile(src, at).map((l) => l.line), 'HALT'];
      const rest = Array(20 - code.length).fill('0');
      const end = run(assemble([...code, ...rest, ...Object.values(vars)].join('\n'))).at(-1).after;
      const want = { ...vars, [src[0]]: value(src, vars) };
      assert.deepEqual(Object.keys(at).map((n) => end.mem[at[n]]), Object.keys(at).map((n) => want[n]), src);
    }
  }
  assert.throws(() => compile('x = y', at), /variables/);
  assert.throws(() => compile('x = a * 3', at), /2, 4 or 8/);
  assert.throws(() => compile('x = (a + b', at), /bracket/);
});

test('a loop: tests, passes and instructions', async () => {
  const { counted } = await load('cpu/runs.ts');
  for (let n = 0; n < 8; n++) assert.deepEqual(counted('top', n), { tests: n + 1, bodies: n, all: 4 * n + 5, shown: 3 * n });
  for (let n = 1; n < 8; n++) assert.deepEqual(counted('bottom', n), { tests: n, bodies: n, all: 3 * n + 4, shown: 3 * n });
});

test('addresses, bytes and gaps', async () => {
  const { filled, places, read4 } = await load('cpu/tools.ts');
  assert.deepEqual(places(100, [3, 3, 2, 2, 1].map((bytes) => ({ text: '', bytes }))), [100, 103, 106, 108, 110]);
  const bytes = [3, 0, 0, 0, 6, 0, 0, 0];
  assert.deepEqual([read4(bytes, 0), read4(bytes, 4), read4(bytes, 2), read4(bytes, 5)], [3, 6, 6 * 65536, null]);
  const task = { lines: ['LI R1, {A}', 'STORE R1, out', '{B}', 'out: 0'], name: 'out', at: 'out', want: [7] };
  assert.deepEqual(filled(task, { A: '7', B: 'HALT' }), [7]);
  assert.equal(filled(task, { A: '7', B: 'JUMP 0' }), null);
});

test('keys and letters', async () => {
  const { keyNumber } = await load('cpu/press.ts');
  const { KNOWN, rowsOf } = await load('rules/font.ts');
  assert.deepEqual(['A', 'a', 'Z', '1', '9', '0'].map(keyNumber), [4, 4, 29, 30, 38, 39]);
  assert.equal(KNOWN.length, 62);
  // The letter T: a bar at the top, a stem below it.
  assert.deepEqual(rowsOf('T'), [0b01111100, 0b00010000, 0b00010000, 0b00010000, 0b00010000, 0b00010000, 0b00010000, 0]);
  assert.equal(new Set(KNOWN.map((ch) => rowsOf(ch).join())).size, KNOWN.length);
});

test('time, averages, waiting and shared work', async () => {
  const { amdahl, onCores } = await load('speed/parts.ts');
  const { average, stalls, time } = await load('speed/time.ts');
  assert.equal(time({ n: 10, cpi: 4, ghz: 2 }), 20);
  assert.equal(average([{ cpi: 1, count: 90 }, { cpi: 5, count: 10 }]), 1.4);
  assert.deepEqual(stalls({ cpi: 2, share: 25, missI: 2, missD: 8, penalty: 100 }), [2, 2, 2]);
  assert.equal(amdahl(80, 4), 2.5);
  assert.equal(amdahl(0, 9), 1);
  const T = [1, 2, 3, 4, 5].map((n) => onCores({ alone: 10, shared: 90, extra: 10 }, n));
  assert.deepEqual([T[0], T.indexOf(Math.min(...T)) + 1], [100, 3]);
});
