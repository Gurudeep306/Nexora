'use strict';
// "How computers evolved" (docs/gate/coa/BEYOND.md): the machines behind its figures are exact. Each is compared with
// an independent way of working, or with a published fact.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const load = (f) => import(pathToFileURL(path.join(__dirname, '../client/src/motion/computer/beyond/rules', `${f}.ts`)).href);

/** The same numbers on every run. */
const dice = (seed) => () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);

test('the Baby runs its real first program and finds the highest factor', async () => {
  const { baby, run, highestFactor, encode, decode, ANSWER, INSTRUCTION_MS } = await load('baby');
  for (const a of [2, 6, 7, 12, 35, 97, 360, 1001]) {
    let best = a - 1;
    while (a % best) best--;
    const m = run(baby(highestFactor(a)));
    assert.ok(m.stopped, `${a} stops`);
    assert.equal(m.store[ANSWER], best, `highest factor of ${a}`);
  }
  // The long run of 1948: 2^18, which took 52 minutes and about 3.5 million accesses of the store.
  const m = run(baby(highestFactor(2 ** 18)));
  assert.equal(m.store[ANSWER], 2 ** 17);
  assert.ok(m.count > 1.8e6 && m.count < 2.6e6, `${m.count} instructions`);
  const minutes = (m.count * INSTRUCTION_MS) / 60000;
  assert.ok(minutes > 35 && minutes < 60, `${minutes} minutes`);
  assert.deepEqual(decode(encode('SUB', 26)), { op: 'SUB', line: 26 });
  assert.throws(() => highestFactor(1));
});

test('one million additions through the generations', async () => {
  const { ERAS, timeFor, timesFaster, human, doubling, CHIPS } = await load('eras');
  const [z3, , eniac] = ERAS;
  assert.equal(human(timeFor(1e6, z3)), '9 days 6 h');
  assert.equal(human(timeFor(1e6, eniac)), '3 min 20 s');
  assert.equal(Math.round(timesFaster(z3, eniac)), 4000);
  assert.equal(human(200e-6), '200 µs');
  assert.equal(human(2.5e-10), '250 ps');
  assert.equal(human(3600), '1 h');
  const span = doubling(CHIPS[0], CHIPS.at(-1));
  assert.ok(span > 2 && span < 2.5, `a doubling every ${span} years`);
});

test('shrinking keeps the power of a chip until the voltage is stuck', async () => {
  const { shrink } = await load('scaling');
  for (const g of shrink(5)) assert.ok(Math.abs(g.power - 1) < 1e-9);
  const stuck = shrink(5, { stuck: 2 });
  assert.ok(stuck[5].power > 7 && stuck[5].power < 9, 'about double each step');
  const held = shrink(5, { stuck: 2, hold: true });
  assert.equal(held[5].clock, held[2].clock);
  assert.ok(held[5].power < stuck[5].power);
  assert.ok(Math.abs(held[1].count - 2.04) < 0.01);
});

test('schedules respect needs, width, window and program order', async () => {
  const { schedule, chain, needs } = await load('schedule');
  const roll = dice(7);
  for (let round = 0; round < 300; round++) {
    const code = Array.from({ length: 1 + Math.floor(roll() * 14) }, (_, i) => ({
      text: `i${i}`, to: `r${Math.floor(roll() * 5)}`, from: [`r${Math.floor(roll() * 5)}`, `r${Math.floor(roll() * 5)}`], lat: 1 + Math.floor(roll() * 4),
    }));
    const need = needs(code);
    const cycles = {};
    for (const order of ['one by one', 'in order', 'out of order']) for (const width of [1, 2, 4]) {
      const window = 8;
      const { slots, cycles: n } = schedule(code, { width, order, window });
      cycles[order + width] = n;
      slots.forEach((s, i) => {
        assert.ok(s.fetch >= 1 && s.issue >= s.fetch + 2 && s.done === s.issue + code[i].lat && s.retire >= s.done);
        for (const j of need[i]) assert.ok(s.issue >= slots[j].done, 'its inputs are there');
        if (i) assert.ok(s.retire >= slots[i - 1].retire, 'retires in program order');
        if (i && order !== 'out of order') assert.ok(s.issue >= slots[i - 1].issue);
      });
      if (order === 'one by one') continue;
      for (const part of ['fetch', 'issue', 'retire']) for (const s of slots) assert.ok(slots.filter((t) => t[part] === s[part]).length <= width, `${part} width`);
      if (order === 'out of order') for (let c = 1; c <= n; c++) assert.ok(slots.filter((s) => s.fetch <= c && s.retire > c).length <= window, 'window');
      assert.ok(n >= chain(code), 'never faster than its longest chain');
    }
    assert.ok(cycles['in order1'] <= cycles['one by one1']);
  }
});

