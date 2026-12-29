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
const python = (cases, engine = '_chip_vectors') => {
  const py = spawnSync('python3', [`content/gate-notes/_checks/dl/${engine}.py`], { cwd: root, input: JSON.stringify(cases), encoding: 'utf8', maxBuffer: 1e9 });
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
  const own = files().flatMap(([, s]) => s.circuits.filter((x) => x.made).map((x) => ({ text: x.made })));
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
  const [P, S, W, N, K] = await Promise.all(['spec.ts', 'scene.ts', 'say.ts', 'net.ts', 'clock.ts'].map(load));
  for (const [name, spec] of files()) {
    assert.deepEqual(P.chipProblems(spec), [], name);
    for (const form of P.formsOf(spec)) for (const which of spec.rows ? [0] : spec.circuits.keys()) {
      const pick = { ...P.firstPick(spec), which, form };
      const plan = S.plan(P.circuitOf(spec, pick));
      const at = P.startOf(spec, pick, plan.circuit);
      const clock = N.loops(plan.circuit) ? new K.Clock(plan.circuit, at) : undefined;
      const visit = (p) => {
        const here = S.spot(plan, p);
        assert.ok(here && here.box.w > 0, `${name}: ${p}`);
        const over = S.spot(plan, S.up(p)).box;
        assert.ok(here.box.x >= over.x - 1e-6 && here.box.y >= over.y - 1e-6 && here.box.x + here.box.w <= over.x + over.w + 1e-6 && here.box.y + here.box.h <= over.y + over.h + 1e-6, `${name}: ${p} sticks out`);
        const { title, text } = W.say(plan, at, p, clock);
        assert.ok(title && !/undefined|NaN/.test(title + text), `${name} ${p}: ${title} ${text}`);
        if (p && !here.fet && !here.node.tips) assert.ok(title.includes(`${N.gate(here.node.op, W.inputsAt(plan.circuit, at, plan, p, clock))} comes out`), title);
        for (const n of here.within?.laid.nodes ?? []) if (n.kind === 'gate') visit((p ? `${p}/` : '') + n.id);
        if (here.cmos && !here.fet) for (const f of here.cmos.fets) visit(`${p}#${f.id}`);
      };
      visit('');
    }
  }
  assert.ok(P.chipProblems({ kind: 'chip', title: 'x', circuits: [{ name: 'a', made: 'A+' }] }).length);
  assert.ok(P.chipProblems({ kind: 'chip', title: 'x', circuits: [{ name: 'a', made: 'AB', start: '1' }] }).length);
});

test('boards of blocks: the right lamps for every setting, and the right moment for every gate', async () => {
  const [N, K, B] = await Promise.all(['net.ts', 'clock.ts', 'parts.ts'].map(load));
  const boards = Object.entries(B.BOARDS).filter(([, c]) => !N.loops(c));
  const theirs = python(boards.map(([name, c]) => ({ kind: 'board', name, ins: c.ins.length })));
  boards.forEach(([name, c], i) => N.table(c).forEach((r, at) => { if (theirs[i][at] !== null) assert.equal(r.join(''), theirs[i][at], `${name}, row ${at}`); }));
  // In time: gate by gate against the second engine, and every block at rest shows what its own circuit gives.
  const runs = boards.flatMap(([name, c]) => many(4, () => {
    const [was, now] = [0, 1].map(() => Object.fromEntries(c.ins.map((n) => [n, rnd(2)])));
    return { name, c, was, now };
  }));
  const until = 20;
  const films = python(runs.map(({ c, was, now }) => ({ kind: 'film', gates: N.flat(c).gates, was: { ...was, 0: 0, 1: 1 }, flips: c.ins.map((n) => [0, n, now[n]]), until })));
  runs.forEach(({ name, c, was, now }, i) => {
    const k = new K.Clock(c, was);
    for (const n of c.ins) k.set(n, now[n]);
    const seen = Object.fromEntries(N.flat(c).gates.map((g) => [g.id, []]));
    for (let t = 0; t < until; t++) {
      k.run(0.5);
      for (const id in seen) seen[id].push(k.value(id));
      k.run(0.5);
    }
    assert.deepEqual(seen, films[i], name);
    assert.ok(k.still, name);
    const visit = (s, v) => {
      for (const [n, seen] of s.nets) if (v.has(n)) assert.equal(k.see(seen), v.get(n), `${name}: ${s.path}${n}`);
      for (const [n, seen] of s.nets) assert.ok(s.till.get(n) > seen.late, `${name}: ${s.path}${n} takes no time`);
      for (const g of s.circuit.gates) {
        const deep = s.inner.get(g.id);
        if (deep) visit(deep, N.settle(deep.circuit, Object.fromEntries(deep.circuit.ins.map((x, j) => [x, v.get(g.in[j])]))));
      }
    };
    visit(k.top, N.settle(c, now));
  });
});

/** The equations of every synchronous circuit in the figures. */
const regs = (Q) => files().flatMap(([, s]) => s.circuits.flatMap((x) => (x.regs ? [x.regs] : x.next ? [Q.designed(x.next.split(' '))] : [])));
/** The gates of a circuit as a second engine needs them, with what each one shows now. */
const filmOf = (N, k, c, flips, until) => { const { gates } = N.flat(c); return { kind: 'film', gates, was: { 0: 0, 1: 1, ...Object.fromEntries([...c.ins, ...gates.map((g) => g.id)].map((n) => [n, k.value(n)])) }, flips, until }; };

test('circuits that remember: the next state of every state, by hand, at once and in time', async () => {
  const [N, K, B, Q] = await Promise.all(['net.ts', 'clock.ts', 'parts.ts', 'seq.ts'].map(load));
  const all = [
    ...[...regs(Q), "Q3 = Q2Q1Q0 + Q3Q0' ; Q2 = Q2 ^ (Q1Q0) ; Q1 = Q3'(Q1 ^ Q0) ; Q0 = Q0'"].map((text) => ({ name: text, c: Q.sequential(text), ask: { kind: 'after', text } })),
    ...Object.entries(B.BOARDS).filter(([, c]) => c.board.state).map(([name, c]) => ({ name, c, ask: { kind: 'edge', name } })),
  ];
  assert.ok(all.length > 14);
  const ways = all.map(({ c }) => Q.arrows(c));
  const theirs = python(all.map(({ ask }, i) => ({ ...ask, asks: ways[i].map((a) => [a.from, +(a.x || 0)]) })));
  const films = [];
  all.forEach(({ name, c, ask }, i) => ways[i].forEach((a, r) => {
    const [to, out] = ask.kind === 'after' ? theirs[i][r] : [theirs[i][r], ''];
    if (to === null) return;
    assert.equal(a.to, to, `${name}: ${a.from} with ${a.x}`);
    if (a.out) assert.equal(a.out, out, `${name}: ${a.from} with ${a.x}`);
    const { bits, ins = [] } = c.board.state;
    const k = new K.Clock(c, { ...Object.fromEntries(ins.map((n, j) => [n, +a.x[j]])), CLK: 0 }, {}, null, Object.fromEntries(bits.map((b, j) => [b, +a.from[j]])));
    const now = () => bits.map((b) => k.nets('').get(b)).join('');
    assert.equal(now(), a.from, name);
    const film = filmOf(N, k, c, [[0, 'CLK', 1], [c.board.beat, 'CLK', 0]], 24);
    const seen = Object.fromEntries(film.gates.map((g) => [g.id, []]));
    k.set('CLK', 1);
    for (let t = 0; t < 24; t++) {
      if (t === c.board.beat) { assert.ok(k.still && now() === to, `${name}: ${a.from} is not at ${to} when the clock falls`); k.set('CLK', 0); }
      k.run(0.5);
      for (const id in seen) seen[id].push(k.value(id));
      k.run(0.5);
    }
    assert.ok(k.still && now() === to, `${name}: the falling edge changed ${to}`);
    films.push([`${name} from ${a.from}`, film, seen]);
  }));
  const again = python(films.map((x) => x[1]));
  films.forEach(([name, , seen], i) => assert.deepEqual(seen, again[i], name));
  assert.throws(() => Q.sequential('Q1 = A ; Q0 = B ; Q2 = C ; Q3 = A ; Q4 = B'), /One to four/);
});

