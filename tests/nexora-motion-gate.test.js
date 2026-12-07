'use strict';
/*
  Every GATE solution animation drawn by Nexora Motion (adapt/gate.ts): each
  solution's step frames are converted (equations and code stay text) and
  laid out at a wide and a phone width. No two blocks overlap, and no arrow
  passes through a block it does not connect (round states are tested as
  circles, not their bounding boxes).
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const src = (rel) => import(pathToFileURL(path.join(__dirname, '..', 'client', 'src', rel)).href);
const DIR = path.join(__dirname, '..', 'src', 'gate', 'solutions');

function crosses(pts, r, round, k = 2) {
  const cx = r.x + r.w / 2, cy = r.y + r.h / 2, rx = r.w / 2 - k, ry = r.h / 2 - k;
  for (let j = 1; j < pts.length; j++)
    for (let s = 0; s <= 20; s++) {
      const t = s / 20;
      const x = pts[j - 1][0] + (pts[j][0] - pts[j - 1][0]) * t;
      const y = pts[j - 1][1] + (pts[j][1] - pts[j - 1][1]) * t;
      if (round ? ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1 : x > r.x + k && x < r.x + r.w - k && y > r.y + k && y < r.y + r.h - k) return true;
    }
  return false;
}

test('every GATE solution animation: converts, and clean geometry at 760 px and 330 px', async () => {
  const [L, C, G, E] = await Promise.all([src('motion/layout.ts'), src('motion/choreo.ts'), src('motion/adapt/gate.ts'), src('gate/solution/engine.ts')]);
  const problems = [];
  let solutions = 0;
  for (const file of fs.readdirSync(DIR).filter((f) => f.endsWith('.json'))) {
    const { solutions: sols = {} } = JSON.parse(fs.readFileSync(path.join(DIR, file), 'utf8'));
    for (const [qid, sol] of Object.entries(sols)) {
      const frames = E.stepFrames(sol).filter((f) => f && G.gateDrawable(f));
      if (!frames.length) continue;
      solutions++;
      const mf = frames.map((f) => G.gateFrame(f));
      assert.ok(mf.every(Boolean), `${qid}: a drawable frame did not convert`);
      const met = L.measureFrames(mf);
      for (const width of [760, 330])
        mf.forEach((f, i) => {
          const lay = L.layoutFrame(f, met, width);
          const bl = Object.values(lay.blocks);
          for (let x = 0; x < bl.length; x++)
            for (let y = x + 1; y < bl.length; y++) {
              const p = bl[x], q = bl[y];
              if (p.x < q.x + q.w - 0.5 && q.x < p.x + p.w - 0.5 && p.y < q.y + q.h - 0.5 && q.y < p.y + p.h - 0.5) problems.push(`${qid} step ${i} @${width}: ${p.id} overlaps ${q.id}`);
            }
          for (const w of C.routeWires(f, C.wiresOf(f), lay.blocks)) {
            if (w.over) continue;
            for (const r of bl) if (r.id !== w.from && r.id !== w.to && crosses(w.path.pts, r, f.blocks[r.id].shape === 'circle')) problems.push(`${qid} step ${i} @${width}: ${w.id} passes through ${r.id}`);
          }
        });
    }
  }
  assert.ok(solutions >= 900, `only ${solutions} animated solutions found`);
  assert.deepEqual(problems.slice(0, 20), []);
});