test('out of order passes a slow load, and a longer memory guesses a pattern', async () => {
  const { schedule, guesses } = await load('schedule');
  const code = [
    { text: 'r1 = load A', to: 'r1', from: [], lat: 10 },
    { text: 'r2 = r1 + 1', to: 'r2', from: ['r1'], lat: 1 },
    ...Array.from({ length: 6 }, (_, i) => ({ text: `r${i + 3} = …`, to: `r${i + 3}`, from: [], lat: 3 })),
  ];
  const inOrder = schedule(code, { width: 2, order: 'in order' });
  const ooo = schedule(code, { width: 2, order: 'out of order', window: 16 });
  assert.ok(ooo.cycles < inOrder.cycles);
  assert.ok(ooo.slots[7].issue < ooo.slots[1].issue);
  const wrong = (kind, s, bits) => guesses(s, kind, bits).filter((g) => !g.right).length;
  const loop = '1110'.repeat(20);
  assert.equal(wrong('always', loop), 20);
  assert.equal(wrong('last time', loop), 39);
  assert.equal(wrong('two bits', loop), 20);
  assert.ok(wrong('history', loop, 3) <= 3);
});

test('two triangles that share an edge cover every pixel exactly once', async () => {
  const { cover } = await load('gpu');
  const roll = dice(11);
  for (let round = 0; round < 200; round++) {
    const at = () => [Math.floor(roll() * 17), Math.floor(roll() * 17)];
    const mid = [Math.floor(1 + roll() * 15), Math.floor(1 + roll() * 15)];
    const square = [[0, 0], [16, 0], [16, 16], [0, 16]];
    const seen = new Map();
    square.forEach((p, i) => {
      const tri = [p, square[(i + 1) % 4], mid];
      if (round % 2) tri.reverse();
      for (const px of cover(tri, 16, 16)) {
        const k = `${px.x},${px.y}`;
        seen.set(k, (seen.get(k) ?? 0) + 1);
        assert.ok(Math.abs(px.share[0] + px.share[1] + px.share[2] - 1) < 1e-9);
        const x = px.share.reduce((s, v, n) => s + v * tri[n][0], 0);
        assert.ok(Math.abs(x - px.x - 0.5) < 1e-9, 'the shares lead back to the pixel');
      }
    });
    assert.equal(seen.size, 256);
    assert.ok([...seen.values()].every((n) => n === 1));
    cover([at(), at(), at()], 16, 16);
  }
});

test('lanes in lockstep give the same results as one after another', async () => {
  const { lockstep } = await load('gpu');
  const program = [
    { text: 'y = x × 2', run: (l) => { l.y = l.x * 2; } },
    { text: 'if x is odd', when: (l) => l.x % 2 === 1, then: [{ text: 'y = y + 1', run: (l) => { l.y += 1; } }, { text: 'y = y × 3', run: (l) => { l.y *= 3; } }], other: [{ text: 'y = 0', run: (l) => { l.y = 0; } }] },
  ];
  const lanes = [1, 2, 3, 4, 5, 6, 7, 8].map((x) => ({ x }));
  const all = lockstep(program, lanes);
  const alone = lanes.map((l) => lockstep(program, [l]).beats.at(-1).lanes[0].y);
  assert.deepEqual(all.beats.at(-1).lanes.map((l) => l.y), alone);
  assert.equal(all.beats.length, 5);
  assert.equal(all.busy, (8 + 8 + 4 + 4 + 4) / 40);
  const agree = lockstep(program, [2, 4, 6].map((x) => ({ x })));
  assert.equal(agree.busy, 1);
});

