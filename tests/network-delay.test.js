'use strict';
// Computer Networks, layers, switching and delay: the figures' rules against the lessons' Python simulator, and every
// figure of the chapter on everything it offers.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const load = (f) => import(pathToFileURL(path.join(root, 'client/src/motion/network', f)).href);
const near = (a, b, at) => assert.ok(Math.abs(a - b) < 1e-6, `${at}: ${a} and ${b}`);

/** The same invented cases on every run. */
function dice(seed) {
  let s = seed;
  return (a, b) => ((s = (s * 48271) % 2147483647), a + (s % (b - a + 1)));
}
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i));

test('packets land when the Python simulator says, on 400 invented networks', async () => {
  const E = await load('rules/delay.ts');
  const d = dice(27);
  const cases = many(400, () => {
    const h = d(1, 5);
    return { sizes: many(d(1, 7), () => d(1, 60)), rates: many(h, () => d(1, 9)), props: many(h, () => d(0, 9)), proc: d(0, 4), arrive: many(d(1, 12), () => d(0, 9)), out: d(1, 6), n: d(1, 25), k: d(0, 12), p: d(0, 10) };
  });
  const py = `
import json, sys
sys.path.insert(0, "content/gate-notes/_checks/cn")
from fractions import Fraction as F
from _lib_delay import backlog, circuit, more_than, simulate, visits
print(json.dumps([dict(land=[float(x) for x in simulate(c["sizes"], c["rates"], c["props"], c["proc"])], q=backlog(c["arrive"], c["out"]),
  more=float(more_than(c["k"], c["n"], F(c["p"], 10))), circuit=float(circuit(sum(c["sizes"]), c["rates"][0], len(c["props"]), c["props"][0], 7)), visits=visits(c["k"])) for c in json.load(sys.stdin)]))`;
  const r = spawnSync('python3', ['-B', '-c', py], { cwd: root, input: JSON.stringify(cases), encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  JSON.parse(r.stdout).forEach((want, i) => {
    const c = cases[i];
    const links = c.rates.map((rate, j) => ({ rate, prop: c.props[j] }));
    const packets = c.sizes.map((bits, j) => ({ name: `P${j}`, bits }));
    const hops = E.run(packets, links, c.proc);
    const got = E.arrivals(packets, hops);
    want.land.forEach((t, j) => {
      near(got[j], t, `case ${i}, packet ${j}`);
      near(Object.values(E.parts(hops, j, links, c.proc)).reduce((a, b) => a + b, 0), t, `the parts of case ${i}, packet ${j}`);
    });
    assert.deepEqual(E.backlog(c.arrive, c.out).map((x) => x.left), want.q);
    near(E.moreThan(c.k, c.n, c.p / 10), want.more, `more than ${c.k} of ${c.n} at ${c.p / 10}`);
    near(E.circuit(c.sizes.reduce((a, b) => a + b, 0), c.rates[0], c.props.map(() => c.props[0]), 7).landed, want.circuit, `circuit ${i}`);
    const v = E.walk([{ name: 'S', kind: 'host' }, ...many(c.k, (j) => ({ name: `R${j}`, kind: 'router' })), { name: 'D', kind: 'host' }]);
    assert.deepEqual([E.visits(v, 'network'), E.visits(v, 'data link')], want.visits);
  });
});

test('every bit is somewhere: sent, on the wire or landed', async () => {
  const E = await load('rules/delay.ts');
  const { HOME_LINKS: LINKS, REQUEST: PACKETS } = await load('basics/timing.ts');
  const hops = E.run(PACKETS, LINKS);
  for (let t = 0; t <= 31; t += 0.25)
    LINKS.forEach(({ rate, prop }, i) => {
      const own = hops.filter((h) => h.link === i);
      const upTo = (x) => own.reduce((s, h) => s + rate * Math.max(0, Math.min(x, h.sent) - h.start), 0);
      const bits = E.bitsOnWire(hops, i, LINKS, t);
      near(bits, upTo(t) - upTo(t - prop), `link ${i} at ${t}`);
      assert.ok(bits <= rate * prop + 1e-6, 'never more than the wire holds');
      for (const h of own) {
        const w = E.onWire(h, prop, t);
        if (w) assert.ok(w.back <= w.front && w.front <= 1 && w.back >= 0);
      }
    });
});

test('headers go on and come off in opposite order; a router renews the frame and a switch does not', async () => {
  const E = await load('rules/delay.ts');
  const v = E.walk([{ name: 'A', kind: 'host' }, { name: 'S', kind: 'switch' }, { name: 'R', kind: 'router' }, { name: 'B', kind: 'host' }]);
  const frames = v.filter((x) => x.layer === 'physical' && x.way === 'down').map((x) => `${x.frame.from}>${x.frame.to}`);
  assert.deepEqual(frames, ['A>R', 'A>R', 'R>B']);
  for (const x of v.filter((y) => y.layer === 'physical')) assert.deepEqual(x.headers, ['data link', 'network', 'transport']);
  assert.deepEqual(v.at(-1).headers, []);
  assert.deepEqual([E.visits(v, 'network'), E.visits(v, 'data link')], [3, 6]);
  assert.throws(() => E.walk([{ name: 'A', kind: 'host' }]), /host/);
});

test('a virtual circuit is followed by its numbers, and a missing row or a circle is said plainly', async () => {
  const E = await load('rules/delay.ts');
  const net = [
    { name: 'S1', rows: [{ inPort: 1, inVc: 12, outPort: 2, outVc: 22 }], ports: { 1: { to: 'A' }, 2: { to: 'S2', port: 1 } } },
    { name: 'S2', rows: [{ inPort: 1, inVc: 22, outPort: 3, outVc: 5 }], ports: { 1: { to: 'S1', port: 2 }, 3: { to: 'B' } } },
  ];
  const f = E.followVc(net, 'S1', 1, 12);
  assert.deepEqual([f.steps.map((s) => s.at), f.host, f.vc], [['S1', 'S2'], 'B', 5]);
  assert.throws(() => E.followVc(net, 'S1', 1, 13), /no row/);
  net[1].rows[0] = { inPort: 1, inVc: 22, outPort: 1, outVc: 30 };
  net[0].rows.push({ inPort: 2, inVc: 30, outPort: 2, outVc: 22 });
  assert.throws(() => E.followVc(net, 'S1', 1, 12), /circle/);
});

/** Every figure of the chapter, with its data. */
const DIR = path.join(root, 'content/gate-notes/cn/machines');
const figures = () => fs.readdirSync(DIR).filter((f) => f.startsWith('cn-01-')).map((f) => [f, JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'))]);

test('every figure of chapter 1 runs on everything it offers, with reasons, few steps and one thing at a time', async () => {
  const views = { layers: (await load('views/layers.ts')).views, story: (await load('views/story.ts')).views };
  const { firstInput, offered } = await import(pathToFileURL(path.join(root, 'client/src/motion/compiler/view.ts')).href);
  let runs = 0;
  for (const [f, s] of figures().filter(([, x]) => !x.acts)) {
    const [file, name] = s.view.split('/');
    const v = views[file]?.[name];
    assert.ok(v, `${f}: no view ${s.view}`);
    const d = s.data ?? {};
    assert.deepEqual(v.problems?.(d) ?? [], [], f);
    if (v.task) {
      const t = v.task(d);
      assert.ok(t.check(t.answer).ok, `${f} refuses its own answer`);
      for (const g of t.gaps) for (const o of g.options ?? []) if (o !== t.answer[g.key]) assert.ok(!t.check({ ...t.answer, [g.key]: o }).ok, `${f}: ${g.label} ${o}`);
      continue;
    }
    const c = v.controls?.(d) ?? [];
    for (const i of c.length ? offered(c) : [{}]) {
      const l = v.make(d, i);
      const at = `${f} ${JSON.stringify(i)}`;
      runs++;
      assert.ok(l.frames.length >= 2 && l.frames.length <= 14, `${at}: ${l.frames.length} steps`);
      l.frames.forEach(({ note }, k) => {
        assert.ok(note.title && note.title.length <= 60, `${at}: the title “${note.title}”`);
        assert.ok(note.text && note.text.length <= 260, `${at}, “${note.title}”: ${note.text?.length} characters`);
        const words = JSON.stringify([note, l.panels[k]]);
        assert.doesNotMatch(words, /NaN|undefined|Infinity|—|\d\.\d{7}/, `${at}, “${note.title}”`);
        assert.ok(l.panels[k].length <= 3, `${at}: at most three panels`);
        for (const p of l.panels[k]) {
          if (p.kind === 'map') {
            const ids = new Set(p.nodes.map((n) => n.id));
            const linked = (a, b) => p.links.some((x) => (x.a === a && x.b === b) || (x.a === b && x.b === a));
            for (const q of p.packets ?? []) {
              const way = [...(q.via ?? []), ...(Array.isArray(q.at) ? q.at.slice(0, 2) : [q.at])];
              for (const n of way) assert.ok(ids.has(n), `${at}: no machine ${n}`);
              way.slice(1).forEach((n, j) => assert.ok(linked(way[j], n), `${at}: no link ${way[j]} to ${n}`));
            }
            const now = [...p.nodes, ...(p.packets ?? [])].filter((x) => x.tone === 'now');
            assert.ok(now.length <= 1, `${at}, “${note.title}”: ${now.map((x) => x.id)} are all “now”`);
            assert.equal(new Set(p.nodes.map((n) => n.at.join())).size, p.nodes.length, `${at}: two machines in one place`);
          }
          if (p.kind === 'formula') for (const x of p.lines) assert.equal(x.tex.split('{').length, x.tex.split('}').length, `${at}: ${x.tex}`);
        }
      });
      // A panel keeps its kind through the run.
      const kinds = {};
      for (const ps of l.panels) for (const p of ps) assert.equal((kinds[p.id] ??= p.kind), p.kind, at);
    }
    assert.ok(firstInput(c));
  }
  assert.ok(runs > 0);
});

test('the big scene: its acts exist, and tell the numbers of the plan', async () => {
  const { views } = await load('views/layers.ts');
  const all = Object.fromEntries(figures().map(([f, s]) => [f.slice(0, -5), s]));
  const scene = all['cn-01-scene'];
  assert.equal(scene.acts.length, 6);
  for (const a of scene.acts) assert.ok(all[a].title.length <= 28, a);
  const last = (v) => views[v].make({}, {}).frames.at(-1).note;
  assert.equal(last('one').result, '20 ms');
  assert.equal(last('three').result, '20, 25 and 30 ms');
  assert.match(last('shared').text, /30, 35 and 40 ms instead of 20, 25 and 30/);
  assert.match(views.ways.make({}, {}).frames[1].note.text, /54 ms/);
  assert.match(views.wrap.make({}, {}).frames.at(-1).note.text, /Network layer: 5 times.*Data link layer: 10 times/);
});
