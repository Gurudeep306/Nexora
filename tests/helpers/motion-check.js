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

/** Does any segment of pts pass through the inside of r (shrunk by k)? Round blocks are tested as ellipses. */
function crosses(pts, r, k = 2, round = false) {
  const x0 = r.x + k, x1 = r.x + r.w - k, y0 = r.y + k, y1 = r.y + r.h - k;
  if (x1 <= x0 || y1 <= y0) return false;
  const cx = r.x + r.w / 2, cy = r.y + r.h / 2, rx = r.w / 2 - k, ry = r.h / 2 - k;
  for (let j = 1; j < pts.length; j++) {
    const [ax, ay] = pts[j - 1], [bx, by] = pts[j];
    // Fine steps (at most 1 px apart) so a corner clip is never stepped over.
    const n = Math.max(20, Math.ceil(Math.hypot(bx - ax, by - ay)));
    for (let s = 0; s <= n; s++) {
      const t = s / n;
      const x = ax + (bx - ax) * t;
      const y = ay + (by - ay) * t;
      if (round ? ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1 : x > x0 && x < x1 && y > y0 && y < y1) return true;
    }
  }
  return false;
}

/** The camera MotionStage uses: every frame's bounds and routed wires. */
function camera(mods, frames, lays) {
  const { L, C } = mods;
  const rects = lays.map((l) => l.bounds);
  frames.forEach((f, i) => {
    for (const w of C.routeWires(f, C.wiresOf(f), lays[i].blocks, lays[i].clear)) {
      const xs = w.path.pts.map((p) => p[0]);
      const ys = w.path.pts.map((p) => p[1]);
      rects.push({ x: Math.min(...xs) - 4, y: Math.min(...ys) - 4, w: Math.max(...xs) - Math.min(...xs) + 8, h: Math.max(...ys) - Math.min(...ys) + 8 });
    }
    for (const t of C.tagSpots(f, lays[i].blocks).values()) rects.push(C.tagRect(t));
  });
  const u = L.union(rects);
  return { x: u.x - PAD, y: u.y - PAD, w: u.w + 2 * PAD, h: u.h + 2 * PAD };
}

const inside = (r, v, k = 0.5) => r.x >= v.x - k && r.y >= v.y - k && r.x + r.w <= v.x + v.w + k && r.y + r.h <= v.y + v.h + k;

/**
 * Lay out every frame once. `opts.wrap` turns on the wrap text mode;
 * `opts.foresight` gives every structure a fixed slot for the run.
 */
function layOut(mods, frames, width, opts = {}) {
  const { L } = mods;
  const met = L.measureFrames(frames, opts);
  return L.layoutRun(frames, met, width, { foresight: !!opts.foresight });
}