test('the grid of multipliers gives the matrix product', async () => {
  const { systolic } = await load('gpu');
  const roll = dice(3);
  const make = (r, c) => Array.from({ length: r }, () => Array.from({ length: c }, () => Math.floor(roll() * 10)));
  for (let round = 0; round < 100; round++) {
    const [k, n, m] = [1, 2, 3].map(() => 1 + Math.floor(roll() * 4));
    const [X, W] = [make(k, n), make(n, m)];
    const { ticks, result } = systolic(X, W);
    assert.deepEqual(result, X.map((row) => W[0].map((_, j) => row.reduce((s, v, i) => s + v * W[i][j], 0))));
    assert.equal(ticks.length, k + n + m - 2);
  }
});

test('a read of core memory destroys a 1 and disturbs nothing else', async () => {
  const { readCore } = await load('memory');
  const plane = [[0, 1, 0], [1, 1, 0], [0, 0, 1]];
  const one = readCore(plane, 1, 1);
  assert.deepEqual([one.value, one.flipped, one.half.length], [1, true, 4]);
  assert.deepEqual(one.after, [[0, 1, 0], [1, 0, 0], [0, 0, 1]]);
  assert.equal(readCore(plane, 0, 0).flipped, false);
  assert.throws(() => readCore(plane, 3, 0));
});

test('caches always agree: a read gives the last value written', async () => {
  const { access, fresh } = await load('memory');
  const roll = dice(5);
  for (let round = 0; round < 200; round++) {
    let s = fresh(3, 9);
    let last = 9;
    for (let i = 0; i < 40; i++) {
      const core = Math.floor(roll() * 3);
      const write = roll() < 0.4 ? i : undefined;
      if (write !== undefined) last = write;
      const told = access(s, { core, write });
      assert.equal(told.value, last);
      s = told.after;
      const held = s.states.filter((x) => x !== 'I');
      if (held.some((x) => x === 'M' || x === 'E')) assert.equal(held.length, 1, s.states.join(''));
      s.states.forEach((x, n) => x !== 'I' && assert.equal(s.values[n], last));
      if (!s.states.includes('M')) assert.equal(s.memory, last);
    }
  }
});

test('the zoom: nine NAND gates add, and what the reader flips stays true', async () => {
  const { columns, wires, flip, GATES, DOOR_BIT, COUNT, MOST } = await load('../zoom/logic');
  for (const a of [0, 1]) for (const b of [0, 1]) for (const c of [0, 1]) {
    const w = wires(a, b, c);
    assert.equal(w.g8 + 2 * w.g9, a + b + c);
  }
  assert.equal(COUNT.adder, 2304);
  const roll = dice(9);
  for (let i = 0; i < 200; i++) {
    const s = { x: Math.floor(roll() * (MOST + 1)), y: Math.floor(roll() * (MOST + 1)) };
    assert.equal(columns(s).reduce((n, k, p) => n + k.sum * 2 ** p, 0), s.x + s.y);
    const old = columns(s)[DOOR_BIT];
    for (const [key, field] of [['a', 'a'], ['b', 'b'], ['c', 'carry']]) {
      const now = columns(flip(s, key))[DOOR_BIT];
      for (const f of ['a', 'b', 'carry']) assert.equal(now[f], f === field ? 1 - old[f] : old[f], `${key} changes only ${field}`);
    }
  }
  assert.equal(GATES.length, 9);
});