test('latches and flip-flops: every setting after every other gives what the definition says', async () => {
  const [K, B] = await Promise.all(['clock.ts', 'parts.ts'].map(load));
  const walks = ['or-loop', 'majority', 'nor-latch', 'nand-latch', 'd-latch', 'camera', 'jk-level', 'jk-edge'].flatMap((name) => many(6, () => {
    const n = B.BOARDS[name].ins.length;
    const start = name === 'nand-latch' ? [1, 1] : many(n, () => 0);
    let v = start;
    // One switch at a time; a level clock with J = K = 1 never rests and is looked at below.
    const steps = many(40, () => { for (;;) { const i = rnd(n); const w = v.map((x, j) => (j === i ? 1 - x : x)); if (name !== 'jk-level' || !w.every(Boolean)) return (v = w); } });
    return { kind: 'walk', name, start, steps };
  }));
  const theirs = python(walks);
  walks.forEach(({ name, start, steps }, i) => {
    const c = B.BOARDS[name];
    const at = (v) => Object.fromEntries(c.ins.map((n, j) => [n, v[j]]));
    const k = new K.Clock(c, at(start));
    [start, ...steps].forEach((v, s) => {
      for (const n of c.ins) k.set(n, at(v)[n]);
      k.finish();
      assert.ok(k.still, name);
      assert.deepEqual(c.outs.map((o) => k.nets('').get(o.from)), theirs[i][s], `${name}, step ${s}`);
    });
  });
});

test('the state diagram: no state lies on another, and all fit in the picture', async () => {
  const [M, Q, X, B] = await Promise.all(['places.ts', 'seq.ts', 'machine.ts', 'parts.ts'].map(load));
  const maps = [...regs(Q).map((t) => Q.sequential(t)), ...Object.values(B.BOARDS).filter((c) => c.board.state)].map((c) => { const all = Q.arrows(c); return { all, states: [...new Set(all.map((a) => a.from))] }; });
  for (const p of ['101', '01101', '11']) for (const moore of [false, true]) { const d = X.detector(p, moore, true); maps.push({ all: X.ways(d), states: d.states }); }
  for (let k = 0; k < 200; k++) { const states = many(8, (i) => i.toString(2).padStart(3, '0')); maps.push({ states, all: states.map((from) => ({ from, to: states[rnd(8)], x: '', out: '' })) }); }
  for (const { all, states } of maps) for (const first of [states[0], states.at(-1)]) {
    const { at, r, w, h } = M.layout(states, all, first);
    states.forEach((s, i) => {
      const [x, y] = at[s];
      assert.ok(x >= r && y >= r && x <= w - r && y <= h - r, `${s} is outside`);
      for (const q of states.slice(i + 1)) assert.ok(Math.hypot(at[q][0] - x, at[q][1] - y) > 2 * r + 4, `${s} touches ${q} in ${all.map((a) => `${a.from}>${a.to}`)}`);
    });
  }
});

test('finding a pattern, and which states are the same: against the whole tape and against marked pairs', async () => {
  const X = await load('machine.ts');
  const asks = many(300, (i) => ({ kind: 'detect', pattern: many(2 + rnd(4), () => rnd(2)).join(''), moore: !!(i & 1), overlap: !!(i & 2), tape: many(40, () => rnd(2)).join('') }));
  python(asks).forEach(([hits, held], i) => {
    const { pattern, moore, overlap, tape } = asks[i];
    const d = X.detector(pattern, moore, overlap);
    const got = X.run(d, tape);
    assert.deepEqual([got.hits, got.states.slice(1).map((s) => (s === X.NONE ? '' : s))], [hits, held], JSON.stringify(asks[i]));
    assert.equal(d.states.length, pattern.length + (moore ? 1 : 0));
    assert.ok(X.ways(d).every((a) => d.states.includes(a.to)));
    for (const s of d.states) for (const x of '01') { const { tried, to } = X.step(d, s, x); assert.equal(tried.at(-1) || X.NONE, to); }
  });
  const own = fs.readdirSync(dir).map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))).filter((s) => ['twins', 'detector'].includes(s.kind));
  assert.equal(own.length, 2);
  for (const s of own) assert.deepEqual((s.kind === 'twins' ? X.mergeProblems : X.detectorProblems)(s), []);
  const tables = [...own.find((s) => s.kind === 'twins').machines.map((m) => X.tableOf(m.rows)), ...many(200, (i) => { const n = 2 + rnd(7); return { moore: !!(i % 2), names: [...'ABCDEFGH'].slice(0, n), to: many(n, () => [rnd(n), rnd(n)]), out: many(n, () => (i % 2 ? '01'[rnd(2)] : ['00', '01'][rnd(2)])) }; })];
  python(tables.map(({ to, out }) => ({ kind: 'same', to, out }))).forEach((far, i) => {
    const t = tables[i];
    const last = X.rounds(t).at(-1);
    t.names.forEach((_, a) => t.names.forEach((_, b) => {
      const word = X.apart(t, a, b);
      assert.equal(word === null ? null : word.length, far[a][b]);
      assert.equal(last[a] === last[b], word === null);
      if (word !== null) { const [p, q] = [a, b].map((s) => X.answers(t, s, word)); assert.ok(p !== q && p.slice(0, -1) === q.slice(0, -1)); }
    }));
    const small = X.merged(t);
    assert.equal(small.names.length, new Set(last).size);
    assert.equal(X.rounds(small).at(-1).length, new Set(X.rounds(small).at(-1)).size, 'the merged machine can be merged again');
  });
});

