'use strict';
// Compiler Design chapter 11: blocks, flow graphs and DAGs agree with a second method (Python), and every rewritten
// program the figures draw gives the same values as the one it came from.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const load = (f) => import(pathToFileURL(path.join(root, 'client', 'src', 'motion', 'compiler', 'blocks', f)).href);

/** The same numbers every run. */
function dice(seed) {
  let s = seed;
  const next = (n) => ((s = (Math.imul(s, 1103515245) + 12345) >>> 0) >>> 8) % n;
  return { next, pick: (xs) => xs[next(xs.length)] };
}
const python = (jobs) => {
  const r = spawnSync('python3', [path.join(root, 'content/gate-notes/_checks/cd/_lib11.py')], { input: JSON.stringify(jobs), encoding: 'utf8', maxBuffer: 1 << 26 });
  assert.equal(r.status, 0, r.stderr);
  return JSON.parse(r.stdout);
};

const NAMES = ['a', 'b', 'c', 'd'];
const line = (d, names = NAMES, ops = ['+', '-', '*']) => {
  const x = () => (d.next(5) ? d.pick(names) : String(d.next(4)));
  return d.next(5) ? `${d.pick(names)} = ${x()} ${d.pick(ops)} ${x()}` : `${d.pick(names)} = ${x()}`;
};
/** Straight code that may read and write an array. */
const block = (d, arrays) => Array.from({ length: 3 + d.next(5) }, () => (arrays && !d.next(3) ? (d.next(2) ? `${d.pick(NAMES)} = m[${d.pick(['a', 'b', '1'])}]` : `m[${d.pick(['a', 'b', '1'])}] = ${d.pick(NAMES)}`) : line(d)));
const jumps = (d, forward) => {
  const n = 4 + d.next(7);
  return Array.from({ length: n }, (_, i) => {
    const to = forward ? i + 2 + d.next(n - i - 1) : 1 + d.next(n);
    if (i === n - 1) return 'return a';
    return [`a = b + ${i}`, `a = b + ${i}`, `if a < b goto ${to}`, `goto ${to}`, forward ? `b = a` : 'return b'][d.next(5)];
  });
};

test('leaders, blocks, arrows and paths agree with the second method', async () => {
  const P = await load('program.ts');
  const G = await load('graph.ts');
  const d = dice(7);
  const all = Array.from({ length: 300 }, (_, i) => jumps(d, i % 2 === 0));
  const got = python([...all.map((lines) => ({ ask: 'flow', lines })), ...all.filter((_, i) => i % 2 === 0).map((lines) => ({ ask: 'paths', lines }))]);
  let counted = 0;
  all.forEach((lines, i) => {
    const p = P.readProgram(lines);
    const blocks = P.basicBlocks(p);
    const no = (n) => Number(n.slice(1));
    const edges = P.flowEdges(p, blocks).map((e) => [no(e.from), no(e.to)]).sort((x, y) => x[0] - y[0] || x[1] - y[1]);
    assert.deepEqual([blocks.map((b) => b.from + 1), edges, P.leaves(p, blocks).map(no)], got[i], lines.join('\n'));
    if (i % 2 === 0 && blocks.length <= 11) {
      const last = G.countPaths(p).frames.at(-1);
      assert.match(JSON.stringify(last), new RegExp(`\\b${got[all.length + i / 2]} paths?\\b`), lines.join('\n'));
      counted++;
    }
  });
  assert.ok(counted > 100);
});

test('the DAG has the nodes and edges the second method counts, plain and smallest', async () => {
  const P = await load('program.ts');
  const D = await load('dag.ts');
  const d = dice(19);
  const all = Array.from({ length: 400 }, () => block(d, false));
  const got = python(all.map((lines) => ({ ask: 'dag', lines })));
  all.forEach((lines, i) => {
    const b = P.readBlock(lines.join('\n'));
    const size = (g) => [g.nodes.length, g.edges.length];
    assert.deepEqual([size(D.buildDag(b)), size(D.buildDag(b, true))], got[i], lines.join('\n'));
  });
});

test('a block keeps its values when it is optimised or written back from its DAG', async () => {
  const P = await load('program.ts');
  const D = await load('dag.ts');
  const C = await load('change.ts');
  const d = dice(3);
  let shorter = 0;
  for (let i = 0; i < 1500; i++) {
    const lines = block(d, i % 3 === 0);
    const b = P.readBlock(lines.join('\n'));
    const written = [...new Set(b.filter((l) => !P.access(l.dst)).map((l) => l.dst))];
    const need = written.filter(() => d.next(2));
    const start = Object.fromEntries([...NAMES, ...Array.from({ length: 40 }, (_, k) => `m[${k - 12}]`)].map((x) => [x, d.next(9) - 2]));
    const right = P.runBlock(b, start);
    const cells = (env) => Object.fromEntries(Object.entries(env).filter(([k]) => need.includes(k) || k.startsWith('m[')));
    const o = C.optimise(b, need);
    assert.deepEqual(cells(P.runBlock(o.end, start)), cells(right), `${lines.join('\n')}\nneed ${need}\n→\n${o.end.map((l) => l.text).join('\n')}`);
    for (const algebra of [false, true]) {
      const w = D.writeBack(D.buildDag(b, algebra), need).lines.map((l) => l.text);
      const back = w.length ? P.runBlock(P.readProgram(w).lines, start) : start;
      assert.deepEqual(cells(back), cells(right), `${lines.join('\n')}\nneed ${need}\n→\n${w.join('\n')}`);
      if (w.length < lines.length) shorter++;
    }
  }
  assert.ok(shorter > 1000);
});