test('the zoom: every door has the shape of the next plate, nothing overlaps, and the wires follow the gates', async () => {
  const { STOPS, smaller, ROLES } = await load('../zoom/stops');
  const { GATES, length } = await load('../zoom/logic');
  const { live } = await load('../zoom/live');
  STOPS.forEach((s, i) => {
    assert.equal(new Set(s.parts.map((p) => p.id)).size, s.parts.length);
    const [W, D] = s.plate;
    for (const p of s.parts) {
      assert.ok(p.name && p.says && ROLES[p.role], `${s.id}/${p.id}`);
      assert.ok(Math.abs(p.x) + p.w / 2 <= W / 2 + 0.01 && Math.abs(p.z) + p.d / 2 <= D / 2 + 0.09, `${s.id}/${p.id} stands on its plate`);
      if (s.id === 'transistor') continue; // The gate lies round the fins.
      for (const q of s.parts) {
        const apart = Math.abs(p.x - q.x) >= (p.w + q.w) / 2 - 0.001 || Math.abs(p.z - q.z) >= (p.d + q.d) / 2 - 0.001 || p.y >= q.y + q.h - 0.001 || q.y >= p.y + p.h - 0.001;
        assert.ok(p === q || apart, `${s.id}: ${p.id} and ${q.id}`);
      }
    }
    for (const w of s.wires ?? []) {
      for (const [id, at] of [[w.sig, w.points[0]], [w.to, w.points.at(-1)]]) {
        const p = s.parts.find((q) => q.id === id);
        assert.ok(p && Math.abs(at[0] - p.x) <= p.w / 2 + 0.11 && Math.abs(at[1] - p.z) <= p.d / 2 + 0.21, `${s.id}: ${w.id} touches ${id}`);
      }
      w.points.slice(1).forEach((p, j) => assert.ok(p[0] === w.points[j][0] || p[1] === w.points[j][1], 'straight pieces'));
    }
    const state = live(s.id, { x: 25, y: 17 });
    if (state) for (const id of [...state.on, ...Object.keys(state.value)]) assert.ok(id === 'c' || s.parts.some((p) => p.id === id), `${s.id}: ${id}`);
    if (i === STOPS.length - 1) return assert.equal(s.door, undefined);
    const door = s.parts.find((p) => p.id === s.door);
    const next = STOPS[i + 1].plate;
    assert.ok(Math.abs(door.w / door.d / (next[0] / next[1]) - 1) < 0.01, `${s.id}: the door fits`);
    assert.ok(smaller(i) > 1);
  });
  const want = GATES.flatMap(([id, p, q]) => [`${p}-${id}`, `${q}-${id}`]).sort();
  assert.deepEqual(STOPS.find((s) => s.id === 'bit').wires.map((w) => w.id).sort(), want);
  assert.equal(length(0.3), '30 cm');
  assert.equal(length(4.2e-6), '4.2 µm');
});

test('the zoom: the camera lands where the next stop rests, and a point stays in place on the way', async () => {
  const { STOPS } = await load('../zoom/stops');
  const { REST, inner, onTheWay, outline, point, seen, area, holds } = await load('../zoom/camera');
  assert.equal(REST.length, STOPS.length);
  STOPS.slice(0, -1).forEach((s, i) => {
    const { at, scale } = inner(i);
    const [from, to] = [onTheWay(i, 0), onTheWay(i, 1)];
    assert.deepEqual(from.at.map((v) => +v.toFixed(9)), REST[i].at.map((v) => +v.toFixed(9)));
    REST[i + 1].at.forEach((v, k) => assert.ok(Math.abs(to.at[k] - (at[k] + scale * v)) < 1e-9, `${s.id}: target`));
    assert.ok(Math.abs(to.far - scale * REST[i + 1].far) < 1e-9);
    // The middle of the next plate: the same place in the last picture of the way and in the first of the stop.
    const [a, b] = [seen(to, at), seen(REST[i + 1], [0, 0, 0])];
    assert.ok(Math.hypot(a.x - b.x, a.y - b.y) < 1e-9, `${s.id}: no jump`);
  });
  // Every named part can be seen at its stop, and its outline holds its own middle.
  STOPS.forEach((s, i) => s.parts.filter((p) => !p.quiet).forEach((p) => {
    const open = i === 0 ? 1 : 0;
    const c = seen(REST[i], point(i, p, p.x, p.y + p.h / 2, p.z, open));
    assert.ok(Math.abs(c.x) < 1.34 && Math.abs(c.y) < 0.9, `${s.id}/${p.id} is in the picture (${c.x.toFixed(2)}, ${c.y.toFixed(2)})`);
    const o = outline(i, p, REST[i], open);
    assert.ok(area(o) > 0 && holds(o, c.x, c.y), `${s.id}/${p.id}`);
  }));
});

