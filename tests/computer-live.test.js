'use strict';
// The live 3D computer (docs/ui/live-3d.md): the learner's program gives what the same program gives in JavaScript,
// every sum the adder shows is the sum of the run, and only parts that exist are lit.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const load = (f) => import(pathToFileURL(path.join(__dirname, '../client/src/motion/computer', `${f}.ts`)).href);
const dice = (seed) => () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);

/** The lit metal of a model: its materials called sig-…, read from the head of the file. */
function glows(stop) {
  const b = fs.readFileSync(path.join(__dirname, '../public/coa/live', `${stop}.glb`));
  const head = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString('utf8'));
  return head.materials.map((m) => m.name).filter((n) => n.startsWith('sig-')).map((n) => n.slice(4));
}

/** The second engine: the same lines as JavaScript. */
function plain(src) {
  const names = [...new Set([...src.matchAll(/([a-z]\w*)\s*=(?!=)/g)].map((m) => m[1]))];
  const body = src.replace(/(while|if)\s+([^({][^{]*)\{/g, '$1 ($2) {');
  // eslint-disable-next-line no-new-func
  return new Function(`const out = []; const print = (v) => out.push(v); let ${names.join(', ')};\n${body}\nreturn { out, vars: { ${names.join(', ')} } }`)();
}

test('programs give what JavaScript gives', async () => {
  const { compile, moments, EXAMPLES } = await load('live/program');
  const roll = dice(4);
  const pick = (list) => list[Math.floor(roll() * list.length)];
  const made = Array.from({ length: 120 }, () => {
    const term = () => pick(['a', 'b', 'c', String(Math.floor(roll() * 400))]);
    const sum = () => pick([() => term(), () => `${term()} + ${term()}`, () => `${term()} - ${term()}`])();
    const line = () => `${pick(['a', 'b', 'c'])} = ${sum()}`;
    const loops = 1 + Math.floor(roll() * 3);
    return `a = ${Math.floor(roll() * 300)}\nb = ${Math.floor(roll() * 300)}\nc = 0\nn = 0\nwhile n < ${loops} {\n  ${line()}\n  if a ${pick(['<', '>', '<=', '>=', '==', '!='])} ${term()} {\n    ${line()}\n  } else {\n    print(${pick(['a', 'b', 'c'])})\n  }\n  n = n + 1\n}\nprint(a)\nprint(b)\nprint(c)`;
  });
  let checked = 0;
  for (const src of [...EXAMPLES.map((e) => e.code), ...made]) {
    const want = plain(src);
    if ([...Object.values(want.vars), ...want.out].some((v) => Math.abs(v) > 15000)) continue;
    const { list, endless } = moments(compile(src));
    if (endless) continue;
    const last = list.at(-1);
    assert.deepEqual(last.out.map(Number), want.out, src);
    for (const [k, v] of Object.entries(want.vars)) if (v !== undefined) assert.equal(Number(last.vars[k]), v, `${k} in\n${src}`);
    checked++;
  }
  assert.ok(checked > 90, `${checked} programs were compared`);
});

test('a program that never ends is stopped, and mistakes are named with their line', async () => {
  const { compile, moments, CodeError } = await load('live/program');
  assert.equal(moments(compile('a = 0\nwhile a < 1 {\n  a = 0\n}')).endless, true);
  for (const [src, line] of [['a = b', 1], ['a = 1\na = 5 * 2', 2], ['x = 1\nwhile x > 0 {\n  x = x - 1', 2], ['a = 70000', 1], ['a = 1\nb = a +', 2]]) {
    assert.throws(() => compile(src), (e) => e instanceof CodeError && e.line === line && e.message.startsWith(`Line ${line}: `), src);
  }
});

test('at every stop only parts that exist are lit, and the adder adds the numbers of the run', async () => {
  const { compile, moments, columnsOf, EXAMPLES } = await load('live/program');
  const { signals } = await load('live/signals');
  const { STOPS } = await load('beyond/zoom/stops');
  for (const e of EXAMPLES) {
    const { list } = moments(compile(e.code));
    for (const m of [null, ...list]) for (const s of STOPS) {
      const sig = signals(s.id, m);
      const known = new Set([...s.parts.map((p) => p.id), ...(s.wires ?? []).flatMap((w) => [w.id, w.sig]), ...Array.from({ length: 64 }, (_, i) => `bit${i}`), 'fin1', 'c', ...glows(s.id)]);
      for (const id of [...sig.hot, ...Object.keys(sig.value)]) assert.ok(known.has(id), `${s.id}: ${id}`);
      for (const r of sig.routes) assert.ok(r.points.length > 1 && r.points.flat().every(Number.isFinite), `${s.id}: a way`);
    }
    for (const m of list) assert.equal(columnsOf(m.sum).reduce((n, c, i) => n + c.sum * 2 ** i, 0), m.sum.out);
  }
});

test('every stop has its model and its still picture', async () => {
  const { STOPS } = await load('beyond/zoom/stops');
  const pub = path.join(__dirname, '../public/coa');
  STOPS.forEach((s, i) => {
    assert.ok(fs.existsSync(path.join(pub, 'live', `${s.id}.glb`)), s.id);
    assert.ok(fs.existsSync(path.join(pub, 'zoom', `rest-${i}.webp`)), `still picture ${i}`);
  });
});
