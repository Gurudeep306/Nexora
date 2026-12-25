'use strict';
/*
  The rules of medium access (client/src/motion/network/rules/access.ts) against
  the Python of content/gate-notes/_checks/cn/_lib_mac.py and _lib_cable.py on
  random input. Two programs written apart that agree are the evidence.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const load = () => import(pathToFileURL(path.join(root, 'client/src/motion/network/rules/access.ts')).href);
const python = (code, input) => {
  const r = spawnSync('python3', ['-c', `import json, sys\nfrom fractions import Fraction as F\nX = json.load(sys.stdin)\n${code}`], { cwd: path.join(root, 'content/gate-notes/_checks/cn'), input: JSON.stringify(input), encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  return JSON.parse(r.stdout);
};
/** A small seeded generator, so a failure can be run again. */
const dice = (seed) => {
  let s = seed;
  const next = () => ((s = (s * 1103515245 + 12345) % 2147483648), s / 2147483648);
  return { int: (a, b) => a + Math.floor(next() * (b - a + 1)), of: (xs) => xs[Math.floor(next() * xs.length)] };
};
const close = (a, b, what) => assert.ok(Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b)), `${what}: ${a} is not ${b}`);
const list = (n, f) => Array.from({ length: n }, (_, i) => f(i));

test('sharing: a slot, the bands, and codes that cancel out', async () => {
  const A = await load();
  const r = dice(1);
  const X = list(40, () => ({ n: r.int(2, 12), bits: r.int(100, 9000), rate: r.int(1, 100) * 1e6, tp: r.int(1, 50) * 1e-6 }));
  const want = python('from _lib_mac import tdm_station_rate\nprint(json.dumps([float(tdm_station_rate(x["bits"], x["rate"], F(x["tp"]), x["n"])) for x in X]))', X);
  X.forEach((x, i) => close(x.bits / A.tdm(x.n, x.bits / x.rate, x.tp).cycle, want[i], 'rate of one host'));
  assert.deepEqual(A.fdm([1, 0, 0, 0], 2), { slots: [2, 0, 0, 0], bands: [8, 0, 0, 0] }, 'a lone host is four times slower in a band');
  for (const n of [2, 4, 8]) {
    const chips = A.walsh(n);
    assert.deepEqual(chips.map((c) => c.join()).sort(), python('from _lib_mac import walsh\nprint(json.dumps(walsh(X)))', n).map((c) => c.join()).sort());
    for (let k = 0; k < 30; k++) {
      const bits = list(n, () => r.of([0, 1, null]));
      const air = A.cdma(bits, chips);
      bits.forEach((b, i) => assert.equal(A.decode(air, chips[i]).bit, b));
    }
  }
});

test('ALOHA: one sender in a slot, the curves, and which frames survive', async () => {
  const A = await load();
  const r = dice(2);
  const X = list(40, () => list(r.int(1, 6), () => r.int(0, 20) / 20));
  const want = python('from _lib_mac import exactly_one\nprint(json.dumps([float(exactly_one([F(str(p)) for p in x])) for x in X]))', X);
  X.forEach((p, i) => {
    close(A.exactlyOne(p), want[i], 'exactly one');
    close(A.patterns(p).filter((t) => t.ok).reduce((n, t) => n + t.chance, 0), want[i], 'the winning tiles');
    close(A.patterns(p).reduce((n, t) => n + t.chance, 0), 1, 'all tiles');
  });
  for (const n of [2, 5, 20]) {
    const at = (p) => A.exactlyOne(list(n, () => p));
    assert.ok(at(A.bestP(n)) > at(A.bestP(n) * 0.98) && at(A.bestP(n)) > at(A.bestP(n) * 1.02));
  }
  close(A.pureAloha(0.5), 1 / (2 * Math.E), 'top of pure');
  close(A.slottedAloha(1), 1 / Math.E, 'top of slotted');
  // A long random run comes out near the curves.
  for (const [slotted, G, S] of [[false, 0.5, A.pureAloha(0.5)], [true, 1, A.slottedAloha(1)]]) {
    let t = 0;
    const starts = list(4000, () => (t += -Math.log(1 - r.int(0, 99999) / 100000) / G));
    assert.ok(Math.abs(A.aloha(starts, 1, slotted).filter((f) => f.ok).length / t - S) < 0.03);
  }
});

test('one cable: every rule, against a program that walks tick by tick', async () => {
  const A = await load();
  const r = dice(3);
  const X = list(400, () => {
    const listen = r.of([false, 'one', 'one', 'non', 'p']);
    const detect = listen === 'one' && r.of([true, true, false]);
    const n = r.int(2, 4);
    const xs = list(9, (i) => i).sort(() => r.int(0, 1) - 0.5).slice(0, n);
    return {
      hosts: xs.map((x, i) => ({ name: 'ABCD'[i], x, ready: r.int(0, 12), tt: r.int(1, 30), dice: list(40, () => (listen === 'p' ? r.int(0, 1) : r.int(listen === 'non' ? 1 : 0, 1023))) })),
      rule: { listen, detect, jam: detect ? r.int(0, 3) : 0, gap: listen === 'one' ? r.int(0, 2) : 0, slot: r.int(8, 20) },
    };
  });
  const want = python('from _lib_cable import walk\nprint(json.dumps([walk(x["hosts"], x["rule"]) for x in X]))', X);
  X.forEach((x, i) => {
    const { talks } = A.cable(x.hosts, x.rule);
    const got = talks.map((s) => [s.host, s.from, s.to]).sort((a, b) => a[1] - b[1] || (a[0] < b[0] ? -1 : 1));
    assert.deepEqual(got, want[i], `run ${i}: ${JSON.stringify(x.rule)}`);
  });
});

