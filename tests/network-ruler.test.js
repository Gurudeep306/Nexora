'use strict';
/* The number ruler (client/src/motion/network/panels/ruler.ts): cells, windows and edges stand at their numbers at every width, for bytes and for frames that come round. */
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const load = (rel) => import(pathToFileURL(path.join(__dirname, '..', 'client', 'src', 'motion', rel)).href);
const WIDTHS = [238, 292, 328, 640, 880];
let U, L;
test.before(async () => { [U, L] = await Promise.all([load('network/panels/ruler.ts'), load('layout.ts')]); });

const over = (a, b, k = 0.5) => a.x + k < b.x + b.w && b.x + k < a.x + a.w && a.y + k < b.y + b.h && b.y + k < a.y + a.h;
const box = (t) => { const w = L.textWidth(t.text, t.size, t.mono, t.mono ? 600 : 500); return { id: t.id, x: t.anchor === 'middle' ? t.x - w / 2 : t.x, y: t.y - 9, w, h: 11 }; };

/** A made-up run of a sender: ACKs, sendings and windows of every size, one of them closed. */
function run(count, step, mod, seed) {
  let x = seed;
  const rnd = (n) => (x = (x * 1103515245 + 12345) % 2147483648) % n;
  const from = mod ? 0 : 5001;
  const range = { from, to: from + count * step, step, mod, numbers: !mod };
  const steps = [], says = [];
  let a = 0, n = 0;
  for (let k = 0; k < 12; k++) {
    a += rnd(n - a + 1);
    const w = k === 5 ? 0 : 1 + rnd(8);
    n = Math.max(n, Math.min(count, a + w, n + rnd(5)));
    const at = (i) => from + i * step;
    steps.push(U.sender(range, { id: 's', acked: at(a), next: at(n), limit: at(a + w), window: `window ${w * step}` }));
    says.push({ acked: at(a), next: at(n), limit: at(Math.min(count, a + w)) });
  }
  return { steps, says, from };
}

test('every edge, window and cell stands at its number, and nothing else moves', () => {
  for (const [count, step, mod] of [[10, 1000], [40, 1000], [12, 1, 8], [30, 1, 16], [7, 1460]])
    for (let seed = 1; seed <= 12; seed++) {
      const { steps, says, from } = run(count, step, mod, seed);
      for (const p of steps) assert.deepEqual(U.rulerProblems(p), []);
      for (const w of WIDTHS) {
        const lay = U.layout(steps, w);
        assert.ok(lay.w <= w && lay.need <= w, `${count}x${step} at ${w}px takes ${lay.w}, needs ${lay.need}`);
        const spots = (items) => JSON.stringify(items.filter((i) => i.shape === 'cell').map((c) => [c.id, c.x, c.y, c.w]));
        lay.steps.forEach((items, i) => {
          const where = `${count}x${step} seed ${seed} step ${i} at ${w}px`;
          assert.equal(spots(items), spots(lay.steps[0]), `${where}: a cell moved`);
          assert.equal(new Set(items.map((k) => k.id)).size, items.length, `${where}: an id twice`);
          const get = (id) => items.find((k) => k.id === id);
          const cell = (v) => get(`c${v}`);
          const before = (v) => { const c = cell(v - step); return c.x + c.w; };
          const { acked, next, limit } = says[i];
          const near = (p, q, what) => assert.ok(Math.abs(p - q) < 0.01, `${where}: ${what} at ${p}, not ${q}`);
          for (const [name, v] of [['acked', acked], ['next', next]]) near(get(`${name}-line`).x, cell(v) ? cell(v).x : before(v), name);
          if (limit > from) near(get('limit-line').x, limit === acked && cell(limit) && get('limit-line').x !== before(limit) ? cell(limit).x : before(limit), 'limit');
          // The window's pieces cover exactly the cells between acked and limit.
          const pieces = items.filter((k) => k.shape === 'window');
          const covered = items.filter((k) => k.shape === 'cell' && pieces.some((z) => k.y - z.y > 0 && k.y - z.y < 40 && k.x >= z.x - 0.01 && k.x + k.w <= z.x + z.w + 0.01)).map((k) => k.id);
          const want = [];
          for (let v = acked; v < limit; v += step) want.push(`c${v}`);
          assert.deepEqual(covered.sort(), want.sort(), `${where}: window`);
          // No text leaves the panel, stands on another text, or is crossed by an edge's line.
          const texts = items.filter((k) => k.shape === 'text').map(box);
          for (const t of texts) assert.ok(t.x >= -0.5 && t.x + t.w <= lay.w + 0.5 && t.y >= 0 && t.y + t.h <= lay.h, `${where}: ${t.id} leaves the panel`);
          for (let p = 0; p < texts.length; p++) for (let q = p + 1; q < texts.length; q++) assert.ok(!over(texts[p], texts[q]), `${where}: ${texts[p].id} on ${texts[q].id}`);
          for (const e of items.filter((k) => k.shape === 'line')) {
            assert.ok(e.parts.length, `${where}: ${e.id} is not drawn`);
            for (const [y0, y1] of e.parts) for (const t of texts) assert.ok(!over({ x: e.x - 0.5, y: y0, w: 1, h: y1 - y0 }, t, 0), `${where}: ${e.id} runs through ${t.id}`);
          }
        });
      }
    }
});