test('the drawing of a board: every wire goes from its maker to all that need it, through nothing and along nothing', async () => {
  const [S, B] = await Promise.all(['scene.ts', 'parts.ts'].map(load));
  const all = Object.entries(B.BOARDS).map(([name, c]) => [name, S.plan(c)]);
  const Q = await load('seq.ts');
  for (const text of [...regs(Q), ...many(60, () => Q.designed(many(8, () => many(3, () => '01X'[rnd(3)]).join(''))))]) all.push([text, S.plan(Q.sequential(text))]);
  for (const [name, p] of Object.entries(B.PARTS)) for (const flip of [false, true]) all.push([`${name} ${flip}`, S.innerPlan({ op: name, from: p.circuit.ins, flip })]);
  for (const [name, { laid, circuit }] of all) {
    const solid = laid.nodes.filter((n) => n.w);
    solid.forEach((a, i) => {
      assert.ok(a.x > 0 && a.y > 0 && a.x + a.w < laid.w && a.y + a.h < laid.h, `${name}: ${a.id} is outside`);
      for (const b of solid.slice(i + 1)) assert.ok(a.x + a.w < b.x || b.x + b.w < a.x || a.y + a.h < b.y || b.y + b.h < a.y, `${name}: ${a.id} touches ${b.id}`);
    });
    const tips = new Map(laid.nodes.filter((n) => n.kind !== 'out').flatMap((n) => (n.tips ? n.tips.map((t) => [t.net, t.at]) : [[n.id, n.tip]])));
    const ends = laid.nodes.flatMap((n) => n.pins.map((at, i) => ({ net: n.from[i], at }))).filter((e) => e.net !== '0' && e.net !== '1');
    const flat = new Map(), tall = new Map(), corner = new Map();
    const mine = (map, key, net, what) => { assert.ok((map.get(key) ?? net) === net, `${name}: ${net} and ${map.get(key)} ${what} at ${key}`); map.set(key, net); };
    for (const w of laid.wires) {
      const need = ends.filter((e) => e.net === w.net).map((e) => String(e.at)).sort();
      assert.deepEqual(w.ways.map((q) => String(q.at(-1))).sort(), need, `${name}: ${w.net}`);
      for (const q of w.ways) {
        assert.equal(String(q[0]), String(tips.get(w.net)), `${name}: ${w.net}`);
        q.forEach((p) => mine(corner, String(p), w.net, 'touch'));
        q.slice(1).forEach((b, i) => {
          const a = q[i];
          assert.ok((a[0] === b[0]) !== (a[1] === b[1]), `${name}: ${w.net} runs askew`);
          const n = Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
          const [dx, dy] = [Math.sign(b[0] - a[0]), Math.sign(b[1] - a[1])];
          for (let t = 0; t < n; t++) mine(dx ? flat : tall, String([Math.min(a[0] + dx * t, a[0] + dx * (t + 1)), Math.min(a[1] + dy * t, a[1] + dy * (t + 1))]), w.net, 'share a way');
          for (const s of solid) assert.ok(Math.max(a[0], b[0]) <= s.x || Math.min(a[0], b[0]) >= s.x + s.w || Math.max(a[1], b[1]) <= s.y || Math.min(a[1], b[1]) >= s.y + s.h, `${name}: ${w.net} runs through ${s.id}`);
        });
      }
    }
    assert.equal(new Set(laid.wires.map((w) => w.net)).size, new Set(ends.map((e) => e.net)).size, name);
    // A corner of one net on the way of another would look like a joint.
    for (const map of [flat, tall]) for (const [key, net] of map) if (corner.has(key)) assert.equal(corner.get(key), net, `${name}: ${net} passes a corner of ${corner.get(key)} at ${key}`);
    assert.ok(circuit.gates.length);
  }
});

test('a broken line: the inputs that show it, and a circuit in time that comes to rest with the same mistake', async () => {
  const [N, F, K, S] = await Promise.all(['net.ts', 'fault.ts', 'clock.ts', 'scene.ts'].map(load));
  const own = files().filter(([, s]) => s.faults).flatMap(([, s]) => s.circuits.map((x) => N.read(x.made)));
  const all = [...own, ...(await circuits(60)).map((x) => x.c)].map((c) => S.plan(c).circuit).filter((c) => c.gates.length);
  const cases = all.flatMap((c) => F.faults(c).map((f) => ({ c, f })));
  const theirs = python(cases.map(({ c, f }) => ({ kind: 'stuck', gates: c.gates, ins: c.ins, outs: c.outs.map((o) => o.from), line: f.line.id, bit: f.v })));
  cases.forEach(({ c, f }, i) => {
    assert.deepEqual(F.tests(c).get(F.faultId(f)), theirs[i], F.faultId(f));
    const [was, now] = [0, 1].map(() => Object.fromEntries(c.ins.map((n) => [n, rnd(2)])));
    const k = new K.Clock(c, was, {}, f);
    for (const n of c.ins) k.set(n, now[n]);
    k.finish();
    const v = F.broken(c, now, f);
    for (const n of [...c.ins, ...c.gates.map((g) => g.id)]) assert.equal(k.value(n), v.get(n), `${F.faultId(f)}: ${n}`);
    for (const n of c.ins) assert.equal(k.key(n), now[n]);
    const said = F.sayFault(c, now, f);
    assert.ok(!/undefined|NaN|  /.test(said.title + said.text), said.text);
    assert.equal(said.title.includes('The lamp shows it'), theirs[i].includes(c.ins.reduce((r, n) => r * 2 + now[n], 0)), said.text);
  });
  for (const c of all) assert.equal(new Set(F.lines(c).map((l) => l.name)).size, F.lines(c).length, 'two lines with one name');
});

test('ROM, PLA and PAL: every program gives the table that was asked for, and only what is free can be set', async () => {
  const A = await load('array.ts');
  const all = fs.readdirSync(dir).map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))).filter((s) => s.kind === 'planes');
  assert.equal(all.length, 2);
  for (const s of all) {
    assert.deepEqual(A.arrayProblems(s), []);
    for (const t of s.types) {
      const p = A.programOf(s, t);
      const texts = p.and.map((r) => A.termOf(s, r));
      const theirs = python(texts.map((text) => ({ kind: 'table', text, ins: [...s.ins] })));
      for (let at = 0; at < 2 ** s.ins.length; at++) {
        const { rows, outs } = A.run(s, p, at);
        assert.deepEqual(rows, theirs.map((x) => x[at]), `${t} ${at}`);
        assert.deepEqual(outs, s.want.map((w) => +w.includes(at)), `${t} ${at}`);
        const said = [A.sayArray(s, t, p, at), ...['and', 'or'].flatMap((plane) => p[plane].flatMap((r, row) => r.map((_, col) => A.sayCross(s, t, p, at, { plane, row, col }))))];
        for (const { title, text } of said) assert.ok(title && !/undefined|NaN/.test(title + text), title + text);
      }
      const none = A.blank(s, t);
      assert.equal(none.and.flat().some(Boolean), t === 'rom');
      assert.equal(none.or.flat().some(Boolean), t === 'pal');
    }
  }
  const [square, three] = [all.find((s) => s.number), all.find((s) => !s.number)];
  assert.deepEqual(three.types.map((t) => [A.crossings(three, t), A.programOf(three, t).and.length]), [[16, 8], [24, 3], [24, 4]]);
  assert.equal(A.crossings(square, 'rom'), 32);
  for (let x = 0; x < 8; x++) assert.match(A.sayArray(square, 'rom', A.programOf(square, 'rom'), x).text, new RegExp(`which is ${x * x}\\.$`));
  assert.match(A.sayArray(square, 'rom', A.programOf(square, 'rom'), 5).title, /0110/);
  assert.match(A.arrayProblems({ ...three, want: [[0], [1]] }).join(), /wrong in rows/);
});