test("the programs of today's core take the cycles that the lessons name", async () => {
  const { schedule, chain } = await load('schedule');
  const { PROGRAMS, slowFirst, placeOf } = await load('programs');
  const run = (code, core) => schedule(code, core).cycles;
  const { free, mixed, chain: total } = PROGRAMS;
  assert.deepEqual([1, 2, 4].map((width) => run(free.code, { width, order: 'in order' })), [17, 12, 11]);
  assert.equal(run(free.code, { width: 1, order: 'one by one' }), 54);
  assert.equal(chain(free.code), 8);
  assert.deepEqual([1, 2, 4].map((width) => run(total.code, { width, order: 'in order' })), [16, 16, 16]);
  const slow = slowFirst(mixed.code, 16);
  assert.equal(run(slow, { width: 2, order: 'in order' }), 33);
  assert.equal(run(slow, { width: 2, order: 'out of order', window: 16 }), 24);
  // Every instruction goes through the core one way, and none is in two places.
  const way = ['ahead', 'icache', 'decode', 'window', 'unit', 'ready', 'left'];
  const { slots, cycles } = schedule(slow, { width: 2, order: 'out of order', window: 16 });
  slots.forEach((s, i) => {
    let at = 0;
    for (let c = 0; c <= cycles + 1; c++) {
      const p = placeOf(s, slow[i].unit, c);
      const now = way.indexOf(p === slow[i].unit ? 'unit' : p);
      assert.ok(now >= at, `${i} goes back from ${way[at]} to ${p}`);
      at = now;
    }
    assert.equal(at, way.length - 1);
  });
});

test('large and small cores: time, energy and nobody in two places', async () => {
  const { assign, PLANS, sums, spent, TASKS } = await load('cores');
  const of = (p) => sums(assign(TASKS, PLANS[p].kindOf));
  const round = (s) => [s.wait, Math.round(s.joule * 10) / 10];
  assert.deepEqual([round(of('large')), round(of('small')), round(of('mixed'))], [[4, 17], [8, 3.4], [4, 8.2]]);
  for (const p of Object.keys(PLANS)) {
    const runs = assign(TASKS, PLANS[p].kindOf);
    assert.ok(Math.abs(spent(runs, 1e6) - sums(runs).joule) < 1e-9);
    runs.forEach((a, i) => runs.slice(i + 1).forEach((b) => assert.ok(a.kind !== b.kind || a.core !== b.core || a.to <= b.from || b.to <= a.from)));
  }
});

test('equal places finish every picture no later than places of two kinds, and no job is lost', async () => {
  const { share } = await load('gpu');
  const roll = dice(15);
  const count = (run, kind) => run.flat().filter((w) => w === kind).length;
  for (let i = 0; i < 300; i++) {
    const frame = { corner: 1 + Math.floor(roll() * 120), pixel: Math.floor(roll() * 160) };
    const equal = share(frame, 16);
    const split = share(frame, 16, 4);
    for (const run of [equal, split]) assert.deepEqual([count(run, 'corner'), count(run, 'pixel')], [frame.corner, frame.pixel]);
    assert.ok(equal.length <= split.length, JSON.stringify(frame));
    // No place of the wrong kind ever takes a job, and nobody beats the plain count.
    for (const step of split) step.forEach((w, k) => assert.ok(w === null || (w === 'corner') === k < 4));
    assert.ok(equal.length >= Math.ceil((frame.corner + frame.pixel) / 16));
  }
  assert.deepEqual([share({ corner: 72, pixel: 40 }, 16, 4).length, share({ corner: 72, pixel: 40 }, 16).length], [19, 8]);
});

