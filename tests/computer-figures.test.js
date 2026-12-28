'use strict';
// Computer Organisation figures (docs/ui/computer-figures.md): every figure is sound for everything it offers, stands
// inside its stage at every width, and moves without a jump from step to step.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const dir = path.join(root, 'content/gate-notes/coa/machines');
const load = (f) => import(pathToFileURL(path.join(root, 'client/src/motion', f)).href);
const files = () => fs.readdirSync(dir).map((f) => [f.replace('.json', ''), JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))]).filter(([, v]) => v.kind === 'computer');

/** The box of an item, near enough for "is it on the stage"; null for what has no box of its own. */
const box = (it) => {
  if (['rect', 'tex', 'window'].includes(it.k)) return [it.x, it.y, it.x + it.w, it.y + it.h];
  if (it.k === 'part') return [it.x - 26, it.y - 20, it.x + 26, it.y + 20];
  if (it.k === 'point') return [it.x - 5, it.y - 5, it.x + 5, it.y + 5];
  if (it.k === 'path') {
    const n = it.d.match(/-?\d+(\.\d+)?/g).map(Number);
    const [x, y] = [n.filter((_, i) => i % 2 === 0), n.filter((_, i) => i % 2)];
    return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)];
  }
  return null;
};

test('every figure and every scene is sound for everything it offers', async () => {
  const [{ computerProblems }, { withScenes }] = await Promise.all(['computer/spec.ts', 'network/spec.ts'].map(load));
  const all = new Map(files());
  assert.ok(all.size);
  for (const [name, spec] of all) {
    assert.deepEqual(computerProblems(spec), [], name);
    assert.deepEqual(withScenes(spec, (n) => all.get(n)).problems, [], name);
  }
});

// The words of a failure are made only when one happens: these checks run for every shape in every frame.
const ok = (fine, say) => { if (!fine) assert.fail(say()); };

test('nothing leaves the stage, no two things share an id, and every move is smooth', async () => {
  const [C, S, V, P, L, B] = await Promise.all(['computer/spec.ts', 'network/spec.ts', 'compiler/view.ts', 'network/picture.ts', 'network/panels/index.ts', 'network/between.ts'].map(load));
  for (const [name, spec] of files()) {
    if (!spec.view) continue;
    const view = S.viewIn(C.MODULES, spec.view), data = spec.data ?? {};
    if (!view.make) continue;
    for (const input of V.offered(view.controls?.(data) ?? [])) {
      const run = view.make(data, input);
      if (!P.isNet(run)) continue;
      for (const w of [spec.wide ? S.PHONE_WIDE : S.PHONE, 640, 860]) {
        const lay = L.layoutNet(run.panels, w);
        const at = (i) => `${name} ${JSON.stringify(input)} at ${w} px, step ${i + 1}`;
        lay.steps.forEach((items, i) => {
          ok(new Set(items.map((x) => x.id)).size === items.length, () => `${at(i)}: an id is used twice: ${items.map((x) => x.id).find((x, k, a) => a.indexOf(x) !== k)}`);
          ok(items.length <= 320, () => `${at(i)}: ${items.length} shapes`);
          for (const it of items) {
            const b = box(it);
            // Only the empty rim of a circuit board (RIM, 0.6 of a 10 px unit) may be cut off at the sides.
            const side = it.id.endsWith('.bench') ? 6.1 : 3;
            ok(!b || (b.every(Number.isFinite) && b[0] >= -side && b[1] >= -3 && b[2] <= w * 1.09 + side && b[3] <= lay.h + 4), () => `${at(i)}: ${it.id} is off the stage: ${b}`);
          }
          if (!i) return;
          const move = B.change(lay.steps[i - 1], items);
          ok(move.ms <= 2200, () => `${at(i)}: takes ${move.ms} ms`);
          // Starts at the old picture, ends at the new one.
          const [first, last] = [move.at(0), move.at(move.ms)];
          const [was, will] = [B.still(lay.steps[i - 1]), B.still(items)];
          for (const [id, p] of will) for (const k of ['x', 'y', 'w', 'h', 'o']) if (p[k] !== undefined) ok(Math.abs(last.get(id)[k] - p[k]) < 0.2, () => `${at(i)}: ${id} ends at the wrong ${k}`);
          for (const [id, p] of was) if (first.get(id)?.o === 1) ok(Math.hypot(first.get(id).x - p.x, first.get(id).y - p.y) < 0.2, () => `${at(i)}: ${id} jumps when the step begins`);
          // One frame of a 60 Hz screen never carries a visible thing further than this.
          let old = first;
          for (let ms = 16; ms <= move.ms; ms += 16) {
            const now = move.at(ms);
            for (const [id, p] of now) {
              const q = old.get(id);
              if (p.o > 0.3 && q.o > 0.3) ok(Math.hypot(p.x - q.x, p.y - q.y) < 40, () => `${at(i)}: ${id} jumps ${Math.round(Math.hypot(p.x - q.x, p.y - q.y))} px at ${ms} ms`);
            }
            old = now;
          }
        });
      }
    }
  }
});

test('what a board must not do is refused', async () => {
  const [S, P] = await Promise.all(['network/spec.ts', 'computer/picture.ts', 'computer/spec.ts'].map(load));
  const wide = { cols: 20, rows: 10, parts: [{ id: 'a', shape: 'box', at: [0, 0, 6, 3], name: 'A' }, { id: 'b', shape: 'box', at: [12, 0, 6, 3], name: 'B' }], wires: [{ id: 'ab', pts: [[6, 1.5], [12, 1.5]] }, { id: 'far', pts: [[0, 9], [6, 9]] }] };
  const said = (more, drawing = wide) => { const c = P.computer('x'); c.step('Title', 'Why.', [{ id: 'p', kind: 'board', wide: drawing, ...more }]); return S.runProblems(c.done(), S.PHONE).join('\n'); };
  assert.equal(said({ values: { a: '1' }, tones: { a: 'now' } }), '');
  assert.match(said({ values: { z: '1' } }), /has no “z”/);
  assert.match(said({ values: { a: 'a very long value' } }), /cut short/);
  assert.match(said({ tokens: [{ id: 't', name: '1', via: ['ab', 'far'] }] }), /jumps before/);
  assert.match(said({}, { ...wide, parts: [{ id: 'a', shape: 'box', at: [18, 0, 6, 3] }] }), /outside/);
  assert.match(said({}, { ...wide, cols: 60 }), /px wide/);
});

test('live circuits: every gate and every setting of the switches gives the right answer', async () => {
  const L = await load('computer/views/logic.ts');
  const truth = { and: '0001', or: '0111', xor: '0110', nand: '1110', nor: '1000', xnor: '1001' };
  for (const [g, t] of Object.entries(truth)) for (let i = 0; i < 4; i++) assert.equal(L.gate(g, [i >> 1, i & 1]), Number(t[i]), g);
  assert.equal(L.gate('and', [0, 'x']), 0);
  assert.equal(L.gate('or', [0, 'x']), 'x');
  const fig = (n) => JSON.parse(fs.readFileSync(path.join(dir, `${n}.json`), 'utf8')).data;
  for (const [A, B] of [[0, 0], [0, 1], [1, 0], [1, 1]]) {
    const { value } = L.solve(fig('coa-00-half-adder'), { A: String(A), B: String(B) });
    assert.equal(value.get('C') * 2 + value.get('S'), A + B);
  }
  for (const A of [0, 1]) assert.equal(L.solve(fig('coa-00-inverter'), { A: String(A) }).value.get('Y'), 1 - A);
});