test('groups on a map: the circuit gives what is on the map, and a second engine finds the same smallest answers and the same gaps', async () => {
  const [M, N, K, T] = await Promise.all(['kmap.ts', 'net.ts', 'clock.ts', 'tabular.ts'].map(load));
  const maps = many(120, (i) => many([4, 8, 16, 16, 32][i % 5], () => '0101X'[rnd(i % 2 ? 5 : 4)]).join('')).filter((c) => c.includes('0') && c.includes('1'));
  const cases = maps.flatMap((cells) => ['1', '0'].map((want) => ({ kind: 'groups', cells, want, cover: M.best(cells, want).covers[0] })));
  const theirs = python(cases);
  cases.forEach(({ cells, want, cover }, i) => {
    const [mine, at] = [theirs[i], `${cells}, groups of ${want}`];
    const { primes, essential } = M.kinds(cells, want);
    assert.deepEqual([[...primes].sort(), [...essential].sort()], [mine.primes, mine.forced], at);
    const { covers } = M.best(cells, want);
    assert.deepEqual([covers.length, covers[0].reduce((s, l) => s + M.literals(l), 0)], [Math.min(64, mine.count), mine.price], at);
    assert.deepEqual(M.gaps(cells, want, cover), mine.gaps, at);
    if (want === '1' && cells.length <= 16) assert.deepEqual(T.columns(cells).map((c) => c.map((x) => x.row)), mine.rounds, at);
    if (cover.length > 8) return;
    assert.match(M.advice(cells, want === '1' ? 'sop' : 'pos', cover).title, /cannot get smaller/, at);
    for (const way of want === '1' ? ['sop', 'nand'] : ['pos', 'nor']) for (const loops of [cover, cover.slice(1), []]) {
      const c = M.built(cells, way, loops);
      const held = new Set(loops.flatMap(M.cubeCells));
      N.table(c).forEach(([f], m) => assert.equal(f, held.has(m) === (want === '1') ? 1 : 0, `${at}, ${way}, row ${m}`));
      if (way.startsWith('n')) assert.ok(c.gates.every((g) => g.op === way), at);
      for (const id of Object.keys(c.marks)) assert.ok(c.gates.some((g) => g.id === id), at);
    }
  });
  // Where every two neighbours share a group, no single switch makes the lamp flicker, whatever the gates need.
  let dips = 0;
  for (const { cells, want, cover } of cases.filter((c) => c.want === '1' && c.cells.length <= 16 && c.cover.length <= 6)) {
    const closed = [...cover, ...M.gaps(cells, want, cover).map(([a, b]) => { const n = Math.log2(cells.length); return M.join(...[a, b].map((m) => m.toString(2).padStart(n, '0'))); })];
    if (closed.length > 8) continue;
    for (const loops of [cover, closed]) {
      const c = M.built(cells, 'sop', loops);
      const f = N.table(c).map((r) => r[0]);
      const gaps = new Set(M.gaps(cells.replaceAll('X', '0'), want, loops).map(String));
      for (let m = 0; m < f.length; m++) for (let b = 1; b < f.length; b *= 2) {
        // A cell that was left open may be on as well, so only the real 1s are asked.
        if (cells[m] !== '1' || cells[m ^ b] !== '1') continue;
        const k = new K.Clock(c, N.row(c.ins, m), { and: 1 + rnd(3) / 2, not: 1 + rnd(4) / 2, or: 1 });
        const to = N.row(c.ins, m ^ b);
        for (const n of c.ins) k.set(n, to[n]);
        k.finish();
        const changes = c.gates.length ? k.history(k.top.nets.get(c.outs[0].from).net).length - 1 : 0;
        if (changes) { dips++; assert.ok(gaps.has(String([m, m ^ b].sort((x, y) => x - y))), `${cells} ${loops} ${m} to ${m ^ b}`); }
      }
    }
  }
  assert.ok(dips > 5);
  // Tapping only ever makes groups that may stand.
  for (let i = 0; i < 200; i++) {
    const cells = maps[i % maps.length];
    let s = { loops: [], active: -1 };
    for (let k = 0; k < 14; k++) { s = M.tapped(cells, '1', s.loops, s.active, rnd(cells.length)); for (const l of s.loops) assert.deepEqual(M.against(cells, '1', l), []); assert.equal(new Set(s.loops).size, s.loops.length); }
  }
  // Following the chart's advice, one always gets to the end, and without a ring for the lowest price.
  for (const cells of maps.filter((c) => c.length <= 16)) {
    const taken = [];
    for (let k = 0; k < 20; k++) {
      const { title } = T.chartSays(cells, taken);
      const name = / is forced\.$/.test(title) && title.replace(' is forced.', '');
      if (!name) break;
      taken.push(T.chartRows(cells).find((r) => T.term(r) === name));
    }
    assert.ok(taken.every((r) => M.kinds(cells, '1').primes.includes(r)), cells);
  }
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
  // Chapter 4. [board, numbers and switches before, after] → when the last lamp moved.
  const W = await load('say.ts');
  const B = await load('parts.ts');
  const word = (c, w) => Object.fromEntries(c.ins.map((n, i) => [n, +w[i]]));
  const w = (a, b, ...x) => [a, b].map((v) => (v & 15).toString(2).padStart(4, '0')).join('') + x.join('');
  const last = (board, from, to) => {
    const c = B.BOARDS[board];
    const k = new K.Clock(c, word(c, from));
    for (const n of c.ins) k.set(n, word(c, to)[n]);
    k.finish();
    return Math.max(...c.outs.map((o) => k.history(k.top.nets.get(o.from).net)).map((h) => (h.length > 1 ? +h.at(-1)[0].toFixed(6) : 0)));
  };
  assert.deepEqual(['ripple4', 'cla4'].flatMap((b) => [last(b, w(0, 0, 0), w(15, 0, 1)), last(b, w(0, 0, 0), w(9, 4, 0))]), [9, 2, 4, 2]);
  assert.equal(last('ripple4', w(0, 0, 0), w(5, 2, 0)), 2);
  assert.deepEqual(['ripple4', 'cla4', 'array4'].map((b) => [N.count(B.BOARDS[b]), N.depth(B.BOARDS[b])]), [[20, 9], [26, 4], [76, 18]]);
  assert.deepEqual(['and', 'or'].map((op) => B.PARTS.cla.circuit.gates.filter((g) => g.op === op).length), [10, 4]);
  assert.equal(Math.max(...B.PARTS.cla.circuit.gates.map((g) => g.in.length)), 5);
  const read = (b, bits) => W.reader(B.BOARDS[b], word(B.BOARDS[b], bits));
  assert.ok([0, 1, 2, 3, 4, 5, 6, 7].every((r) => { const v = read('full-adder', r.toString(2).padStart(3, '0')); return !(v('g') && v('t')); }));
  assert.deepEqual([[0, 0], [0, 1], [1, 0], [1, 1]].map((x) => read('control4', w(9, 4, ...x))('S')), [13, 14, 4, 5]);
  assert.deepEqual([[5, 6, 0], [5, 6, 1]].map((x) => { const v = read('addsub4', w(...x)); return [v('S'), v('V')]; }), [[11, 1], [15, 0]]);
  assert.deepEqual([[4, 3, 0], [7, 5, 0], [8, 8, 0]].map((x) => { const v = read('bcd', w(...x)); return ['C4', 'x', 'y', 'Cout', 'S'].map(v); }), [[0, 0, 0, 0, 7], [0, 1, 0, 1, 2], [1, 0, 0, 1, 6]]);
  assert.deepEqual([[15, 1], [6, 10], [15, 15]].map((x) => read('array4', w(...x))('P')), [15, 60, 225]);
  // Chapter 5.
  const F = await load('fault.ts');
  const ones = (c) => N.table(c).flatMap((r, i) => (r[0] ? [i] : []));
  assert.deepEqual(ones(get('dl-05-words', 0)), [3, 5, 6, 7]);
  for (const i of [1, 2]) assert.deepEqual(ones(get('dl-05-words', i)), [5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]);
  assert.deepEqual([1, 2].map((i) => { const c = get('dl-05-words', i); return [c.gates.length, N.transistors(c), N.depth(c)]; }), [[3, 20, 2], [3, 18, 3]]);
  const seg = (n) => { const v = read('seven', n.toString(2).padStart(4, '0')); return [...'abcdefg'].filter((x) => v(x)).join(''); };
  assert.deepEqual([2, 3, 8].map(seg), ['abdeg', 'abcdg', 'abcdefg']);
  assert.ok(seg(12));
  assert.match(B.BOARDS['mux-table'].board.tell(read('mux-table', '001010')).title, /AB'/);
  assert.deepEqual(['encoder4', 'priority4'].map((b) => read(b, '0110')('X')), [3, 2]);
  assert.deepEqual(['0000', '0001'].map((x) => [read('encoder4', x)('X'), read('priority4', x)('X'), read('priority4', x)('V')]), [[0, 0, 0], [0, 0, 1]]);
  assert.match(B.BOARDS.compare4.board.tell(read('compare4', w(9, 6))).text, /^Place 3/);
  assert.match(B.BOARDS.compare4.board.tell(read('compare4', w(6, 7))).text, /^Place 0/);
  const found = (file, which) => F.tests(get(file, which));
  const caught = (t, rows) => [...t.values()].filter((r) => r.some((x) => rows.includes(x))).length;
  const [nand, it, spare, and, exor] = [['dl-05-faults', 0], ['dl-05-never', 0], ['dl-05-never', 1], ['dl-05-test-set', 0], ['dl-05-test-set', 2]].map((x) => found(...x));
  const id = (file, which, name, v) => `${F.lines(get(file, which)).find((l) => l.name === name).id}=${v}`;
  assert.deepEqual(nand.get(id('dl-05-faults', 0, 'P', 1)), [7]);
  assert.deepEqual(it.get(id('dl-05-never', 0, 'T', 0)), []);
  assert.deepEqual(['R', 'B2', 'C2'].map((l) => spare.get(id('dl-05-never', 1, l, 0)).length), [0, 0, 0]);
  assert.deepEqual([nand.size, it.size, spare.size, and.size, exor.size], [10, 24, 28, 6, 10]);
  assert.deepEqual([caught(and, [1, 2, 3]), caught(and, [0]), caught(nand, [0, 3, 5, 7]), caught(exor, [0, 7]), caught(exor, [0, 7, 2])], [6, 1, 10, 9, 10]);
  assert.ok(many(8, (a) => a).every((a) => many(8, (b) => b).every((b) => many(8, (c) => c).every((c) => caught(nand, [a, b, c]) < 10))));
  // Chapter 6. The states a counter shows after one edge, from the old one on.
  const Q = await load('seq.ts');
  const shows = (c, from) => {
    const { bits } = c.board.state;
    const k = new K.Clock(c, Object.fromEntries(c.ins.map((n) => [n, 0])), {}, null, Object.fromEntries(bits.map((b, i) => [b, +from[i]])));
    k.set('CLK', 1);
    k.finish();
    const nets = bits.map((b) => k.top.nets.get(b).net);
    const times = [...new Set(nets.flatMap((n) => k.history(n).slice(1).map(([t]) => t)))].sort((a, b) => a - b);
    return { way: [parseInt(from, 2), ...times.map((t) => parseInt(nets.map((n) => k.value(n, t)).join(''), 2))].join(' '), time: +(times.at(-1) - times[0]).toFixed(6) };
  };
  assert.deepEqual([['dl-06-ripple', 0, '011'], ['dl-06-ripple', 1, '000'], ['dl-06-mod6', 0, '101'], ['dl-06-together', 0, '111'], ['dl-06-together', 1, '111'], ['dl-06-together', 0, '011']].map(([f, i, s]) => shows(get(f, i), s).way), ['3 2 0 4', '0 1 3 7', '5 4 6 0', '7 0', '7 6 4 0', '3 7 4']);
  assert.equal(shows(get('dl-06-together', 0), '011').time, 1);
  // Every loop of a state diagram without inputs, as numbers, from its smallest state on.
  const loops = (c) => {
    const to = new Map(Q.arrows(c).map((a) => [parseInt(a.from, 2), parseInt(a.to, 2)]));
    const found = new Set();
    for (let s of to.keys()) { for (let i = 0; i < 16; i++) s = to.get(s); const ring = [s]; while (to.get(ring.at(-1)) !== s) ring.push(to.get(ring.at(-1))); const i = ring.indexOf(Math.min(...ring)); found.add([...ring.slice(i), ...ring.slice(0, i)].join(' ')); }
    return [...found].sort();
  };
  const goes = (c) => Object.fromEntries(Q.arrows(c).map((a) => [a.from + a.x, a.to]));
  assert.deepEqual(loops(get('dl-06-analyse', 0)), ['0 2 3 4']);
  assert.deepEqual([goes(get('dl-06-analyse', 0))['110'], goes(get('dl-06-analyse', 0))['001']], ['001', '100']);
  assert.deepEqual([goes(get('dl-06-design', 0))['111'], goes(get('dl-06-design', 0))['110']], ['100', '111']);
  assert.deepEqual([2, 3].map((i) => loops(get('dl-06-design', i))), [['0 3 5 6', '1 7 4 2'], ['0 3 5 6']]);
  for (const s of ['001', '010', '100', '111']) assert.equal(goes(get('dl-06-design', 3))[s], '000');
  assert.deepEqual([0, 1, 2].map((i) => loops(get('dl-06-feedback', i)).map((l) => l.split(' ').length).sort((a, b) => a - b)), [[1, 1, 2, 4, 4, 4], [8, 8], [1, 15]]);
  assert.ok(!loops(get('dl-06-feedback', 1)).find((l) => l.startsWith('0 ')).split(' ').includes('10'));
  assert.ok(Q.arrows(get('dl-06-fsm', 0)).filter((a) => a.from === '11').every((a) => a.to !== '11'));
  assert.ok(Q.arrows(get('dl-06-fsm', 1)).every((a) => +a.out === (+a.x ^ +a.from[0])));
  // The loops of lesson 1, and one pulse for J = K = 1.
  const play = (board, start, ...sets) => { const k = new K.Clock(B.BOARDS[board], start); for (const s of sets) { for (const n in s) k.set(n, s[n]); k.run(30); } return k; };
  const turns = (k, net, from) => k.history(k.top.nets.get(net).net).map(([t]) => t).filter((t) => t > from);
  const ring = turns(play('ring', { E: 0 }, { E: 1 }), 'q', 6);
  assert.ok(ring.slice(1).every((t, i) => Math.abs(t - ring[i] - 3) < 1e-6));
  assert.ok(!play('nor-latch', { S: 0, R: 0 }, { S: 1, R: 1 }, { S: 0, R: 0 }).still);
  assert.deepEqual([play('nor-latch', { S: 0, R: 0 }, { S: 1, R: 1 }), play('nand-latch', { "S'": 1, "R'": 1 }, { "S'": 0, "R'": 0 })].map((k) => [k.nets('').get('q'), k.nets('').get('qn')]), [[0, 0], [1, 1]]);
  assert.ok(turns(play('jk-level', { J: 1, K: 1, CLK: 0 }, { CLK: 1 }), 'q', 0).length > 5);
  assert.equal(turns(play('jk-edge', { J: 1, K: 1, CLK: 0 }, { CLK: 1 }), 'Q', 0).length, 1);
  // The window around the edge: with setup and hold kept, both values arrive; just outside, one of them does not.
  const E = await load('edge.ts');
  for (const v of [0, 1]) {
    for (let a = E.NEEDS.before; a <= 7; a += 0.5) for (let b = E.NEEDS.after; b <= 7; b += 0.5) assert.equal(E.shoot(v, a, b).got, v, `${v}, ${a} before, ${b} after`);
    for (let a = -4; a <= -E.NEEDS.after; a += 0.5) assert.equal(E.shoot(v, a, 7).got, 1 - v);
  }
  assert.notEqual(E.shoot(0, E.NEEDS.before - 0.5, 5).got, 0);
  assert.notEqual(E.shoot(0, 5, E.NEEDS.after - 0.5).got, 0);
  assert.equal(E.shoot(1, 5, 0).got, 1);
  assert.equal(E.shoot(1, 0, 5).got, null);
  // Lessons 7 and 8.
  const X = await load('machine.ts');
  const hits = (p, moore, overlap, tape) => X.run(X.detector(p, moore, overlap), tape).hits;
  assert.deepEqual([hits('101', false, true, '10101'), hits('101', false, false, '10101'), hits('0110', false, true, '0110110')], [[2, 4], [2], [3, 6]]);
  const twins = JSON.parse(fs.readFileSync(path.join(dir, 'dl-06-merge.json'), 'utf8')).machines.map((m) => X.rounds(X.tableOf(m.rows)).map((p) => new Set(p).size));
  assert.deepEqual(twins, [[2, 3], [4, 5], [2, 3, 4], [2, 3, 4, 5]]);
  // Chapter 3.
  const [M, T] = await Promise.all(['kmap.ts', 'tabular.ts'].map(load));
  const S = await load('spec.ts');
  const file = (f) => JSON.parse(fs.readFileSync(path.join(dir, `dl-03-${f}.json`), 'utf8'));
  const cost = (f, which, form) => { const x = file(f); const c = S.circuitOf(x, { ...S.firstPick(x), which, ...(form ? { form } : {}) }); return [N.count(c), N.transistors(c)]; };
  const cellsOf = (f, i) => (file(f).circuits ?? file(f).lists)[i].cells;
  assert.deepEqual([cost('groups', 0)[0], cost('groups', 2)[0], cost('primes', 2)[0]], [2, 8, 7]);
  let tap = { loops: [], active: -1 };
  for (const m of [0, 2, 4, 6]) tap = M.tapped(cellsOf('groups', 1), '1', tap.loops, tap.active, m);
  assert.deepEqual(tap.loops, ['0--0']);
  assert.match(M.advice(cellsOf('groups', 2), 'sop', file('groups').circuits[2].loops).text, /^Every 1 of BD /);
  assert.deepEqual([['zeros', 0, 'sop'], ['zeros', 0, 'pos'], ['zeros', 1, 'sop'], ['zeros', 1, 'pos'], ['checker', 1]].map((x) => cost(...x)[0]), [2, 3, 5, 3, 13]);
  assert.deepEqual(['sop', 'nand'].map((w) => cost('levels', 0, w)), [[3, 18], [3, 12]]);
  assert.deepEqual([cost('levels', 2, 'pos'), cost('levels', 2, 'nor'), cost('levels', 1, 'nand')], [[3, 18], [3, 12], [2, 8]]);
  const checker = cellsOf('checker', 1);
  for (const [m, v] of [...checker].entries()) if (v === '0') assert.equal(many(4, (b) => checker[m ^ (1 << b)]).join(''), '1111');
  const kinds = (f, i) => M.kinds(cellsOf(f, i), '1');
  assert.deepEqual([kinds('primes', 1).essential.length, M.missed(cellsOf('primes', 1), '1', kinds('primes', 1).essential)], [3, [6, 7]]);
  assert.deepEqual(kinds('primes', 2).redundant, ['-1-1']);
  assert.deepEqual([kinds('ring', 0).essential, kinds('ring', 1).essential, M.best(cellsOf('ring', 0), '1').covers.length], [[], [], 2]);
  for (let m = 1; m < 7; m++) assert.ok(M.kinds('01111110'.slice(0, m) + '0' + '01111110'.slice(m + 1), '1').essential.length);
  assert.deepEqual([cost('open', 0)[0], N.count(M.built('1000010000000000', 'sop', ['0000', '0101']))], [3, 7]);
  assert.deepEqual([kinds('open', 2).essential.length, M.best(cellsOf('open', 2), '1').covers[0].flatMap(M.cubeCells).filter((m) => m === 12 || m === 14)], [3, []]);
  assert.deepEqual(T.columns(cellsOf('merge', 0)).map((c) => c.length), [6, 6, 1]);
  assert.match(T.merge('010-', '-010').why, /different places/);
  assert.match(T.chartSays(cellsOf('chart', 0), ['-00-', '--10']).title, /can go/);
  assert.deepEqual(M.missed(cellsOf('chart', 0), '1', ['-00-', '--10']), [5, 7]);
  assert.match(T.chartSays(cellsOf('chart', 2), []).title, /^No row is forced/);
  assert.match(M.tapped(cellsOf('five', 2), '1', ['00010'], 0, 16).note, /m0 and m18/);
  assert.deepEqual(M.best(cellsOf('five', 0), '1').covers[0].map((l) => l[0]).sort(), ['-', '-', '0']);
  const two = file('flicker').circuits;
  assert.deepEqual(two.map((c) => M.gaps(c.cells, '1', c.loops)), [[[3, 7]], [[1, 9], [5, 7]]]);
  const dip = (from) => { const k = new K.Clock(M.built(two[0].cells, 'sop', two[0].loops), { A: from, B: 1, C: 1 }); k.set('A', 1 - from); k.finish(); return k.history(k.top.nets.get(k.top.circuit.outs[0].from).net).slice(1).map(([t]) => t); };
  assert.deepEqual([dip(0).length, dip(1).length, +(dip(1)[1] - dip(1)[0]).toFixed(6)], [0, 2, 1]);
  assert.deepEqual([cost('shared', 0), cost('shared', 1)], [[8, 40], [7, 36]]);
  assert.deepEqual([0, 1].map((i) => N.table(get('dl-03-shared', i)))[0], N.table(get('dl-03-shared', 1)));
});

const frac = (x) => { let d = 1; while (!Number.isInteger(x)) { x *= 2; d *= 2; } return `${x}/${d}`; };
test('numbers in bits: groups, signs, floats, sums, codes and Booth, against a second engine', async () => {
  const Z = await load('numbers.ts');
  const ask = [], got = [];
  const put = (mine, ...c) => { ask.push(c); got.push(mine); };
  for (const k of [3, 4]) for (let i = 0; i < 300; i++) { const n = 1 + rnd(14), after = rnd(n), b = Z.bitsOf(rnd(2 ** n), n); put(Z.written(Z.groups(b, after, k)), 'group', b, after, k); }
  for (const n of [3, 4, 5]) for (let v = 0; v < 2 ** n; v++) for (const how of Object.keys(Z.READINGS)) put(Z.reading(Z.bitsOf(v, n), how) + 0, 'signed', Z.bitsOf(v, n), how);
  for (let a = 16; a < 32; a++) for (let b = 16; b < 32; b++) for (let i = 0; i < 6; i++) {
    const [E, F, minus] = [rnd(7), rnd(7), i % 2 === 1];
    const s = Z.addition({ m: a, E }, { m: b, E: F }, minus);
    put([frac(s.exact), frac(s.value)], 'add', a, E, b, F, minus);
  }
  for (let v = 0; v < 128; v++) put([16, Z.syndrome(Z.bitsOf(v, 7))], 'hamming', Z.bitsOf(v, 7));
  for (const how of ['binary', 'gray']) for (let t = 0; t < 160; t++) { const s = Z.seen(t / 10, how); put([s.bits, s.sector], 'disc', t / 10, Z.AHEAD, how); }
  assert.deepEqual(got, python(ask, '_numbers'));
  // The 32 bits: the same number, and the next pattern is the next number.
  const words = many(400, () => Z.bitsOf(rnd(2 ** 16), 16) + Z.bitsOf(rnd(2 ** 16), 16));
  const told = python(words.map((w) => ['word', w]), '_numbers');
  words.forEach((w, i) => {
    const mine = Z.ofBits(w);
    if (told[i] === 'nan') { assert.ok(Number.isNaN(mine.value), w); return; }
    assert.ok(Object.is(mine.value, Number(told[i].replace('inf', 'Infinity'))), w);
    assert.equal(Z.toBits(mine.value), w);
    if (mine.what !== 'infinite') assert.equal(Math.abs(Z.ofBits(w[0] + Z.bitsOf(Z.valueOf(w.slice(1)) + 1, 31)).value), Math.abs(mine.value) + mine.gap, w);
  });
  for (let v = 0; v < 16; v++) { const w = Z.hamming(Z.bitsOf(v, 4)); assert.equal(Z.syndrome(w), 0); assert.equal(w[2] + w.slice(4), Z.bitsOf(v, 4)); }
  for (let m = 0; m < 32; m++) for (let q = 0; q < 32; q++) {
    const [M, Q] = [Z.bitsOf(m, 5), Z.bitsOf(q, 5)];
    assert.equal(Z.product(Z.booth(M, Q).at(-1)) + 0, Z.reading(M, 'twos') * Z.reading(Q, 'twos') + 0);
    assert.equal(Z.recoded(Q).reduce((s, d, i) => s + d * 2 ** (4 - i), 0), Z.reading(Q, 'twos'));
  }
  for (let x = 0; x < 1000; x++) for (const y of [x, 999 - x, 7, 199]) for (const code of ['bcd', 'xs3']) {
    const c = Z.columnsOf(x, y, 3, code);
    assert.equal(c.reduce((s, k, i) => s + k.digit * 10 ** i, c[2].out * 1000), x + y);
    for (const k of c) assert.equal(k.code, k.digit + (code === 'bcd' ? 0 : 3));
  }
  for (const base of [2, 3, 8, 10, 16]) { let ds = Z.digits(0, base, 3); for (let v = 1; v <= base ** 3; v++) { ds = Z.count(ds, base, 1).ds; assert.equal(Z.worthOf(ds, base), v % base ** 3); assert.equal(Z.worthOf(Z.count(ds, base, -1).ds, base), v - 1); } }
});

test('what the lessons of chapter 1 say about their figures', async () => {
  const Z = await load('numbers.ts');
  const { figureProblems } = await import(pathToFileURL(path.join(root, 'client/src/motion/figures.ts')).href);
  for (const f of fs.readdirSync(dir).filter((x) => x.startsWith('dl-01-'))) assert.deepEqual(figureProblems(JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))), [], f);
  const at = (f) => JSON.parse(fs.readFileSync(path.join(dir, `dl-01-${f}.json`), 'utf8')).start;
  const w = at('wheels');
  assert.deepEqual([2, 3, 8, 10, 16].map((b) => Z.digits(w.value, b, 6).map((d) => Z.GLYPH[d]).join('').replace(/^0+/, '')), ['101110', '1201', '56', '46', '2E']);
  assert.deepEqual([47, 48].map((v) => Z.digits(v, 3, 4).join('')), ['1202', '1210']);
  const g = at('groups').bits, h = '0' + g.slice(1);
  assert.deepEqual([[g, 4], [h, 4], [g, 3], [h, 3]].map(([b, k]) => Z.written(Z.groups(b, 0, k))), ['B76', '376', '5566', '1566']);
  const p = at('point-groups');
  assert.deepEqual([Z.groups(p.bits, p.after, 3).part.at(-1).bits, Z.written(Z.groups(p.bits, p.after, 3))], ['100', '133.54']);
  assert.deepEqual([2, 3].map((a) => Z.reach(6, a)), [{ step: 0.25, max: 15.75 }, { step: 0.125, max: 7.875 }]);
  const miss = many(7, (a) => Math.abs(Z.fits(3.3, 6, a) / 2 ** a - 3.3));
  assert.equal(miss.indexOf(Math.min(...miss)), 4); assert.ok(Math.abs(miss[4] - 0.0125) < 1e-9 && Z.reach(6, 5).max < 3.3);
  assert.deepEqual(['unsigned', 'size', 'ones', 'twos', 'excess'].map((r) => Z.reading('1011', r)), [11, -3, -4, -5, 3]);
  assert.deepEqual([Z.reading('0111', 'ones'), Z.reading('1000', 'ones'), Z.reading('1111', 'ones')], [7, -7, -0]);
  assert.deepEqual([2, 3, 4].map((e) => Z.every(e, 6 - e).at(-1)), [3.875, 15, 224]);
  assert.deepEqual([Z.tiny('0011000', 3, 3), Z.tiny('0100000', 3, 3)].map((t) => [t.value, t.gap]), [[1, 0.125], [2, 0.25]]);
  const six = Z.toBits(-6.5);
  assert.deepEqual([Z.valueOf(six.slice(1, 9)), Z.ofBits(six.slice(0, 8) + '0' + six.slice(9)).value, String(Z.ofBits(Z.toBits(0.1)).value)], [129, -3.25, '0.10000000149011612']);
  const top = Z.valueOf('0' + '11111110' + '1'.repeat(23));
  assert.deepEqual([top, top + 1, top + 2].map((v) => Z.ofBits(Z.bitsOf(v, 32)).what), ['normal', 'infinite', 'nan']);
  const sum = (a, E, b, F, minus = false) => Z.addition({ m: a, E }, { m: b, E: F }, minus);
  assert.deepEqual([[17, 24], [16, 24], [17, 25]].map(([a, b]) => { const s = sum(a, 4, b, 0); return [s.exact, s.tie, s.value]; }), [[18.5, true, 18], [17.5, true, 18], [18.5625, false, 19]]);
  const first = sum(26, 3, 22, 1);
  assert.deepEqual([first.exact, first.d, first.tie, first.value, sum(26, 1, 22, 1).d, sum(26, 1, 22, 1).shift], [15.75, 2, true, 16, 0, 1]);
  assert.deepEqual([sum(16, 2, 31, 1, true).exact, sum(16, 2, 31, 1, true).shift, sum(25, 5, 19, 0).lost, sum(25, 5, 19, 0).small % 2], [0.125, -5, true, 1]);
  assert.deepEqual([7.6, 7.7, 7.8, 7.9, 8].map((t) => Z.seen(t, 'binary').sector), [7, 15, 13, 12, 8]);
  for (let t = 0; t < 160; t++) assert.ok(Z.seen(t / 10, 'gray').far < 2);
  const spoil = (...ps) => Z.syndrome([...Z.hamming('1011')].map((b, i) => (ps.includes(i + 1) ? 1 - b : b)).join(''));
  assert.deepEqual([spoil(6), spoil(4), spoil(1, 2), spoil(1, 2, 3)], [6, 4, 3, 0]);
  const c = (code) => Z.columnsOf(278, 159, 3, code).map((k) => k.fix);
  assert.deepEqual([c('bcd'), c('xs3'), Z.column(8, 9, 0, 'bcd').sum], [[6, 6, 0], [3, 3, -3], 1]);
  assert.deepEqual(['01110', '01010', '11101'].map((q) => Z.recoded(q).filter(Boolean).length), [2, 4, 3]);
});