test('rulers with one range line up, numbers come round, and uneven stretches are to scale', () => {
  const range = { from: 0, to: 12, mod: 8, numbers: false };
  const a = U.sender(range, { id: 'a', acked: 1, next: 5, limit: 5, tones: { 1: 'now', 2: 'done', 3: 'done' } });
  const b = U.receiver(range, { id: 'b', expects: 1, limit: 5, kept: [2, 3] });
  assert.deepEqual(a.cells.map((c) => c.tone ?? (c.out ? 'out' : 'free')), ['done', 'now', 'done', 'done', 'seen', ...Array(7).fill('out')]);
  assert.deepEqual(b.cells.map((c) => c.tone ?? (c.out ? 'out' : 'free')), ['done', 'free', 'seen', 'seen', 'free', ...Array(7).fill('out')]);
  assert.deepEqual(a.cells.slice(7, 10).map((c) => c.name), ['7', '0', '1']);
  for (const w of WIDTHS) {
    const [p, q] = [a, b].map((r) => U.layout([r], w).steps[0].filter((i) => i.shape === 'cell').map((c) => [c.x, c.w]));
    assert.deepEqual(p, q);
  }
  const u = { kind: 'ruler', id: 'u', from: 1001, to: 4001, step: 3000, cells: [{ id: 'A', from: 1001, to: 1701 }, { id: 'B', from: 1701, to: 3701 }, { id: 'C', from: 3701, to: 4001 }] };
  const items = U.layout([u], 640).steps[0];
  const [x, y, z] = items.filter((i) => i.shape === 'cell').map((c) => c.w);
  assert.ok(Math.abs(y / x - 20 / 7) < 1e-6 && Math.abs(x / z - 7 / 3) < 1e-6);
  assert.deepEqual(items.filter((i) => i.shape === 'text').map((t) => t.text).sort(), ['1001', '1701', '3701', '4001']);
});

test('a window that shrinks frees nothing, and mistakes are named', () => {
  const p = U.sender({ from: 0, to: 10 }, { id: 's', acked: 2, next: 6, limit: 4 });
  assert.deepEqual(p.cells.map((c) => c.tone ?? (c.out ? 'out' : 'free')), ['done', 'done', ...Array(4).fill('seen'), ...Array(4).fill('out')]);
  assert.throws(() => U.sender({ from: 0, to: 10 }, { id: 's', acked: 5, next: 4, limit: 9 }), /before 5 is acknowledged/);
  const bad = { kind: 'ruler', id: 'r', from: 0, to: 4, step: 2, cells: [{ id: 'a', from: 1, to: 3 }, { id: 'b', from: 2, to: 4 }, { id: 'c', from: 4, to: 6 }], edges: [{ id: 'e', name: 'e', at: 9 }] };
  assert.deepEqual(U.rulerProblems(bad).map((t) => t.replace(/^r: /, '')), ['1 to 3 crosses a step of 2; a row could end inside it', '2 is covered twice', 'no stretch 4 to 6', 'edge e is not on the ruler']);
});
