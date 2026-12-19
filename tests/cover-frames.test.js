// The "Life" profile cover (client/src/components/profile/coverFrames.ts):
// Conway's rules, and the same board for the same username.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

let F;
test.before(async () => {
  F = await import(path.join(__dirname, '..', 'client', 'src', 'components', 'profile', 'coverFrames.ts'));
});
const seeds = [1, 7, 42, 2026, 99991];

test('Game of Life: a blinker blinks, a block stays, a glider moves', () => {
  const W = 6, H = 6;
  const board = (cells) => { const g = new Uint8Array(W * H); for (const [x, y] of cells) g[y * W + x] = 1; return g; };
  const live = (g) => [...g].map((v, i) => (v ? [i % W, Math.floor(i / W)] : null)).filter(Boolean).map(String).sort();
  assert.deepEqual(live(F.lifeStep(board([[1, 2], [2, 2], [3, 2]]), W, H)), [[2, 1], [2, 2], [2, 3]].map(String).sort());
  const block = board([[1, 1], [2, 1], [1, 2], [2, 2]]);
  assert.deepEqual(live(F.lifeStep(block, W, H)), live(block));
  let g = board([[1, 0], [2, 1], [0, 2], [1, 2], [2, 2]]);
  for (let i = 0; i < 4; i++) g = F.lifeStep(g, W, H);
  assert.deepEqual(live(g), [[2, 1], [3, 2], [1, 3], [2, 3], [3, 3]].map(String).sort(), 'one cell down and right after 4');
});

test('Life: the same username always starts on the same board', () => {
  const a = F.lifeSeed(F.seedOf('asha'), 64, 16);
  const b = F.lifeSeed(F.seedOf('asha'), 64, 16);
  const c = F.lifeSeed(F.seedOf('ravi'), 64, 16);
  assert.deepEqual(a, b);
  assert.notDeepEqual(a, c);
  const alive = a.reduce((s, v) => s + v, 0);
  assert.ok(alive > 200 && alive < 420, `about 30% alive (${alive})`);
});

// The illustrated covers (client/src/components/profile/coverArt.ts): the same
// username always draws the same scene, different names draw different ones,
// and nothing is placed off the 800 × 200 canvas.
test('cover scenes: seeded, varied and on the canvas', async () => {
  const A = await import(path.join(__dirname, '..', 'client', 'src', 'components', 'profile', 'coverArt.ts'));
  const scenes = ['dusk', 'ocean', 'skyline', 'forest', 'sakura', 'desert', 'teaHills', 'warli', 'cosmos', 'himalaya', 'backwaters', 'balloons', 'lotus', 'lighthouse', 'reef', 'aurora'];
  for (const name of scenes) {
    const a = JSON.stringify(A[name]('asha'));
    assert.equal(a, JSON.stringify(A[name]('asha')), `${name}: same name, same scene`);
    assert.notEqual(a, JSON.stringify(A[name]('ravi')), `${name}: different names differ`);
    assert.ok(!/NaN|undefined|Infinity/.test(a), `${name}: no broken numbers`);
  }
  // Ridges scroll by half their width, so the two halves must match (seamless loop).
  const nums = (d) => d.match(/-?\d+(\.\d+)?/g).map(Number);
  for (let s = 1; s < 6; s++) {
    const r = F.rng(s);
    const p = nums(A.ridge(r, 120, 30, 200, 0.3));
    const ys = p.filter((_, i) => i % 2 === 1).slice(1, -1);
    const half = (ys.length - 1) / 2;
    for (let i = 0; i < half; i += 7) assert.ok(Math.abs(ys[i] - ys[i + half]) < 0.2, 'ridge halves match');
  }
  for (const s of A.cosmos('asha').stars) assert.ok(s.x >= 0 && s.x <= 800 && s.y >= 0 && s.y <= 200);
});

// The "Ideas" covers (client/src/components/profile/coverIdeas.ts): seeded,
// true to their idea, and on the 800 × 200 canvas.
test('ideas covers: seeded, true to the idea and on the canvas', async () => {
  const I = await import(path.join(__dirname, '..', 'client', 'src', 'components', 'profile', 'coverIdeas.ts'));
  const names = ['asha', 'ravi', 'vowner', 'x', 'a_very_long_username_2026'];
  const on = (x, y, what) => assert.ok(x >= -1 && x <= I.W + 1 && y >= -1 && y <= I.H + 1, `${what} at ${x},${y}`);
  for (const n of names) {
    for (const id of I.IDEA_IDS) assert.deepEqual(I[id](n), I[id](n), `${id} is the same for ${n}`);
    assert.ok(I.IDEA_IDS.includes(I.autoIdea(n)));

    // Network: lit nodes are exactly a breadth-first search, levels one apart along lit edges.
    const g = I.network(n);
    for (const v of g.nodes) on(v.x, v.y, 'node');
    assert.equal(g.nodes.filter((v) => v.d === 0).length, 1);
    for (const e of g.edges) if (e.lit) assert.equal(Math.abs(g.nodes[e.a].d - g.nodes[e.b].d), 1);
    for (const v of g.nodes) if (v.d > 0) assert.ok(g.edges.some((e) => (e.a === g.nodes.indexOf(v) || e.b === g.nodes.indexOf(v)) && g.nodes[e.a === g.nodes.indexOf(v) ? e.b : e.a].d === v.d - 1), 'every lit node has a parent');

    // Branches: the lit nodes form one path from the root to a leaf.
    const t = I.branches(n);
    const lit = t.nodes.filter((v) => v.on).sort((a, b) => a.level - b.level);
    lit.forEach((v, i) => assert.equal(v.level, i));
    for (let i = 1; i < lit.length; i++) assert.equal(lit[i].id >> 1, lit[i - 1].id);
    const last = lit[lit.length - 1];
    assert.ok(!t.nodes.some((v) => v.id >> 1 === last.id), 'the path ends at a leaf');
    for (const v of t.nodes) on(v.x, v.y, 'tree node');

    // Sorting: the sorted part is in order.
    const s = I.sorting(n);
    const head = s.bars.slice(0, s.done).map((b) => b.h);
    assert.deepEqual(head, [...head].sort((a, b) => a - b));
    for (const b of s.bars) on(b.x + b.w, b.y, 'bar');

    // Paths: one monotone path from the top-left cell to the bottom-right one.
    const p = I.paths(n);
    const steps = p.cells.filter((c) => c.k >= 0).sort((a, b) => a.k - b.k);
    assert.equal(steps.length, p.length);
    for (let i = 1; i < steps.length; i++) {
      const dx = steps[i].x - steps[i - 1].x, dy = steps[i].y - steps[i - 1].y;
      assert.ok((dx > 0 && dy === 0) || (dx === 0 && dy > 0), 'right or down');
    }
    for (const c of p.cells) on(c.x + c.size, c.y + c.size, 'cell');

    // Bits: each column is the next number in binary.
    const b = I.bits(n);
    const cols = new Map();
    for (const x of b.tiles) cols.set(x.c, (cols.get(x.c) ?? '') + (x.on ? '1' : '0'));
    for (const [c, word] of cols) assert.equal(parseInt(word, 2), (b.start + c) % 16);
    for (const x of b.tiles) on(x.x + x.size, x.y + x.size, 'bit');
  }
  assert.ok(new Set(names.map(I.autoIdea)).size > 1, 'different names get different covers');
});
