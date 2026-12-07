'use strict';
/*
  Every DSA lesson animation drawn by Nexora Motion (adapt/trace.ts): each
  algorithm runs on its default input, every frame is converted, laid out at
  a wide and a phone width, and checked: no two blocks overlap, and no arrow
  passes through a block it does not connect (a long move across a table may
  be drawn over the cells on purpose; it is marked `over`).
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { loadAlgorithms, defaults } = require('./helpers/dsa-algorithms.js');

const load = (rel) => import(pathToFileURL(path.join(__dirname, '..', 'client', 'src', 'motion', rel)).href);

function crosses(pts, r, k = 2) {
  const x0 = r.x + k, x1 = r.x + r.w - k, y0 = r.y + k, y1 = r.y + r.h - k;
  if (x1 <= x0 || y1 <= y0) return false;
  for (let j = 1; j < pts.length; j++)
    for (let s = 0; s <= 20; s++) {
      const t = s / 20;
      const x = pts[j - 1][0] + (pts[j][0] - pts[j - 1][0]) * t;
      const y = pts[j - 1][1] + (pts[j][1] - pts[j - 1][1]) * t;
      if (x > x0 && x < x1 && y > y0 && y < y1) return true;
    }
  return false;
}

test('every DSA lesson animation: clean geometry at 760 px and 330 px', async () => {
  const [L, C, T] = await Promise.all([load('layout.ts'), load('choreo.ts'), load('adapt/trace.ts')]);
  const algos = await loadAlgorithms();
  assert.ok(algos.length >= 150, `only ${algos.length} algorithms found`);
  const problems = [];
  let over = 0;
  let wires = 0;
  for (const a of algos) {
    const mf = T.traceFrames(a.run(defaults(a)));
    const met = L.measureFrames(mf);
    for (const width of [760, 330])
      mf.forEach((f, i) => {
        const lay = L.layoutFrame(f, met, width);
        const bl = Object.values(lay.blocks);
        for (let x = 0; x < bl.length; x++)
          for (let y = x + 1; y < bl.length; y++) {
            const p = bl[x], q = bl[y];
            if (p.x < q.x + q.w && q.x < p.x + p.w && p.y < q.y + q.h && q.y < p.y + p.h) problems.push(`${a.id} step ${i} @${width}: ${p.id} overlaps ${q.id}`);
          }
        for (const w of C.routeWires(f, C.wiresOf(f), lay.blocks)) {
          wires++;
          if (w.over) {
            over++;
            continue;
          }
          for (const r of bl) if (r.id !== w.from && r.id !== w.to && crosses(w.path.pts, r)) problems.push(`${a.id} step ${i} @${width}: ${w.id} passes through ${r.id}`);
        }
      });
  }
  assert.deepEqual(problems.slice(0, 20), []);
  // Arcs over cells are the exception, not the rule.
  assert.ok(over <= wires * 0.02, `${over} of ${wires} arrows drawn over cells`);
});