test('warps take turns: each runs its program in order, waits for its loads, and more warps never idle the lanes more', async () => {
  const { takeTurns } = await load('gpu');
  const program = [true, false, false, true, false, false].map((load, i) => ({ text: String(i), load }));
  let before = 0;
  for (let warps = 1; warps <= 12; warps++) {
    const beats = takeTurns(program, warps, 12);
    const seen = Array.from({ length: warps }, () => []);
    beats.forEach((b, c) => b.warp !== null && seen[b.warp].push([b.op, c]));
    for (const run of seen) {
      assert.deepEqual(run.map(([op]) => op), program.map((_, i) => i));
      run.forEach(([op, c], i) => assert.ok(!i || c - run[i - 1][1] >= (program[op - 1].load ? 13 : 1)));
    }
    const busy = beats.filter((b) => b.warp !== null).length / beats.length;
    assert.ok(busy >= before, `${warps} warps`);
    before = busy;
  }
});

test('the choice of the processor: small jobs stay on the CPU, large ones pay the way to the card', async () => {
  const { DOERS, timeOn } = await load('gpu');
  const first = (n, sums, by = 'total') => Object.keys(DOERS).reduce((a, b) => (timeOn(DOERS[b], n, sums)[by] < timeOn(DOERS[a], n, sums)[by] ? b : a));
  assert.equal(first(1e3, 1), 'cpu');
  assert.equal(first(1e8, 1e4), 'card');
  assert.equal(first(1e8, 1e4, 'joule'), 'npu');
  for (const d of Object.values(DOERS)) for (const n of [1e2, 1e5, 1e8]) {
    const t = timeOn(d, n, 100);
    assert.ok(Math.abs(t.total - (t.start + t.copy + t.work)) < 1e-12 && t.total < timeOn(d, n * 10, 100).total);
  }
});

test('a memory bank: an open row is quick, and no two reads use the wires at once', async () => {
  const { serve } = await import('../client/src/motion/computer/beyond/rules/storage.ts');
  const one = (...rows) => serve(rows.map((row) => ({ row }))).total;
  assert.deepEqual([one(2), one(2, 2), one(2, 3), one(2, 2, 2, 2, 2, 2, 2, 2), one(1, 5, 1, 5, 1, 5, 1, 5)], [40, 60, 100, 180, 460]);
  for (const n of [1, 2, 4, 8]) {
    const { commands } = serve(Array.from({ length: 24 }, (_, i) => ({ row: (i * 7) % 5, bank: i % n })));
    const bursts = commands.filter((c) => c.act === 'read').map((c) => c.to).sort((a, b) => a - b);
    bursts.slice(1).forEach((t, i) => assert.ok(t - bursts[i] >= 5, `${n} banks: two reads on the wires at ${t}`));
    for (let b = 0; b < n; b++) commands.filter((c) => c.bank === b).reduce((end, c) => { assert.ok(c.from >= end); return c.to; }, 0);
  }
});

test('a walk over a matrix visits each number once, and tiles save the lines that columns waste', async () => {
  const { walk } = await import('../client/src/motion/computer/beyond/rules/storage.ts');
  for (const n of [16, 32]) {
    const [rows, columns, tiles] = ['rows', 'columns', 'tiles'].map((o) => walk(n, o));
    for (const w of [rows, columns, tiles]) assert.equal(new Set(w.map((v) => v.row * n + v.col)).size, n * n);
    assert.deepEqual([rows, columns, tiles].map((w) => w.at(-1).fetches), [n * n / 8, n * n, n * n / 8]);
  }
});