/** The code a figure shows in one frame, with its loop label put back. */
function codeIn(frame) {
  const s = frame.structures.find((x) => x.id === 'code');
  const loop = (s.cuts ?? []).find((c) => c.name === 'L: loop')?.before;
  return s.order.filter((id) => id && frame.blocks[id]).map((id) => {
    const text = (frame.blocks[id].fields.map((f) => f.value).join(' ')).replace(/\u00a0/g, ' ').trim();
    return id === loop ? `L: ${text}` : text;
  });
}
/** Runs a program with jumps. Null when it does not stop soon. */
function runAll(P, lines, start) {
  const p = P.readProgram(lines).lines;
  let env = { ...start };
  const said = [];
  const get = (x) => (P.isNumber(x) ? Number(x) : (env[P.access(x) ? `${P.access(x)[0]}[${get(P.access(x)[1])}]` : x] ?? 0));
  const is = { '<': (a, b) => a < b, '>': (a, b) => a > b, '<=': (a, b) => a <= b, '>=': (a, b) => a >= b, '==': (a, b) => a === b, '!=': (a, b) => a !== b };
  for (let i = 0, n = 0; i < p.length; n++) {
    if (n > 400) return null;
    const l = p[i++];
    if (l.to !== undefined) {
      if (!l.cond || is[l.op](get(l.args[0]), get(l.args[1]))) i = l.to;
    } else if (l.dst === undefined) {
      if (l.args[0]) said.push(get(l.args[0]));
      if (!l.falls) break;
    } else env = P.runBlock([l], env);
  }
  return { env, said };
}

test('code motion and strength reduction keep what the loop computes', async () => {
  const P = await load('program.ts');
  const C = await load('change.ts');
  const d = dice(23);
  let moved = 0;
  let reduced = 0;
  for (let i = 0; i < 1200; i++) {
    const names = ['a', 'b', 't', 's'];
    const body = Array.from({ length: 2 + d.next(3) }, () => line(d, names));
    const k = 1 + d.next(3);
    const lines = ['i = 0', ...body, `i = i + ${k}`, `if i < ${1 + d.next(12)} goto 2`];
    const start = Object.fromEntries(names.map((x) => [x, d.next(7) - 2]));
    const seen = (r) => names.map((x) => r.env[x]);
    const right = runAll(P, lines, start);
    const frames = C.moveOut(lines.join('\n')).frames;
    if (codeIn(frames.at(-1)).findIndex((l) => l.startsWith('L:')) > 1) moved++;
    assert.deepEqual(seen(runAll(P, codeIn(frames.at(-1)), start)), seen(right), `${lines.join('\n')}\n→\n${codeIn(frames.at(-1)).join('\n')}`);
    const c = 2 + d.next(7);
    const mult = ['i = 0', `t = ${d.next(2) ? `${c} * i` : `i * ${c}`}`, ...Array.from({ length: 1 + d.next(2) }, () => line(d, ['a', 'b', 's'])), 's = s + t', `i = i + ${k}`, `if i < ${1 + d.next(12)} goto 2`];
    const f2 = C.reduceLoop(mult.join('\n')).frames;
    const r2 = runAll(P, mult, start);
    const kept = (r) => ['a', 'b', 's', 'i'].map((x) => r.env[x]);
    assert.deepEqual(kept(runAll(P, codeIn(f2.at(-1)), start)), kept(r2), `${mult.join('\n')}\n→\n${codeIn(f2.at(-1)).join('\n')}`);
    reduced++;
  }
  assert.ok(moved > 200 && reduced === 1200, `${moved} moved`);
  assert.throws(() => C.reduceLoop('i = 0\nt = 4 * i\ni = i + 1\nx = a[t]\nif i < 9 goto 2'), /one step off/);
});

test('the peephole window never changes what a program prints', async () => {
  const P = await load('program.ts');
  const C = await load('change.ts');
  const d = dice(41);
  let changed = 0;
  for (let i = 0; i < 1200; i++) {
    const n = 4 + d.next(5);
    const at = (k) => `L${k}`;
    const lines = Array.from({ length: n }, (_, k) => {
      const to = at(1 + d.next(n));
      const s = k === n - 1 ? 'print a' : [`goto ${to}`, `if a < b goto ${to}`, 'a = b', 'b = a', 'a = a + 0', 'b = b * 1', 'a = a * 2', 'b = b + 1', 'a = a - 1'][d.next(9)];
      return `${at(k + 1)}: ${s}`;
    });
    let end;
    try {
      end = codeIn(C.peephole(lines.join('\n')).frames.at(-1));
    } catch (e) {
      assert.match(e.message, /^[A-Z“].*\.$/, e.stack);
      continue;
    }
    if (end.length < lines.length) changed++;
    const start = { a: d.next(6), b: d.next(6) };
    const right = runAll(P, lines, start);
    if (right) assert.deepEqual(runAll(P, end, start)?.said, right.said, `${lines.join('\n')}\n→\n${end.join('\n')}`);
  }
  assert.ok(changed > 300, String(changed));
});

test('the name of a change is worked out: only one rule fits, and it is the one the block shows', async () => {
  const C = await load('change.ts');
  const t = C.nameTask(['k = 8', 't = k * x', 'u = t + y'], ['k = 8', 't = 8 * x', 'u = t + y'], ['u']);
  assert.equal(t.answer.name, 'Constant propagation');
  assert.equal(t.check(t.answer).ok, true);
  assert.equal(t.check({ name: 'Constant folding' }).ok, false);
});