function midframes(mods, frames, width, name, opts = {}) {
  const { C, R } = mods;
  const problems = [];
  const lays = opts.lays ?? layOut(mods, frames, width, opts);
  const view = camera(mods, frames, lays);
  for (let i = 1; i < frames.length; i++) {
    const A = frames[i - 1], B = frames[i];
    // opts.ink: play the change with the Ink figure grammar's motion (docs/redesign/03 §G5).
    const play = opts.ink ? { ink: true } : {};
    const beats = C.planBeats(A, lays[i - 1], B, lays[i], play);
    for (const t of T_SAMPLES) {
      const p = C.picture(A, lays[i - 1], B, lays[i], t, beats, undefined, play);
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
          if (crosses(pts, o, 2, o.block?.shape === 'circle')) problems.push(`${where}: arrow ${w.id} passes through ${o.id}`);
        }
      }
      for (const d of seen) if (!inside(d, view)) problems.push(`${where}: ${d.id} leaves the stage`);
      for (const t of p.tags) if (t.opacity > 0.5 && !inside(C.tagRect(t), view)) problems.push(`${where}: tag ${t.name} leaves the stage`);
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
    // A structure that changes kind or title (a GATE step drawing a new picture
    // under the same id) is a new picture, not a landmark that moved.
    const kind = (f, id) => struct(f, id)?.kind;
    const same = (id) => kind(A, id) !== undefined && kind(A, id) === kind(B, id) && struct(A, id).title === struct(B, id).title;
    const ofTray = (id) => id.replace(/-tray\d*$/, '');
    // Landmarks: trays and titles that exist on both sides stay where they were.
    for (const t of LB.trays) {
      if (!same(ofTray(t.id))) continue;
      const o = LA.trays.find((x) => x.id === t.id);
      if (o && (Math.abs(o.x - t.x) > 1 || Math.abs(o.y - t.y) > 1)) problems.push(`${where}: landmark tray ${t.id} moved`);
    }
    for (const t of LB.titles) {
      if (!same(t.id)) continue;
      const o = LA.titles.find((x) => x.id === t.id);
      if (o && (Math.abs(o.x - t.x) > 1 || Math.abs(o.y - t.y) > 1)) problems.push(`${where}: landmark title ${t.id} moved`);
    }
    // A block moves only if its own structure changed in this step.
    const changed = new Set();
    for (const s of B.structures) if (sig(A, s.id) !== sig(B, s.id)) changed.add(s.id);
    for (const [id, rb] of Object.entries(LB.blocks)) {
      const ra = LA.blocks[id];
      if (!ra || !A.blocks[id] || !same(B.blocks[id].of)) continue;
      if (Math.abs(ra.x - rb.x) > 1 || Math.abs(ra.y - rb.y) > 1)
        if (!changed.has(B.blocks[id].of)) problems.push(`${where}: ${id} moved though nothing in ${B.blocks[id].of} changed`);
    }
  }
  return problems;
}

/** Every frame at rest: no two blocks overlap, no arrow passes through a block it does not connect. */
function rest(mods, frames, width, name, opts = {}) {
  const { C } = mods;
  const problems = [];
  const lays = opts.lays ?? layOut(mods, frames, width, opts);
  frames.forEach((f, i) => {
    const where = `${name} frame ${i} at rest (${width}px)`;
    const bl = Object.values(lays[i].blocks);
    for (let a = 0; a < bl.length; a++)
      for (let b = a + 1; b < bl.length; b++) if (overlap(bl[a], bl[b], 0.5)) problems.push(`${where}: ${bl[a].id} overlaps ${bl[b].id}`);
    for (const w of C.routeWires(f, C.wiresOf(f), lays[i].blocks, lays[i].clear)) {
      if (w.over) continue;
      for (const r of bl) {
        if (r.id === w.from || r.id === w.to) continue;
        if (crosses(w.path.pts, r, 2, f.blocks[r.id]?.shape === 'circle')) problems.push(`${where}: arrow ${w.id} passes through ${r.id}`);
      }
      for (const r of lays[i].clear ?? []) if (crosses(w.path.pts, r, 4)) problems.push(`${where}: arrow ${w.id} runs over a name that must stay clear`);
    }
  });
  return problems;
}


/**
 * Labels at rest: pointer tags and arrow labels never sit on each other or on
 * a box, and no arrow runs through a label it does not belong to.
 */
function labels(mods, frames, width, name, opts = {}) {
  const { C, L } = mods;
  const problems = [];
  const lays = opts.lays ?? layOut(mods, frames, width, opts);
  frames.forEach((f, i) => {
    const where = `${name} frame ${i} at rest (${width}px)`;
    const lay = lays[i];
    const items = [];
    for (const [n, t] of C.tagSpots(f, lay.blocks)) items.push({ id: `tag ${n}`, r: C.tagRect(t), on: f.pointers.find((p) => p.name === n)?.to });
    const wires = C.routeWires(f, C.wiresOf(f), lay.blocks, lay.clear);
    for (const w of wires) if (w.label && w.labelAt) {
      const lw = L.textWidth(w.label, 12) + 12;
      items.push({ id: `label of ${w.id}`, r: { x: w.labelAt[0] - lw / 2, y: w.labelAt[1] - 10, w: lw, h: 20 }, wire: w.id, also: w.also ?? [] });
    }
    for (let a = 0; a < items.length; a++)
      for (let b = a + 1; b < items.length; b++) if (overlap(items[a].r, items[b].r, 1)) problems.push(`${where}: ${items[a].id} overlaps ${items[b].id}`);
    for (const it of items)
      for (const bl of Object.values(lay.blocks)) if (overlap(it.r, bl, 1)) problems.push(`${where}: ${it.id} sits on ${bl.id}`);
    for (const w of wires) {
      if (w.over) continue;
      for (const it of items) {
        if (it.wire === w.id || it.also?.includes(w.id) || it.on === w.from || it.on === w.to) continue;
        if (crosses(w.path.pts, it.r, 3)) problems.push(`${where}: arrow ${w.id} runs through ${it.id}`);
      }
    }
  });
  return problems;
}