test('an SSD loses no page, writes only on erased ones, and spreading saves the worst block', async () => {
  const { ssd } = await import('../client/src/motion/computer/beyond/rules/storage.ts');
  const ends = [false, true].map((spread) => {
    const log = ssd(12, 8, 72, 8, 160, spread);
    log.forEach((now, i) => {
      if (now.what !== 'move') assert.equal(now.pages.flat().filter((s) => s === 'valid').length, 72, `step ${i}`);
      if (i && now.page !== null) assert.equal(log[i - 1].pages[now.block][now.page], 'free', `step ${i} writes over a page`);
    });
    return log.at(-1);
  });
  assert.deepEqual(ends.map((e) => [e.asked, e.done, Math.max(...e.erased)]), [[160, 160, 7], [160, 224, 5]]);
});

test("today's computer: blocks exist, a missing one is replaced, and the chain breaks where a link is missing", async () => {
  const { APPS, BLOCKS, BOOT, CORES, FAULTS, SPECIAL, boot, worker } = await import('../client/src/motion/computer/beyond/rules/today.ts');
  const { SCENES } = await import('../client/src/motion/computer/beyond/kit/scenes.ts');
  const has = (scene) => new Set(SCENES[scene].parts.map((p) => p.id));
  for (const id of BLOCKS) assert.ok(has('whole').has(id), id);
  const none = new Set();
  const all = new Set(Object.keys(SPECIAL));
  for (const { hops } of Object.values(APPS)) for (const hop of hops) {
    for (const id of hop.at) assert.ok(has('whole').has(id), id);
    assert.deepEqual(worker(hop, none).at, hop.at);
    const { at, cores } = worker(hop, all);
    assert.equal(cores, Boolean(hop.by));
    if (cores) assert.ok(CORES.every((c) => at.includes(c)) && !at.some((b) => all.has(b) || b.startsWith('gpu')));
  }
  assert.equal(new Set(APPS.film.hops.flatMap((h) => worker(h, none).at).filter((b) => CORES.includes(b))).size, 1);
  for (const s of BOOT) for (const id of s.lit) assert.ok(has(s.scene).has(id), `${s.id}: ${id}`);
  const ends = Object.keys(FAULTS).map((f) => boot(f)).map((run) => [run.length, run.filter((r) => r.broken).length]);
  assert.deepEqual(ends, [[9, 0], [2, 1], [4, 1], [6, 1], [7, 1]]);
});

test("today's computer: the way of a letter fits what was measured, and the machines have the published numbers", async () => {
  const { keyWay, total, LINE_SHINE, MACHINES } = await import('../client/src/motion/computer/beyond/rules/today.ts');
  for (const [hertz, measured] of [[60, 80], [120, 60], [165, 50]]) assert.ok(Math.abs(total(keyWay(30, hertz, 7)) - measured) <= 4, `${hertz} Hz`);
  assert.equal(LINE_SHINE, 45_360);
  for (const m of Object.values(MACHINES)) assert.ok(m.memory / m.cores > 0.9 && m.memory / m.cores <= 4, m.name);
});

test("today's computer: the page lies on the screen of the rendered laptop, and every key has its own place", async () => {
  const { CORNERS, GLASS, LETTERS, PAGE, PIC, keyFace } = await import('../client/src/motion/computer/beyond/today/laptopGlass.ts');
  const m = GLASS.slice(9, -1).split(',').map(Number);
  [[0, 0], [PAGE.w, 0], [PAGE.w, PAGE.h], [0, PAGE.h]].forEach(([x, y], i) => {
    const w = m[3] * x + m[7] * y + m[15];
    const at = [(m[0] * x + m[4] * y + m[12]) / w, (m[1] * x + m[5] * y + m[13]) / w];
    at.forEach((v, k) => assert.ok(Math.abs(v - CORNERS[i][k]) < 0.5, `corner ${i}: ${at}`));
  });
  const middles = [...LETTERS].map((l) => keyFace(l).reduce(([a, b], [x, y]) => [a + x / 4, b + y / 4], [0, 0]));
  middles.forEach(([x, y], i) => {
    assert.ok(x > 0 && x < PIC.w && y > 0 && y < PIC.h);
    middles.slice(i + 1).forEach(([u, v]) => assert.ok(Math.hypot(x - u, y - v) > 20, LETTERS[i]));
  });
});

