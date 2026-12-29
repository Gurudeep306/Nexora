'use strict';
// The machines of the COA course that work in the reader's hands (docs/ui/live-3d.md): number wheels that carry, a plane
// of magnetic rings, the printing of a chip, one transistor, and the laptop.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const at = (f) => path.join(__dirname, '..', f);
const load = (f) => import(pathToFileURL(at(`client/src/motion/computer/${f}`)).href);

function kinds(file) {
  const b = fs.readFileSync(at(`public/coa/parts/${file}.glb`));
  return new Set(JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString('utf8')).nodes.filter((n) => n.name?.includes('|')).map((n) => n.name.split('|')[0]));
}

test('both models hold every kind of part once', () => {
  const [wheels, cores] = [kinds('wheels'), kinds('cores')];
  for (const k of ['base', 'cover', 'dial', 'gears', 'finger', 'star', 'axle', 'click']) assert.ok(wheels.has(k), `wheels: ${k}`);
  for (const k of ['rest', 'ring', 'sense', ...[0, 1, 2, 3].flatMap((i) => [`row~${i}`, `col~${i}`])]) assert.ok(cores.has(k), `cores: ${k}`);
});

test('the wheels show the number, and a carry is one push from 9 to 0', async () => {
  const { stand, pushed } = await load('beyond/rules/wheels.ts');
  for (let n = 0; n < 1000; n++) {
    const digits = stand(n).map((p) => p % 10);
    assert.equal(digits[0] + 10 * digits[1] + 100 * digits[2], n);
    for (const k of [0, 1, 2]) {
      // The end of a turn is the next number, whichever wheel is turned.
      assert.deepEqual(stand(n, k, 1).map((p) => p % 10), stand(n + 10 ** k).map((p) => p % 10), `${n} + ${10 ** k}`);
      // Only a wheel that leaves 9 moves the next one, and lower wheels never move.
      const half = stand(n, k, 0.5);
      half.forEach((p, i) => assert.equal(p % 1 !== 0, i === k || (i > k && [...Array(i - k)].every((_, j) => digits[k + j] === 9)), `${n}, wheel ${k}, looked at ${i}`));
    }
  }
  let last = 0;
  for (let i = 1; i <= 100; i++) {
    const now = pushed(i / 100);
    assert.ok(now >= last && now <= 1, `the star never turns back (${i})`);
    last = now;
  }
  assert.ok(pushed(0.001) < 0.01 && pushed(0.999) > 0.99 && Math.abs(pushed(0.5) - 0.5) < 1e-9);
});

test('finger and star have the measures of the model, and meet just at 9 and at 0', async () => {
  const { GAP, REACH, STAR } = await load('beyond/rules/wheels.ts');
  const source = fs.readFileSync(at('scripts/coa/parts/works.py'), 'utf8');
  assert.ok(source.includes(`PITCH, REACH, STAR = ${GAP}, ${REACH}, ${STAR}`));
  const [a, b] = [18 * (Math.PI / 180), 30 * (Math.PI / 180)];
  assert.ok(Math.abs(REACH * Math.sin(a) - STAR * Math.sin(b)) < 0.01, 'their tips touch at the same height');
  assert.ok(Math.abs(REACH * Math.cos(a) + STAR * Math.cos(b) - GAP / 2) < 0.01, 'and reach each other');
});

test('printing two layers: at every moment a place holds one thing, and each step leaves what the lesson says', async () => {
  const { slabs, WIDE, DEEP, RESIST, TALL } = await load('beyond/rules/print.ts');
  const { SHIFTS, touch, HOLE } = await load('beyond/rules/fab.ts');
  const solid = (s) => !['beam', 'quartz', 'chrome'].includes(s.stuff);
  for (const dx of SHIFTS) {
    const all = slabs(dx);
    for (const s of all) assert.ok(Math.abs(s.x) + s.w / 2 <= WIDE / 2 + 1e-9 && Math.abs(s.z) + s.d / 2 <= DEEP / 2 + 1e-9, s.stuff);
    const at = (t) => all.map((s) => ({ ...s, span: s.tall(t) })).filter((s) => s.span[1] - s.span[0] > 0.003);
    for (let t = 0; t <= 15; t += 0.25) {
      const now = at(t).filter(solid);
      for (let x = -4.23; x < 4.3; x += 0.37) for (const z of [-2.1, -0.4, 0.9, 2.6]) for (let y = -0.8; y < 3; y += 0.17) {
        const here = new Set(now.filter((s) => Math.abs(x - s.x) < s.w / 2 && Math.abs(z - s.z) < s.d / 2 && y > s.span[0] && y < s.span[1]).map((s) => s.stuff));
        assert.ok(here.size <= 1, `${dx}, ${t}: ${[...here]} at ${x}, ${y}, ${z}`);
      }
    }
    const top = (t) => Math.max(...at(t).filter(solid).map((s) => s.span[1]));
    for (const from of [0, 8]) {
      const low = from / 8 + TALL;
      assert.deepEqual([0, 1, 2, 3, 4, 5, 7].map((k) => Math.round(top(from + k) * 100) / 100), [low, low + RESIST, low + RESIST, low + RESIST, low + RESIST, low, low]);
      for (let k = 0; k < 8; k++) assert.equal(at(from + k).some((s) => s.stuff === 'beam'), k === 2, `light in step ${k}`);
    }
    // How much of a post stands on its wire is what the lab says.
    const end = at(15).filter((s) => s.stuff === 'copper');
    const [wire, post] = [1, 2].map((n) => end.find((s) => s.layer === n && s.k === 1));
    const over = Math.min(wire.x + wire.w / 2, post.x + post.w / 2) - Math.max(wire.x - wire.w / 2, post.x - post.w / 2);
    assert.ok(Math.abs(Math.max(0, over) / HOLE - touch(dx)) < 1e-9, `mask off by ${dx}`);
    assert.ok(Math.abs(wire.span[1] - post.span[0]) < 0.01);
  }
});

