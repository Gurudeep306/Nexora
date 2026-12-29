'use strict';
// Live circuits (docs/ui/chip-figures.md): the logic, the time, the inside of every gate and the drawing.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const load = (f) => import(pathToFileURL(path.join(root, 'client/src/motion/chip', f)).href);
const dir = path.join(root, 'content/gate-notes/dl/machines');
const files = () => fs.readdirSync(dir).map((f) => [f.replace('.json', ''), JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))]).filter(([, v]) => v.kind === 'chip');

let seed = 5;
const rnd = (n) => (seed = (seed * 48271) % 2147483647) % n;
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const python = (cases) => {
  const py = spawnSync('python3', ['content/gate-notes/_checks/dl/_chip_vectors.py'], { cwd: root, input: JSON.stringify(cases), encoding: 'utf8', maxBuffer: 1e9 });
  assert.equal(py.status, 0, py.stderr);
  return JSON.parse(py.stdout);
};
const formula = (deep) => {
  if (!deep || !rnd(4)) return 'ABCD'[rnd(4)] + (rnd(3) ? '' : "'");
  const of = many(2 + rnd(2), () => formula(deep - 1));
  return `(${of.join([' + ', '', '^'][rnd(3)])})${rnd(4) ? '' : "'"}`;
};
/** Random circuits that fit, in one of the three forms. */
const circuits = async (n) => {
  const N = await load('net.ts');
  const out = [];
  while (out.length < n) {
    const text = formula(3);
    try { out.push({ text, c: N.read(text, ['plain', 'nand', 'nor'][out.length % 3]) }); } catch (e) { assert.match(e.message, /at most|At most/, text); }
  }
  return out;
};

test('a formula, its NAND form and its NOR form all give the table that a second engine finds', async () => {
  const N = await load('net.ts');
  const all = await circuits(600);
  const theirs = python(all.map(({ text, c }) => ({ kind: 'table', text, ins: c.ins })));
  all.forEach(({ text, c }, i) => {
    assert.deepEqual(N.table(c).map((r) => r[0]), theirs[i], `${text}, form ${i % 3}`);
    if (i % 3) assert.ok(c.gates.every((g) => g.op === ['', 'nand', 'nor'][i % 3]), text);
  });
  for (let k = 0; k < 256; k++) for (const form of ['sop', 'pos']) {
    const ones = many(8, (r) => r).filter((r) => (k >> r) & 1);
    const c = { ...N.read(N.canonical(['A', 'B', 'C'], ones, form)), ins: ['A', 'B', 'C'] };
    assert.deepEqual(N.table(c).flatMap((r, i) => (r[0] ? [i] : [])), ones, `${form} ${ones}`);
  }
  for (const [bad, why] of [['', /Write a formula/], ['A+', /too early/], ['(A+B', /not closed/], ['A?B', /does not belong/], ['foo(A)', /no gate/], ['not(A,B)', /one input/], ['nand(A)', /at least two/], ['F = F + A', /itself/], ['A=B;A=C', /twice/], ['ABCDEG', /different letters/]]) assert.throws(() => N.read(bad), why, bad);
});

test('every gate is what is inside it, down to the transistors, and no supply ever meets the ground', async () => {
  const [N, C] = await Promise.all(['net.ts', 'cmos.ts'].map(load));
  for (const op of Object.keys(N.NAME)) for (const n of op === 'not' || op === 'buf' ? [1] : op[0] === 'x' ? [2] : many(7, (i) => i + 2)) {
    const deep = N.inside(op, n);
    for (let r = 0; r < 2 ** n; r++) {
      const v = many(n, (i) => (r >> i) & 1);
      const got = deep ? N.settle(deep, Object.fromEntries(deep.ins.map((x, i) => [x, v[i]]))).get(deep.outs[0].from) : C.nodes(C.cmos(op, n), v).get('out');
      assert.equal(got, N.gate(op, v), `${op} ${v}`);
    }
    if (deep) assert.equal(deep.ins.length, n);
  }
  assert.deepEqual(['and(A,B)', 'nand(A,B)', 'A^B', 'not(A)'].map((t) => N.transistors(N.read(t))), [6, 4, 16, 2]);
});

