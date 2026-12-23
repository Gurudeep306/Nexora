'use strict';
// Computer Networks, layers, switching and delay: the figures' rules against the lessons' Python simulator, and the
// big scene's story against its own numbers.
const test = require('node:test');
const assert = require('node:assert/strict');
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
  const { LINKS, PACKETS } = await load('basics/scene.ts');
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

test('the big scene: every act has its beats, in order, with the numbers of the plan', async () => {
  const S = await load('basics/scene.ts');
  const b = S.beats();
  assert.deepEqual([...new Set(b.map((x) => x.act))], S.ACTS.map((a) => a.id));
  for (const x of b) {
    assert.ok(x.title.length <= 60, x.title);
    assert.ok(x.why.length <= 260, `${x.title}: ${x.why.length} characters`);
    assert.doesNotMatch(x.why, /NaN|undefined|—/, x.title);
  }
  const say = (t) => b.find((x) => x.title === t).why;
  assert.match(say('Landed'), /^20 ms in all: 7 ms of transmission and 13 ms of propagation/);
  assert.match(say('The packet lies on the wire'), /10000 bits.*room for 20000 bits/);
  assert.match(say('A queue grows at R1'), /this moment 2 of them wait/);
  assert.match(say('Each waits for those before it'), /0, 4 and 8 ms/);
  assert.match(say('Read the formula off the picture'), /20, 25 and 30 ms/);
  assert.match(say('One long bar'), /54 ms/);
  assert.match(say('Count the visits'), /Network layer: 4.*Data link layer: 6/);
  assert.match(say('Later, on the same wires'), /30, 35 and 40 ms, 10 ms later/);
});