test('CSMA/CD: the worst case takes 2 Tp, and a frame of that length is never fooled', async () => {
  const A = await load();
  const r = dice(4);
  for (let k = 0; k < 200; k++) {
    const tp = r.int(2, 40);
    const late = r.int(1, tp - 1);
    const tt = r.int(1, 100);
    const { events, talks } = A.cable([{ name: 'A', x: 0, ready: 0, tt }, { name: 'B', x: tp, ready: late, tt, dice: [1] }], { listen: 'one', detect: true, jam: 1 });
    const told = events.find((e) => e.host === 'A' && e.kind === 'notice');
    assert.equal(!!told, late + tp < tt, 'A learns of it only when it still sends');
    if (told) assert.equal(told.t, A.collide(tp, late).a);
    if (late + tt > tp) assert.equal(A.damage(talks, talks.find((s) => s.host === 'A'), tp), tp, 'the frame is spoiled at B from its first bit, whether A learns of it or not');
    if (tt >= 2 * tp) assert.ok(told);
  }
  assert.equal(A.collide(5, 5), null);
  const X = list(40, () => ({ rate: r.int(1, 1000) * 1e6, length: r.int(50, 5000), speed: r.of([2e8, 3e8, 1.8e8]), repeaters: r.int(0, 4), each: r.int(0, 5) * 1e-6 }));
  const want = python('from _lib_mac import min_frame\nprint(json.dumps([float(min_frame(x["rate"], x["length"], F(x["speed"]), x["repeaters"] * F(x["each"]))) for x in X]))', X);
  X.forEach((x, i) => close(A.minFrame(x), want[i], 'least frame'));
  for (const { rate, length, speed } of X) {
    const bits = A.solve({ rate, length, speed });
    close(A.solve({ bits, length, speed }), rate, 'rate');
    close(A.solve({ bits, rate, speed }), length, 'length');
    close(A.solve({ bits, rate, length }), speed, 'speed');
  }
  close(A.efficiency(1, 0.1).use, 1 / (1 + (2 * Math.E + 1) * 0.1), 'efficiency');
});

test('backoff: every race of up to six collisions', async () => {
  const A = await load();
  const X = list(36, (i) => [1 + (i % 6), 1 + Math.floor(i / 6)]);
  const want = python('from _lib_mac import race\nprint(json.dumps([[float(v) for v in race(*x)] for x in X]))', X);
  X.forEach(([a, b], i) => {
    const w = A.race(a, b);
    [w.a, w.tie, w.b].forEach((n, k) => close(n / w.all, want[i][k], `race ${a}, ${b}`));
    const grid = A.raceGrid(a, b).flat();
    assert.deepEqual([w.a, w.tie, w.b], ['A', 'tie', 'B'].map((x) => grid.filter((g) => g === x).length));
  });
  assert.equal(A.choices(10), 1024);
  assert.equal(A.choices(15), 1024);
});

test('Wi-Fi: counters freeze and go on, and an ACK always comes before a new frame', async () => {
  const A = await load();
  const air = { difs: 5, sifs: 1, slot: 2, ack: 3 };
  const log = A.wifi([{ name: 'A', ready: 0, count: [2], tt: 20 }, { name: 'B', ready: 0, count: [5], tt: 20 }], air);
  assert.deepEqual(log.filter((e) => e.kind === 'frame').map((e) => [e.host, e.from]), [['A', 9], ['B', 33 + 5 + 6]]);
  assert.equal(log.find((e) => e.host === 'B' && e.kind === 'frozen').left, 3);
  const r = dice(5);
  const X = list(200, () => ({ radios: list(r.int(2, 4), (i) => ({ name: 'ABCD'[i], ready: r.int(0, 3) * 7, count: list(30, () => r.int(0, 7)), tt: r.int(5, 30) })), air: { difs: 6, sifs: 2, slot: 3, ack: 4 } }));
  const want = python('from _lib_cable import wifi\nprint(json.dumps([wifi(x["radios"], x["air"]) for x in X]))', X);
  X.forEach((x, i) => assert.deepEqual(A.wifi(x.radios, x.air).filter((e) => e.kind === 'frame' || e.kind === 'collision').map((e) => [e.host, e.from, e.kind]).sort((a, b) => a[1] - b[1] || (a[0] < b[0] ? -1 : 1)), want[i], `run ${i}`));
  const hears = A.reach({ A: [0, 0], AP: [1, 0], C: [2, 0] }, 1.2);
  assert.deepEqual([hears('A', 'AP'), hears('C', 'AP'), hears('A', 'C')], [true, true, false]);
});

test('taking turns: polling, the ring in bits, and the three rules for letting the token go', async () => {
  const A = await load();
  const r = dice(6);
  const X = list(90, (i) => [r.int(2, 30), r.int(1, 40), r.int(1, 40), ['early', 'single', 'delayed'][i % 3]]);
  const want = python('from _lib_mac import token_use\nprint(json.dumps([float(token_use(*x)) for x in X]))', X);
  X.forEach((x, i) => {
    close(A.tokenUse(...x), want[i], x.join());
    const [n, tt, tp, rule] = x;
    const a = tp / tt;
    const book = { early: 1 / (1 + a / n), single: a <= 1 ? 1 / (1 + a / n) : 1 / (a * (1 + 1 / n)), delayed: 1 / (1 + (a * (n + 1)) / n) }[rule];
    close(want[i], book, 'the formula of the books');
  });
  const ring = A.ringLatency({ length: 1000, speed: 2e8, rate: 4e6, stations: 20, bits: 1 });
  close(ring.bits, 40, 'latency in bits');
  close(A.bitLength(4e6, 2e8), 50, 'metres for one bit');
  close(A.polling(1, 9).use, 0.9, 'polling');
  close(A.slowestRound(10, 2, 1), 21, 'slowest round');
});