test('memory chips, converters and voltages: every rule against a second engine', async () => {
  const B = await load('bench.ts');
  const ask = [], got = [];
  const put = (mine, ...q) => { got.push(mine); ask.push(q); };
  for (const r of [2, 3, 4]) for (let a = 0; a < 64; a++) { const { row, col } = B.split(a, r); put([row, col], 'chosen', a, r); }
  for (const period of [32, 64, 96, null]) for (const n of [1, 9, 20, 21, 40, 77]) { let s = B.dram(); for (let i = 0; i < n; i++) s = B.tick(s, period); put([s.lost, s.bits.map((b, i) => [s.t - s.at[i], b.filter(Boolean).length])], 'refresh', period, n); }
  for (const p of B.PLANS) { const g = B.gridOf(p), c = B.chooser(p); put([g.rows, g.cols, c.bits, c.outputs], 'grid', p.words, p.width, p.chipWords, p.chipWidth); }
  for (const a of '01-') for (const b of '01-') for (const c of '01-') for (const d of '01-') put(B.blocks(a + b + c + d), 'answers', a + b + c + d);
  for (let v = 0; v < 160; v++) for (const clock of [0, 1, 2, 3, 4, 9, 15]) { const x = B.racers(v / 10, clock); put([x.answer, x.sar.lo, x.sar.hi, x.counter.at], 'convert', v, clock); if (clock >= 4) assert.equal(x.sar.code, x.answer); if (clock) assert.equal(x.flash.guards.filter(Boolean).length, x.answer); }
  for (const kind of ['n', 'p', 'tg']) for (const bit of [0, 1]) for (const n of [1, 2, 3]) for (const drives of [false, true]) if (!drives || (kind === 'n' && bit) || (kind === 'p' && !bit)) put(B.passed(kind, bit, n, drives), 'through', kind, bit, n, drives);
  for (const a of ['std', 'ls']) for (const b of ['std', 'ls']) { const f = B.fanOut(a, b); put([f.low, f.high], 'most', B.LOADS[a].OL, B.LOADS[a].OH, B.LOADS[b].IL, B.LOADS[b].IH); }
  for (const bit of [0, 1]) put(B.shared(bit), 'share', bit);
  for (let b = 1; b < 7; b++) for (let n = 4; n <= 64; n += 4) put(Math.round(B.recorded(b, n).worst * 1000), 'error', b, n);
  assert.deepEqual(got, python(ask, '_bench'));
  // A cell: after every action it is at rest again with the right bit, and only a DRAM read disturbs it on the way.
  for (const kind of ['sram', 'dram']) for (const bit of [0, 1]) for (const act of ['read', 'write0', 'write1']) {
    const f = B.cellFrames(kind, bit, act);
    const want = act === 'read' ? bit : +act.at(-1);
    assert.deepEqual([f[0].word, f[0].held, f.at(-1).word, f.at(-1).held], [0, bit, 0, want]);
    for (const x of f) { if (x.held !== bit) assert.ok(x.word === 1 || x === f.at(-1)); if (act === 'read') assert.equal(x.held !== bit, kind === 'dram' && x === f[1]); }
  }
  for (const [kind, bit] of [['n', 1], ['n', 0], ['p', 1], ['p', 0], ['tg', 1]]) { const c = B.curve(kind, bit); for (let i = 1; i < c.length; i++) assert.ok(bit ? c[i] >= c[i - 1] && c[i] <= B.passed(kind, bit) : c[i] <= c[i - 1] && c[i] >= B.passed(kind, bit)); }
});