test('memory that fails: every single flip of every byte is repaired, and every pair of flips is noticed', async () => {
  const { PLACES, guard, inspect } = await load('safe');
  for (let byte = 0; byte < 256; byte++) {
    const word = guard(byte);
    assert.deepEqual([inspect(word).verdict, inspect(word).byte], ['good', byte]);
    for (let a = 0; a < PLACES; a++) {
      const one = word.map((b, p) => (p === a ? 1 - b : b));
      const found = inspect(one);
      assert.deepEqual([found.verdict, found.byte, found.spelled], ['repaired', byte, a]);
      for (let c = a + 1; c < PLACES; c++) assert.equal(inspect(one.map((b, p) => (p === c ? 1 - b : b))).verdict, 'noticed');
    }
  }
});

test('four drives as one: whatever is pulled out, the word is read right or not at all, exactly as each level promises', async () => {
  const { WORD, fullBay, insert, pull, readWord, room } = await load('safe');
  assert.deepEqual([0, 1, 5, 6].map(room), [16, 8, 12, 8]);
  for (const level of [0, 1, 5, 6]) for (let set = 0; set < 16; set++) {
    const out = [0, 1, 2, 3].filter((d) => (set >> d) & 1);
    let bay = fullBay();
    for (const d of out) bay = pull(level, bay, d);
    const word = readWord(level, bay);
    word.forEach((w, i) => assert.ok(w.byte === null || w.byte === WORD.charCodeAt(i), `RAID ${level}, ${out}`));
    const safe = level === 0 ? !out.length : level === 1 ? !(out.includes(0) && out.includes(1)) && !(out.includes(2) && out.includes(3)) : out.length <= level - 4;
    assert.equal(word.every((w) => w.byte !== null), safe, `RAID ${level} without ${out}`);
    for (const d of out) bay = insert(level, bay, d);
    // Filled again from the others, the drives are as good as new; what was lost stays lost.
    if (safe) assert.deepEqual(bay, fullBay());
    else assert.ok(readWord(level, bay).some((w) => w.byte === null));
  }
});

test('kinds of parallel: the best places for four pieces, and one way to memory against two', async () => {
  const { FAR, NEAR, classWork, needs, ports, ready } = await load('together');
  const all = Array.from({ length: 16 }, (_, k) => [0, 1, 2, 3].map((i) => (k >> i) & 1));
  const home = [0, 1, 2, 3].map(needs);
  assert.ok(all.every((h) => ready(h) >= ready(home)));
  assert.equal(ready([0, 0, 0, 0]), 2 * NEAR + 2 * FAR);
  for (const uses of all.map((h) => h.map(Boolean))) {
    // With one way in, no two uses share a cycle; with two, no two uses of the same way do.
    const [one, two] = [ports(uses, false), ports(uses, true)];
    assert.equal(new Set(one.jobs.map((j) => j.from)).size, one.jobs.length);
    assert.equal(one.cycles, uses.length + uses.filter(Boolean).length);
    assert.equal(two.cycles, uses.length + (uses.at(-1) ? 1 : 0));
  }
  assert.deepEqual(['SISD', 'SIMD', 'MIMD', 'MISD'].map((k) => new Set(classWork(k).filter((w) => w.beat === 0).map((w) => w.on)).size), [1, 4, 4, 1]);
});