test('a transistor cut anywhere: nothing stands before the cut, and the whole one has all its parts', async () => {
  const { model, S, HALF } = await load('beyond/fab/gateModel.ts');
  for (const shape of ['flat', 'fin', 'sheets']) for (const length of [10, 20, 30]) for (const front of [HALF, 2, 1, 0.3, 0]) {
    const data = model(shape, length, front);
    const seen = new Set();
    for (let i = 0; i < data.length; i += 7) {
      assert.ok(data.slice(i, i + 7).every(Number.isFinite));
      assert.ok(data[i + 2] <= front + 1e-6, `${shape} ${length} ${front}`);
      seen.add(data[i + 6]);
    }
    assert.equal(seen.size, Object.keys(S).length, `${shape} ${length} ${front}: ${[...seen]}`);
  }
});

test('the laptop has a screen to paint on, and each key that can be tapped lies on its keyboard', async () => {
  const b = fs.readFileSync(at('public/coa/live/laptop.glb'));
  const names = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString('utf8')).nodes.map((n) => n.name);
  for (const n of ['screen|desktop', 'deck~keyboard|key', 'deck~keyboard|legend', 'case|alu']) assert.ok(names.includes(n), n);
  const { keySpot, LETTERS } = await load('beyond/today/laptopGlass.ts');
  assert.equal(LETTERS.length, 36);
  for (const l of LETTERS) { const k = keySpot(l); assert.ok(Math.abs(k.x) + k.w / 2 < 6.15 && k.y > -0.6 && k.y < 4.1, l); }
  assert.equal(keySpot('é'), null);
});

test('the hard disk: the head meets the start of the sector exactly when the wait is over', async () => {
  const { plan, spent, row, next, at: radius, LAB, TURN, seekTime } = await load('rules/reads.ts');
  const { headAt, numberOf, placeOf } = await load('rules/disk.ts');
  const mod = (a) => ((a % 360) + 360) % 360;
  for (const from of [0, 3, 7]) for (const turned of [0, 41.5, 300]) for (let n = 0; n < 512; n += 37) {
    const [c, h, s] = placeOf(n, LAB);
    const [leg] = plan([{ c, h, s }], from, turned);
    const under = headAt(radius(c)) + turned + (360 * (leg.seek + leg.wait)) / TURN;
    const off = mod(under - s * 45 + 180) - 180;
    assert.ok(Math.abs(off) < 1e-6, `${n}: ${off}`);
    assert.ok(leg.wait >= 0 && leg.wait < TURN);
    assert.equal(leg.seek, seekTime(from, c));
    const after = next({ c, h, s });
    assert.equal(numberOf([after.c, after.h, after.s], LAB), (n + 1) % 512);
  }
  // In a row: one seek, one wait, and nothing between the sectors, also when the head changes.
  const legs = plan(row({ c: 3, h: 0, s: 5 }, 6), 0, 12);
  assert.deepEqual(legs.map((l) => l.h), [0, 0, 0, 1, 1, 1]);
  for (const l of legs.slice(1)) assert.ok(l.seek + l.wait < 1e-9);
  assert.ok(Math.abs(spent(legs) - (legs[0].seek + legs[0].wait + (6 * TURN) / 8)) < 1e-9);
});

test('the cells of a DRAM: refreshed in time nothing is lost, and what is lost stays lost', async () => {
  const { fresh, pass, lost, open, HALF_MS, PERIOD_MS } = await load('rules/dram.ts');
  const bits = [[1, 0, 1], [0, 1, 1], [1, 1, 0], [0, 0, 1]];
  let c = fresh(bits);
  for (let t = 0; t < 1000; t += 13) { c = pass(c, 13, true); assert.equal(lost(c).length, 0, `${t}`); assert.ok(Math.min(...c.full.flat().filter(Boolean)) >= 0.5 ** ((PERIOD_MS + 13) / HALF_MS)); }
  assert.ok(Math.abs(c.time - 1001) < 1e-6);
  assert.equal(lost(pass(fresh(bits), HALF_MS - 1, false)).length, 0);
  c = pass(fresh(bits), HALF_MS + 1, false);
  assert.equal(lost(c).length, 7);
  assert.equal(lost(pass(c, 200, true)).length, 7);
  // A read gives the bits and fills them up; writing one bit keeps the others of the row.
  const r = open(pass(fresh(bits), 50, false), 1);
  assert.deepEqual([r.bits, r.cells.full[1]], [[0, 1, 1], [0, 1, 1]]);
  const w = open(r.cells, 1, { 0: 1 });
  assert.deepEqual([w.bits, w.cells.meant[1], lost(w.cells)], [[1, 1, 1], [1, 1, 1], []]);
});
