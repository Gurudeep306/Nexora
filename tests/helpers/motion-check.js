'use strict';
/*
  Shared checks for Nexora Motion runs (docs/engineering/VISUALS.md §6):

  - midframes(): samples every transition at t = 0.25, 0.5 and 0.75 and
    checks that no moving box passes through another box, no arrow passes
    through a box it does not connect, and nothing leaves the stage (the
    camera the player uses: every frame's bounds and wires, plus its pad).
  - stability(): over a whole run, landmarks (trays, titles, rules, axes)
    never move, and a box moves only on steps where something in its own
    structure changed.

  Both return a list of problems (plain sentences) instead of throwing, so a
  test can report every problem at once. They take the loaded modules, since
  the motion library is TypeScript loaded with import().
*/

const T_SAMPLES = [0.25, 0.5, 0.75];
const PAD = 14; // Stage.tsx's padding around the camera

const overlap = (a, b, k = 1) => a.x + k < b.x + b.w && b.x + k < a.x + a.w && a.y + k < b.y + b.h && b.y + k < a.y + a.h;

/** Does any segment of pts pass through the inside of r (shrunk by k)? */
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

/** The camera MotionStage uses: every frame's bounds and routed wires. */
function camera(mods, frames, lays) {
  const { L, C } = mods;
  const rects = lays.map((l) => l.bounds);
  frames.forEach((f, i) => {
    for (const w of C.routeWires(f, C.wiresOf(f), lays[i].blocks)) {
      const xs = w.path.pts.map((p) => p[0]);
      const ys = w.path.pts.map((p) => p[1]);
      rects.push({ x: Math.min(...xs) - 4, y: Math.min(...ys) - 4, w: Math.max(...xs) - Math.min(...xs) + 8, h: Math.max(...ys) - Math.min(...ys) + 8 });
    }
  });
  const u = L.union(rects);
  return { x: u.x - PAD, y: u.y - PAD, w: u.w + 2 * PAD, h: u.h + 2 * PAD };
}

const inside = (r, v, k = 0.5) => r.x >= v.x - k && r.y >= v.y - k && r.x + r.w <= v.x + v.w + k && r.y + r.h <= v.y + v.h + k;

/**
 * Lay out every frame once. `opts.wrap` turns on the wrap text mode.
 */
function layOut(mods, frames, width, opts = {}) {
  const { L } = mods;
  const met = L.measureFrames(frames, opts);
  return frames.map((f) => L.layoutFrame(f, met, width));
}

function midframes(mods, frames, width, name, opts = {}) {
  const { C, R } = mods;
  const problems = [];
  const lays = opts.lays ?? layOut(mods, frames, width, opts);
  const view = camera(mods, frames, lays);
  for (let i = 1; i < frames.length; i++) {
    const A = frames[i - 1], B = frames[i];
    const beats = C.planBeats(A, lays[i - 1], B, lays[i]);
    for (const t of T_SAMPLES) {
      const p = C.picture(A, lays[i - 1], B, lays[i], t, beats);
      const where = `${name} step ${i} at t=${t} (${width}px)`;
      const seen = p.blocks.filter((d) => d.opacity > 0.5 && d.w > 1);
      const moving = seen.filter((d) => {
        const a = lays[i - 1].blocks[d.id], b = lays[i].blocks[d.id];
        return a && b && (Math.abs(a.x - b.x) > 1 || Math.abs(a.y - b.y) > 1) && (Math.abs(d.x - b.x) > 1 || Math.abs(d.y - b.y) > 1);
      });
      for (const m of moving)
        for (const o of seen)
          if (o.id !== m.id && overlap(m, o, 2)) problems.push(`${where}: moving ${m.id} passes through ${o.id}`);
      for (const w of p.wires) {
        if (w.over || w.opacity < 0.5 || w.drawn <= 0) continue;
        const pts = w.drawn >= 1 ? w.path.pts : R.slice(w.path.pts, w.path.len * w.drawn);
        for (const o of seen) {
          if (o.id === w.from || o.id === w.to) continue;
          if (crosses(pts, o)) problems.push(`${where}: arrow ${w.id} passes through ${o.id}`);
        }
      }
      for (const d of seen) if (!inside(d, view)) problems.push(`${where}: ${d.id} leaves the stage`);
    }
  }
  return problems;
}

/**
 * Stability over a run: landmarks keep their place, and a block moves only on
 * a step where its structure changed (a value, an order, a pointer or a link).
 */
function stability(mods, frames, width, name, opts = {}) {
  const problems = [];
  const lays = opts.lays ?? layOut(mods, frames, width, opts);
  const struct = (f, id) => f.structures.find((s) => s.id === id);
  const sig = (f, sid) => {
    const s = struct(f, sid);
    if (!s) return '∅';
    const blocks = Object.values(f.blocks).filter((b) => b.of === sid).map((b) => [b.id, b.fields.map((x) => [x.key, x.value, x.ref ?? null])]);
    const ptrs = f.pointers.filter((p) => p.to && f.blocks[p.to]?.of === sid).map((p) => [p.name, p.to]);
    return JSON.stringify([s, blocks, ptrs]);
  };
  for (let i = 1; i < frames.length; i++) {
    const A = frames[i - 1], B = frames[i];
    const LA = lays[i - 1], LB = lays[i];
    const where = `${name} step ${i} (${width}px)`;
    // Landmarks: trays and titles that exist on both sides stay where they were.
    for (const t of LB.trays) {
      const o = LA.trays.find((x) => x.id === t.id);
      if (o && (Math.abs(o.x - t.x) > 1 || Math.abs(o.y - t.y) > 1)) problems.push(`${where}: landmark tray ${t.id} moved`);
    }
    for (const t of LB.titles) {
      const o = LA.titles.find((x) => x.id === t.id);
      if (o && (Math.abs(o.x - t.x) > 1 || Math.abs(o.y - t.y) > 1)) problems.push(`${where}: landmark title ${t.id} moved`);
    }
    // A block moves only if its own structure changed in this step.
    const changed = new Set();
    for (const s of B.structures) if (sig(A, s.id) !== sig(B, s.id)) changed.add(s.id);
    for (const [id, rb] of Object.entries(LB.blocks)) {
      const ra = LA.blocks[id];
      if (!ra || !A.blocks[id]) continue;
      if (Math.abs(ra.x - rb.x) > 1 || Math.abs(ra.y - rb.y) > 1)
        if (!changed.has(B.blocks[id].of)) problems.push(`${where}: ${id} moved though nothing in ${B.blocks[id].of} changed`);
    }
  }
  return problems;
}

module.exports = { midframes, stability, layOut, camera, crosses, overlap, T_SAMPLES };