test('in time: every gate answers one unit later, at every depth, and all comes to rest at the right values', async () => {
  const [N, K] = await Promise.all(['net.ts', 'clock.ts'].map(load));
  const runs = (await circuits(240)).filter(({ c }) => c.gates.length && N.depth(c) <= 7).map(({ text, c }) => {
    const was = Object.fromEntries(c.ins.map((i) => [i, rnd(2)]));
    const now = { ...was };
    const flips = many(4, (i) => { const n = c.ins[rnd(c.ins.length)]; now[n] = 1 - now[n]; return [i * 2, n, now[n]]; });
    return { text, c, was, now, flips };
  });
  const until = 16;
  const theirs = python(runs.map(({ c, was, flips }) => ({ kind: 'film', gates: c.gates, was: { ...was, 0: 0, 1: 1 }, flips, until })));
  let glitches = 0;
  runs.forEach(({ text, c, was, now, flips }, i) => {
    const k = new K.Clock(c, was);
    const seen = Object.fromEntries(c.gates.map((g) => [g.id, []]));
    for (let t = 0; t < until; t++) {
      for (const [at, n, bit] of flips) if (at === t) k.set(n, bit);
      k.run(0.5);
      for (const g of c.gates) seen[g.id].push(k.value(g.id));
      k.run(0.5);
    }
    assert.deepEqual(seen, theirs[i], text);
    const inThere = (s, v) => {
      for (const g of s.circuit.gates) {
        assert.equal(k.see(s.nets.get(g.id)), v.get(g.id), `${text}: ${s.path}${g.id}`);
        const deep = s.inner.get(g.id);
        if (deep) inThere(deep, N.settle(deep.circuit, Object.fromEntries(deep.circuit.ins.map((x, j) => [x, v.get(g.in[j])]))));
      }
    };
    k.finish();
    assert.ok(k.still);
    inThere(k.top, N.settle(c, now));
    glitches += c.outs.some((o) => k.history(o.from).length > 5);
  });
  assert.ok(runs.length > 100 && glitches, 'too little happened');
});

test('the drawing: nothing overlaps, and no two signals share a piece of the way', async () => {
  const S = await load('scene.ts');
  const own = files().flatMap(([, s]) => s.circuits.map((x) => ({ text: x.made })));
  const N = await load('net.ts');
  const all = [...own.map((x) => ({ ...x, c: N.read(x.text) })), ...(await circuits(500))];
  for (const { text, c } of all) {
    const { laid, circuit } = S.plan(c);
    assert.deepEqual(N.table(circuit), N.table(c));
    laid.nodes.forEach((a, i) => {
      assert.ok(a.x >= 0 && a.y >= 0 && a.x + a.w <= laid.w + 0.01 && a.y + a.h <= laid.h + 0.01, `${text}: ${a.id} is outside`);
      for (const b of laid.nodes.slice(i + 1)) assert.ok(a.x + a.w <= b.x + 0.01 || b.x + b.w <= a.x + 0.01 || a.y + a.h <= b.y + 0.01 || b.y + b.h <= a.y + 0.01, `${text}: ${a.id} lies on ${b.id}`);
    });
    const pieces = laid.wires.flatMap((w) => w.ways.flatMap((q) => q.slice(1).map((p, i) => ({ net: w.net, a: q[i], b: p }))));
    for (const { net, a, b } of pieces) {
      assert.ok(Math.abs(a[0] - b[0]) < 1e-6 || Math.abs(a[1] - b[1]) < 1e-6, `${text}: ${net} runs askew`);
      assert.ok(b[0] >= a[0] - 1e-6, `${text}: ${net} runs back`);
      for (const n of laid.nodes) assert.ok(Math.max(a[0], b[0]) <= n.x + 0.01 || Math.min(a[0], b[0]) >= n.x + n.w - 0.01 || Math.max(a[1], b[1]) <= n.y || Math.min(a[1], b[1]) >= n.y + n.h, `${text}: ${net} runs through ${n.id}`);
    }
    for (const [i, p] of pieces.entries()) for (const q of pieces.slice(i + 1)) {
      if (p.net === q.net) continue;
      for (const [u, v] of [[0, 1], [1, 0]]) {
        if (Math.abs(p.a[v] - p.b[v]) > 1e-6 || Math.abs(q.a[v] - q.b[v]) > 1e-6 || Math.abs(p.a[v] - q.a[v]) > 0.3) continue;
        const shared = Math.min(Math.max(p.a[u], p.b[u]), Math.max(q.a[u], q.b[u])) - Math.max(Math.min(p.a[u], p.b[u]), Math.min(q.a[u], q.b[u]));
        assert.ok(shared < 0.01, `${text}: ${p.net} and ${q.net} run on each other for ${shared.toFixed(2)}`);
      }
    }
    for (const w of laid.wires) assert.ok(w.long > 0);
  }
});