test('what the lessons of chapter 7 say about their figures', async () => {
  const B = await load('bench.ts');
  const { figureProblems } = await import(pathToFileURL(path.join(root, 'client/src/motion/figures.ts')).href);
  for (const f of fs.readdirSync(dir).filter((x) => x.startsWith('dl-07-'))) assert.deepEqual(figureProblems(JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))), [], f);
  assert.deepEqual([3, 2, 4].map((r) => B.linesOf(r)), [16, 20, 20]);
  assert.deepEqual(B.cellFrames('dram', 1, 'read').map((f) => [f.line, f.held]), [[0.5, 1], [0.55, 0.55], [1, 1], [1, 1]]);
  const after = (period, ms) => { let s = B.dram(); while (s.t < ms) s = B.tick(s, period); return s; };
  assert.deepEqual([after(64, 1000).lost, after(96, 80).lost, after(96, 1000).lost], [0, 0, 21]);
  assert.equal(B.charge(after(null, 80), 0), 0.5);
  const last = B.PLANS[3];
  assert.deepEqual([B.where(last, 3071).row, B.where(last, 3072).row, B.gridOf(last).rows, B.chooser(last).outputs], [2, 3, 3, 4]);
  assert.deepEqual(['1---', '10--', '100-', '1000'].map((w) => B.blocks(w).length), [8, 4, 2, 1]);
  assert.deepEqual(B.blocks('1-00'), [8, 12]);
  const pc = (v) => Math.round(v * 1000) / 10;
  assert.deepEqual([[3, 16], [6, 16], [3, 64]].map(([b, n]) => { const r = B.recorded(b, n); return [pc(r.worst), pc(r.far)]; }).flat().filter((_, i) => [0, 1, 2, 5].includes(i)), [5.7, 31.4, 0.7, 12.3]);
  assert.deepEqual(B.racers(11.3, 4).sar.tries.map((t) => t.trial), [8, 12, 10, 11]);
  assert.deepEqual([11.3, 2.6, 2.9].map((v) => B.racers(v, 0).counter.clocks), [11, 2, 2]);
  assert.deepEqual([1, 2, 3].map((n) => B.passed('n', 1, n, true)), [4.3, 3.6, 2.9]);
  assert.equal(B.passed('n', 1, 3), 4.3);
  const bad = (a, b, noise) => [...'10'].map((x) => B.heard(B.worst(a, x, noise), b));
  assert.deepEqual([bad('ttl', 'ttl', 0.4), bad('ttl', 'ttl', 0.5), bad('cmos', 'cmos', 1.4), bad('ttl', 'cmos', 0)], [['1', '0'], ['?', '?'], ['1', '0'], ['?', '0']]);
  assert.deepEqual([B.fanOut('std', 'std'), B.fanOut('ls', 'ls'), B.fanOut('ls', 'std')], [{ low: 10, high: 10 }, { low: 20, high: 20 }, { low: 5, high: 10 }]);
});

