'use strict';
// Orders and lattices (chapter 6 of Discrete Mathematics): the figures' order tools agree with the lessons' brute
// force on random orders, and what a reader types is read, or refused with a plain sentence.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const load = (f) => import(pathToFileURL(path.join(root, 'client', 'src', 'motion', 'discrete', 'posets', f)).href);

let seed = 11;
const next = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
/** Random pairs that only point forward in a shuffled line, so no circle can appear. Every second one gets a 0 and a 1. */
const orders = Array.from({ length: 240 }, (_, k) => {
  const line = [...'abcdef'].slice(0, 2 + (k % 5)).map((n) => [next(), n]).sort().map(([, n]) => n);
  const p = 0.15 + 0.6 * next();
  const pairs = line.flatMap((a, i) => line.slice(i + 1).filter(() => next() < p).map((b) => [a, b]));
  if (k % 2) for (const x of line) pairs.push(['0', x], [x, '1']);
  return { names: (k % 2 ? ['0', '1', ...line] : [...line]).sort(), pairs };
});
const py = `
import json, sys
sys.path.insert(0, "content/gate-notes/_checks/dm")
from _lib06 import Order, DIAMOND, PENTAGON
out = []
for g in json.load(sys.stdin):
    up = {(a, a) for a in g["names"]} | {tuple(p) for p in g["pairs"]}
    for k in g["names"]:
        up |= {(a, b) for a in g["names"] for b in g["names"] if (a, k) in up and (k, b) in up}
    o = Order(g["names"], lambda a, b: (a, b) in up)
    two = [(a, b) for i, a in enumerate(o.names) for b in o.names[i + 1:]]
    lattice = o.lattice()
    out.append({
        "covers": sorted(map(list, o.covers())), "minimal": o.minimal(), "maximal": o.maximal(),
        "joins": [o.join(a, b) for a, b in two], "meets": [o.meet(a, b) for a, b in two], "lattice": lattice,
        "height": o.height(), "width": o.width(), "orders": len(o.orders()), "ups": len(o.up_sets()),
        "distributive": o.distributive() if lattice else None, "failing": len(o.failing()) if lattice else None,
        "complements": [o.complements(x) for x in o.names] if lattice else None})
print(json.dumps(out))`;

test('240 random orders: edges, bounds, chains, total orders, laws and complements agree with the check scripts', async () => {
  const P = await load('order.ts');
  const L = await load('law.ts');
  const r = spawnSync('python3', ['-B', '-c', py], { cwd: root, input: JSON.stringify(orders), encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  const law = L.readLaw('x ∧ (y ∨ z) = (x ∧ y) ∨ (x ∧ z)');
  const seen = { lattice: 0, broken: 0, none: 0 };
  JSON.parse(r.stdout).forEach((want, i) => {
    const o = P.fromPairs(orders[i].names, orders[i].pairs);
    const say = JSON.stringify(orders[i]);
    const two = o.names.flatMap((a, k) => o.names.slice(k + 1).map((b) => [a, b]));
    assert.deepEqual(P.covers(o).map((e) => [...e]).sort(), want.covers, say);
    assert.deepEqual([P.minimal(o), P.maximal(o)], [want.minimal, want.maximal], say);
    assert.deepEqual(two.map(([a, b]) => P.join(o, a, b) ?? null), want.joins, say);
    assert.deepEqual(two.map(([a, b]) => P.meet(o, a, b) ?? null), want.meets, say);
    assert.equal(P.noLattice(o) === undefined, want.lattice, say);

    // The longest chain is one, the levels are antichains and as many; the same for the widest antichain and the chains.
    const compare = (s) => s.flatMap((a, k) => s.slice(k + 1).map((b) => P.comparable(o, a, b)));
    const whole = (parts) => assert.deepEqual(parts.flat().sort(), [...o.names].sort(), say);
    const [slices, chains] = [P.slices(o), P.chains(o)];
    whole(slices);
    whole(chains);
    assert.ok(compare(P.longest(o)).every(Boolean) && chains.every((c) => compare(c).every(Boolean)), say);
    assert.ok(!compare(P.widest(o)).some(Boolean) && !slices.some((s) => compare(s).some(Boolean)), say);
    assert.deepEqual([P.longest(o).length, slices.length], [want.height, want.height], say);
    assert.deepEqual([P.widest(o).length, chains.length], [want.width, want.width], say);
    assert.equal(P.countOrders(o), want.orders, say);
    assert.equal(P.beginnings(o).flat().length, want.ups, say); // beginnings are the closed sets, as many as the up-sets

    if (!want.lattice) return void seen.none++;
    seen[want.distributive ? 'lattice' : 'broken']++;
    const t = P.twins(o);
    assert.equal(t === undefined, want.distributive, say);
    if (t) {
      assert.ok(t.y !== t.z && P.join(o, t.x, t.y) === t.high && P.join(o, t.x, t.z) === t.high && P.meet(o, t.x, t.y) === t.low && P.meet(o, t.x, t.z) === t.low, say);
      // The five are closed under join and meet, so they are a pentagon or a diamond inside the lattice.
      const five = [t.x, t.y, t.z, t.low, t.high];
      assert.equal(new Set(five).size, 5, say);
      for (const a of five) for (const b of five) assert.ok(five.includes(P.join(o, a, b)) && five.includes(P.meet(o, a, b)), say);
    }
    assert.equal(L.choices(o, ['x', 'y', 'z']).filter((v) => !L.holds(o, law, v)).length, want.failing, say);
    assert.deepEqual(o.names.map((x) => P.complements(o, x)), want.complements, say);
  });
  assert.ok(seen.lattice > 20 && seen.broken > 20 && seen.none > 20, JSON.stringify(seen));
});

test('a typed order is read, or refused with a plain sentence', async () => {
  const P = await load('order.ts');
  const L = await load('law.ts');
  const edges = (kind, text) => P.covers(P.read(kind, text)).map((e) => e.join(' ')).sort();
  assert.deepEqual(edges('divides', '12, 1 2 6 4 3'), ['1 2', '1 3', '2 4', '2 6', '3 6', '4 12', '6 12']);
  assert.deepEqual(edges('pairs', 'a<b<c ac d'), ['a b', 'b c']);
  assert.deepEqual(edges('subset', 'ba ∅ a'), ['a ab', '∅ a']);
  assert.deepEqual(edges('refine', 'ab|c a|b|c abc'), ['ab|c abc', 'a|b|c ab|c'].sort());
  for (const [kind, text, say] of [['pairs', 'ab bc ca', /circle/], ['pairs', 'abc', /not clear/], ['pairs', 'aa', /related to itself/], ['divides', '2 x', /whole numbers/], ['divides', '7', /2 to 9/], ['subset', 'a B!', /members/], ['refine', 'ab|c ab', /each letter once/]])
    assert.throws(() => P.read(kind, text), say, `${kind}: ${text}`);
  assert.equal(L.lawText(L.readLaw('x∨(x∧y)=x')), 'x ∨ (x ∧ y) = x');
  for (const bad of ['x ∨ y', 'x ∨ = y', '(x ∨ y = z', 'x ∨ q = x']) assert.throws(() => L.readLaw(bad), Error, bad);
});
