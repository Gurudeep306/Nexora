'use strict';
// Computer Networks, the physical layer: the arithmetic of the figures against the lessons' Python, which works the
// same things out in another way, and what the figures claim about signals.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const load = (f) => import(pathToFileURL(path.join(root, 'client/src/motion/network', f)).href);
const near = (a, b, at, by = 1e-6) => assert.ok(Math.abs(a - b) < by, `${at}: ${a} and ${b}`);

/** The same invented cases on every run. */
function dice(seed) {
  let s = seed;
  return (a, b) => ((s = (s * 48271) % 2147483647), a + (s % (b - a + 1)));
}
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i));

test('the figures and the Python of the lessons agree on 150 invented cases', async () => {
  const P = await load('rules/physical.ts');
  const d = dice(15);
  const cases = many(150, () => ({ bits: many([2, 4, 8][d(0, 2)], () => d(0, 1)), top: d(1, 8), m: 2 ** d(1, 8), hz: d(1, 5000), db: d(0, 40), n: d(1, 12), w: d(1, 40), g: d(0, 10), n1: d(140, 160) / 100, less: d(1, 20) / 100, deg: d(0, 89) }));
  const py = `
import json, sys
sys.path.insert(0, "content/gate-notes/_checks/cn")
from _lib_signals import *
print(json.dumps([dict(s=spectrum(c["bits"], c["top"]), nyq=nyquist(c["hz"], c["m"]), sha=shannon(c["hz"], ratio(c["db"])), fdm=float(fdm(c["n"], c["w"], c["g"])), crit=critical(c["n1"], c["n1"] - c["less"]), out=outside(c["n1"], c["n1"] - c["less"], c["deg"])) for c in json.load(sys.stdin)]))`;
  const r = spawnSync('python3', ['-B', '-c', py], { cwd: root, input: JSON.stringify(cases), encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  JSON.parse(r.stdout).forEach((want, i) => {
    const c = cases[i];
    want.s.forEach((v, k) => { const h = P.harmonic(c.bits, k); near(Math.hypot(h.a, h.b), v, `harmonic ${k} of ${c.bits.join('')}`, 0.01); });
    near(P.nyquist(c.hz, c.m), want.nyq, 'Nyquist');
    near(P.shannon(c.hz, P.fromDb(c.db)), want.sha, 'Shannon');
    near(P.fdm(c.n, c.w, c.g).total, want.fdm, 'FDM');
    near(P.critical(c.n1, c.n1 - c.less), want.crit, 'critical angle', 0.011);
    const out = P.refract(c.n1, c.n1 - c.less, c.deg);
    if (want.out === null) assert.equal(out, undefined);
    else near(out, want.out, 'refraction');
  });
});

test('constellations: every point has its own bits, and side by side they differ in one', async () => {
  const P = await load('rules/physical.ts');
  for (const [kind, m] of [['ask', 4], ['ask', 8], ['psk', 2], ['psk', 4], ['psk', 8], ['qam', 4], ['qam', 16], ['qam', 64]]) {
    const all = P.stars(kind, m);
    assert.equal(new Set(all.map((s) => s.bits)).size, m);
    const g = P.gap(all);
    for (const a of all) for (const b of all) {
      if (a === b || Math.hypot(a.x - b.x, a.y - b.y) > g + 1e-6) continue;
      assert.equal([...a.bits].filter((c, i) => c !== b.bits[i]).length, 1, `${kind} ${m}: ${a.bits} ${b.bits}`);
      assert.equal(P.nearest(all, a.x + 0.49 * (b.x - a.x), a.y + 0.49 * (b.y - a.y)), a);
      assert.equal(P.nearest(all, a.x + 0.51 * (b.x - a.x), a.y + 0.51 * (b.y - a.y)), b);
    }
  }
});

test('a wave with the wrong number of looks has a slower twin, twice a turn has none', async () => {
  const P = await load('rules/physical.ts');
  for (const rate of [1, 4 / 3, 1.5]) {
    const slow = P.alias(1, rate);
    assert.ok(slow < 1);
    for (let i = 0; i < 30; i++) near(Math.cos((2 * Math.PI * i) / rate), Math.cos((2 * Math.PI * slow * i) / rate), `looks at ${rate}`);
  }
  assert.equal(P.alias(1, 2), 1);
});

test('the wire of the figures: clean bits are read back, a repeater starts clean', async () => {
  const P = await load('rules/physical.ts');
  const d = dice(7);
  for (let i = 0; i < 60; i++) {
    const bits = many(d(2, 8), () => d(0, 1));
    assert.deepEqual(P.read(P.wear(bits, { gain: 0.5, smear: 0.35 })), bits);
    const hops = P.relay(bits, 3, 0, i);
    assert.deepEqual(hops.at(-1).ampBits, bits);
    assert.deepEqual(hops.at(-1).repBits, bits);
    P.relay(bits, 3, 0.3, i).forEach((h) => assert.deepEqual(P.read(h.rep), h.repBits));
  }
  const straight = P.pair(1, 0.6, 0.5, false);
  assert.ok(Math.abs(straight.a - straight.b - 2) > 0.1);
  const twisted = P.pair(1, 0.6, 0.5, true);
  near(twisted.a - twisted.b, 2, 'twisted pair');
});