test('the door lock: random codes and keys against a second engine, and the spark that a flip-flop cures', async () => {
  const [P, K, N] = [await load('parts.ts'), await load('clock.ts'), await load('net.ts')];
  const ins = (code, k) => Object.fromEntries([...'ABC'].flatMap((n, i) => [[`${n}1`, code[i] >> 1], [`${n}0`, code[i] & 1]]).concat([['K1', k >> 1], ['K0', k & 1], ['CLK', 0], ["CLR'", 1]]));
  const run = (board, code, keys) => {
    const k = new K.Clock(P.BOARDS[board], ins(code, 0));
    const v = (n) => k.nets('').get(n);
    let sparks = 0;
    const seen = keys.map((key) => {
      const was = v('OPEN');
      if (key === 'owner') { k.set("CLR'", 0); k.finish(); k.set("CLR'", 1); k.finish(); }
      else {
        k.set('K1', key >> 1); k.set('K0', key & 1); k.finish();
        k.set('CLK', 1);
        const from = k.now;
        k.finish();
        // OPEN may move once at an edge, never there and back.
        const film = many(400, (i) => from + ((k.now - from) * i) / 399).map((t) => k.value(k.top.nets.get('OPEN').net, t));
        if (was === v('OPEN') && film.some((x) => x !== was)) sparks++;
        k.set('CLK', 0); k.finish();
      }
      return [v('S1') * 2 + v('S0'), v('W1') * 2 + v('W0'), v('OPEN'), v('STOP'), [...'abcdefg'].filter((x) => v(x)).join('')];
    });
    return { seen, sparks };
  };
  const ask = [], got = [];
  for (const board of ['lock', 'lock-held']) for (let n = 0; n < 12; n++) {
    const code = many(3, () => rnd(4));
    // Half of the keys follow the code, so that the door does open.
    let at = 0;
    const keys = many(24, () => { if (!rnd(9)) { at = 0; return 'owner'; } const right = rnd(4) > 0; const k = right ? code[at % 3] : rnd(4); at = k === code[at % 3] ? at + 1 : 0; return k; });
    const r = run(board, code, keys);
    got.push(r.seen); ask.push(['play', code, keys]);
    if (board === 'lock-held') assert.equal(r.sparks, 0, `${code} ${keys}`);
  }
  assert.ok(got.flat().some((x) => x[2]) && got.flat().some((x) => x[3]));
  assert.deepEqual(got, python(ask, '_lock'));
  // What the lesson says.
  assert.deepEqual([run('lock', [3, 1, 2], [3, 1]).sparks, run('lock', [3, 1, 2], [3]).sparks, run('lock-held', [3, 1, 2], [3, 1]).sparks], [1, 0, 0]);
  const t = run('lock', [3, 1, 2], [3, 1, 0, 3, 1, 2, 0]).seen;
  assert.deepEqual([t.map((x) => x[0]), t.map((x) => x[1])], [[1, 2, 0, 1, 2, 3, 0], [0, 0, 1, 1, 1, 1, 0]]);
  assert.equal(run('lock', [3, 1, 2], [3, 3, 1, 3, 1]).seen.at(-1)[1], 2);
  assert.deepEqual(python([['states', [3, 1, 2]], ['states', [0, 0, 0]], ['thief']], '_lock'), [13, 13, 10]);
  assert.deepEqual(['lock', 'lock-held'].map((b) => [N.count(P.BOARDS[b]), N.transistors(P.BOARDS[b])]), [[80, 438], [91, 484]]);
});