/**
 * Every Motion run on the site, with the modules to check them: the library's
 * lessons, every DSA lesson animation (adapt/trace.ts) and every GATE solution
 * (adapt/gate.ts). `which` picks sets ('library', 'dsa', 'languages', 'gate'). A
 * languages run is laid out tight, as its lesson page draws it (MotionStage).
 */
async function loadRuns(which = ['library', 'dsa', 'gate']) {
  const path = require('node:path');
  const fs = require('node:fs');
  const { pathToFileURL } = require('node:url');
  const src = (rel) => import(pathToFileURL(path.join(__dirname, '..', '..', 'client', 'src', rel)).href);
  const [L, C, R] = await Promise.all([src('motion/layout.ts'), src('motion/choreo.ts'), src('motion/route.ts')]);
  const runs = [];
  if (which.includes('library')) {
    const X = await src('motion/lessons.ts');
    for (const m of X.LESSONS) runs.push({ set: 'library', id: m.id, frames: m.make(Object.fromEntries((m.inputs ?? []).map((i) => [i.key, i.value]))).frames });
    // The motion lab's examples of the kinds the lessons do not draw (motion/gallery.ts).
    const K = await src('motion/gallery.ts');
    for (const ex of K.KIND_EXAMPLES) runs.push({ set: 'library', id: ex.id, frames: ex.lesson().frames });
  }
  if (which.includes('dsa')) {
    const T = await src('motion/adapt/trace.ts');
    const { loadAlgorithms, defaults } = require('./dsa-algorithms.js');
    for (const a of await loadAlgorithms()) runs.push({ set: 'dsa', id: a.id ?? a.name, frames: T.traceFrames(a.run(defaults(a))) });
  }
  if (which.includes('languages')) {
    const T = await src('motion/adapt/trace.ts');
    const { loadLanguageRuns } = require('./dsa-algorithms.js');
    const seen = new Set();
    for (const a of await loadLanguageRuns()) {
      const frames = T.traceFrames(a.run());
      // Languages that draw the same thing are checked once (cell ids differ from run to run).
      const key = JSON.stringify(frames).replace(/"?\bc\d+\b/g, '');
      if (!seen.has(key)) runs.push({ set: 'languages', id: a.id, frames, tight: true });
      seen.add(key);
    }
  }
  if (which.includes('gate')) {
    const [G, E] = await Promise.all([src('motion/adapt/gate.ts'), src('gate/solution/engine.ts')]);
    const DIR = path.join(__dirname, '..', '..', 'src', 'gate', 'solutions');
    for (const file of fs.readdirSync(DIR).filter((f) => f.endsWith('.json')))
      for (const [qid, sol] of Object.entries(JSON.parse(fs.readFileSync(path.join(DIR, file), 'utf8')).solutions ?? {})) {
        const fr = E.stepFrames(sol).filter((f) => f && G.gateDrawable(f));
        if (fr.length) runs.push({ set: 'gate', id: qid, frames: fr.map((f) => G.gateFrame(f)) });
      }
  }
  return { mods: { L, C, R }, runs };
}

module.exports = { midframes, stability, rest, labels, layOut, camera, crosses, overlap, loadRuns, T_SAMPLES };