test('every place inside every figure can be reached, and there is something true to say about it', async () => {
  const [P, S, W, N] = await Promise.all(['spec.ts', 'scene.ts', 'say.ts', 'net.ts'].map(load));
  for (const [name, spec] of files()) {
    assert.deepEqual(P.chipProblems(spec), [], name);
    for (const form of P.formsOf(spec)) for (const which of spec.rows ? [0] : spec.circuits.keys()) {
      const pick = { ...P.firstPick(spec), which, form };
      const plan = S.plan(P.circuitOf(spec, pick));
      const at = P.startOf(spec, pick, plan.circuit);
      const visit = (p) => {
        const here = S.spot(plan, p);
        assert.ok(here && here.box.w > 0, `${name}: ${p}`);
        const over = S.spot(plan, S.up(p)).box;
        assert.ok(here.box.x >= over.x - 1e-6 && here.box.y >= over.y - 1e-6 && here.box.x + here.box.w <= over.x + over.w + 1e-6 && here.box.y + here.box.h <= over.y + over.h + 1e-6, `${name}: ${p} sticks out`);
        const { title, text } = W.say(plan, at, p);
        assert.ok(title && !/undefined|NaN/.test(title + text), `${name} ${p}: ${title} ${text}`);
        if (p && !here.fet) assert.ok(title.includes(`${N.gate(here.node.op, W.inputsAt(plan.circuit, at, plan, p))} comes out`), title);
        for (const n of here.within?.laid.nodes ?? []) if (n.kind === 'gate') visit((p ? `${p}/` : '') + n.id);
        if (here.cmos && !here.fet) for (const f of here.cmos.fets) visit(`${p}#${f.id}`);
      };
      visit('');
    }
  }
  assert.ok(P.chipProblems({ kind: 'chip', title: 'x', circuits: [{ name: 'a', made: 'A+' }] }).length);
  assert.ok(P.chipProblems({ kind: 'chip', title: 'x', circuits: [{ name: 'a', made: 'AB', start: '1' }] }).length);
});

test('what the lessons say about the figures is so', async () => {
  const [P, N, K] = await Promise.all(['spec.ts', 'net.ts', 'clock.ts'].map(load));
  const all = new Map(files());
  const get = (file, which, form) => { const s = all.get(file); return P.circuitOf(s, { ...P.firstPick(s), which, ...(form ? { form } : {}) }); };
  const outs = (c) => N.table(c).map((r) => r.join('')).join(' ');
  const differ = (c) => N.table(c).flatMap((r, i) => (r[0] === r[1] ? [] : [i]));
  assert.equal(outs(get('dl-02-read', 1)), '1 0 1 1');
  assert.equal(outs(get('dl-02-read', 2)), '0 0 1 1');
  assert.deepEqual([0, 1, 2, 3, 4].map((i) => differ(get('dl-02-laws', i))), [[], [], [], [], [3]]);
  assert.equal(get('dl-02-laws', 0).gates.length, 2);
  assert.deepEqual(differ(get('dl-02-consensus', 0)), []);
  assert.deepEqual(["A'B + AB'", "(A+B)(A'+B')", "(A+B)(AB)'", '(A+B)nand(A,B)'].map((t) => N.read(t).gates.length), [5, 5, 4, 3]);
  assert.equal(outs(get('dl-02-parity', 2)), outs(get('dl-02-parity', 0)));
  assert.ok(N.table(get('dl-02-parity', 3)).every((r, i) => r[0] !== N.table(get('dl-02-parity', 1))[i][0]));
  const kind = (c, op) => c.gates.filter((g) => g.op === op).length;
  assert.equal(kind(get('dl-02-table', 0, 'sop'), 'and'), 5);
  assert.equal(kind(get('dl-02-table', 0, 'pos'), 'or'), 3);
  assert.deepEqual([[3, 'nand'], [3, 'nor'], [4, 'nand'], [4, 'nor'], [5, 'plain'], [5, 'nand']].map(([i, f]) => get('dl-02-one-kind', i, f).gates.length), [4, 5, 5, 4, 3, 3]);
  assert.ok(get('dl-02-one-kind', 5, 'nor').gates.length > 6);
  assert.ok(differ(get('dl-02-wrong', 0)).every((r) => r % 2 === 0));
  assert.deepEqual(differ(get('dl-02-wrong', 2)), [7]);
  // [which, A before] → how F moves while A flips once.
  const film = (which, a) => {
    const c = get('dl-02-glitch', which);
    const k = new K.Clock(c, { A: a, B: 1, C: 1 });
    k.set('A', 1 - a);
    k.finish();
    return k.history(c.outs[0].from).slice(1).map(([t, v]) => `${v}@${t}`).join(' ');
  };
  assert.deepEqual([[0, 0], [0, 1], [1, 0], [1, 1], [2, 1], [2, 0], [3, 1], [3, 0], [4, 0], [4, 1]].map((x) => film(...x)), ['1@1 0@2', '', '', '0@1 1@2', '0@2 1@3', '', '', '', '1@1 0@2', '1@1 0@2']);
});
