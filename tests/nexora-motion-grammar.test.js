'use strict';
/*
  Nexora Motion under Nexora Ink: the figure grammar (docs/redesign/03 §G,
  decision D29, research/12 §2). The rules every figure keeps when the
  ui_ink switch is on, and the proof that the old look's motion is
  unchanged when it is off.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const ROOT = path.join(__dirname, '..');
const load = (rel) => import(pathToFileURL(path.join(ROOT, 'client', 'src', 'motion', rel)).href);
const defaults = (maker) => Object.fromEntries((maker.inputs ?? []).map((i) => [i.key, i.value]));

let M, R, L, C, X, G, B;
test.before(async () => {
  [M, R, L, C, X, G, B] = await Promise.all(['model.ts', 'record.ts', 'layout.ts', 'choreo.ts', 'lessons.ts', 'grammar.ts', 'bezier.ts'].map(load));
});

test('states: every stored tone has a grammar state; aliases are stored as their tone', () => {
  for (const t of M.TONES) assert.ok(G.STATE_OF[t], `${t} has a state`);
  for (const s of Object.values(G.STATE_OF)) assert.ok(G.STATE_DRAWING[s], `${s} is described`);
  // An author may write the grammar's names; the frame stores the tone.
  const m = R.motion({ id: 't', eyebrow: 'x', title: 'x' });
  const A = m.array('A', [3, 1, 2]);
  A.mark(0, 'current');
  A.mark(1, 'compared');
  A.mark(2, 'visited');
  m.point('i', A.at(0), 'named');
  m.step('a');
  const f = m.done().frames[0];
  const tones = [0, 1, 2].map((i) => f.blocks[A.at(i)].tone);
  assert.deepEqual(tones, ['active', 'focus', 'visited']);
  assert.equal(f.pointers.find((p) => p.name === 'i').tone, 'named');
  // The old look draws the two Ink-only tones as their nearest old meaning.
  assert.equal(G.legacyTone('visited'), 'base');
  assert.equal(G.legacyTone('named'), 'focus');
  assert.equal(G.legacyTone('current'), 'active');
  assert.equal(G.stateOf('cat2'), 'group2');
});

test('state limits: one current, two compared, one named, one fault per frame', () => {
  const m = R.motion({ id: 't', eyebrow: 'x', title: 'x' });
  const A = m.array('A', [1, 2, 3, 4, 5]);
  A.mark([0, 1], 'current');
  A.mark([2, 3, 4], 'compared');
  m.step('too much');
  A.mark([0, 1, 2, 3, 4], null);
  A.mark(0, 'current');
  A.mark([1, 2], 'compared');
  A.mark(3, 'named');
  A.mark(4, 'error');
  m.step('just right');
  const [bad, good] = m.done().frames;
  assert.deepEqual(G.stateLimitProblems(bad), ['2 current (at most 1)', '3 compared (at most 2)']);
  assert.deepEqual(G.stateLimitProblems(good), []);
});

test('state limits: no animation on the site breaks them more than when the grammar landed (ratchet)', async () => {
  const { stateLimitCounts, BASELINE } = require('../scripts/motion/state-limits.cjs');
  const base = JSON.parse(fs.readFileSync(BASELINE, 'utf8'));
  const { counts } = await stateLimitCounts();
  const rose = Object.entries(counts).filter(([k, n]) => n > (base[k] ?? 0)).map(([k, n]) => `${k}: ${n} frames (baseline ${base[k] ?? 0})`);
  assert.deepEqual(rose, [], `a run breaks the per-frame state limits (03 §G6); fix its steps:\n${rose.join('\n')}`);
  // A run that got better lowers the baseline (write it again) so it cannot slip back.
  const better = Object.entries(base).filter(([k, n]) => (counts[k] ?? 0) < n).map(([k]) => k);
  assert.deepEqual(better, [], `these runs improved: run node scripts/motion/state-limits.cjs --write-baseline\n${better.join('\n')}`);
});

test('easing: the Carbon curves match CSS cubic-bezier at their ends and are monotone', () => {
  for (const e of [B.easeExpressive, B.easeEnter, B.easeExit]) {
    assert.equal(e(0), 0);
    assert.equal(e(1), 1);
    let last = 0;
    for (let i = 1; i <= 100; i++) {
      const v = e(i / 100);
      assert.ok(v >= last - 1e-9, 'monotone');
      last = v;
    }
  }
  // Shapes: the entrance is an ease-out (ahead at half time), the exit an ease-in (behind).
  assert.ok(B.easeEnter(0.5) > 0.75 && B.easeExit(0.5) < 0.45 && B.easeExpressive(0.5) > 0.5);
  // A known value: cubic-bezier(0, 0, 0.3, 1) at t = 0.5 is 0.8055 (solved independently by bisection on x(s) = t).
  assert.ok(Math.abs(B.easeEnter(0.5) - 0.8055) < 1e-3);
  // Linear control points give the identity.
  const lin = B.bezier(1 / 3, 1 / 3, 2 / 3, 2 / 3);
  for (const t of [0.1, 0.37, 0.8]) assert.ok(Math.abs(lin(t) - t) < 1e-4);
});

test('timing: autoplay dwell grows with the sentence; a pointer slide grows with distance and stops at 600 ms', () => {
  assert.equal(G.dwellMs('Short.'), 1800);
  const long = Array.from({ length: 30 }, () => 'word').join(' ');
  assert.equal(G.dwellMs(long), 1400 + 40 * 30);
  assert.equal(G.dwellMs(long, 2), (1400 + 40 * 30) / 2);
  assert.equal(G.slideMs(1), 390);
  assert.equal(G.slideMs(20), 600);
});

test('Ink beats: each stage at most 1 s and the whole at most 3 s; a pointer slide is timed by distance; a swap is one ~1 s stage', () => {
  for (const maker of X.LESSONS) {
    const lesson = maker.make(defaults(maker));
    const m = L.measureLesson(lesson);
    const lays = lesson.frames.map((f) => L.layoutFrame(f, m, 880));
    for (let i = 1; i < lesson.frames.length; i++) {
      const b = C.planBeats(lesson.frames[i - 1], lays[i - 1], lesson.frames[i], lays[i], { ink: true });
      assert.ok(b.ms <= 3000, `${maker.id} ${i}: ${b.ms} ms`);
      for (const k of ['detach', 'move', 'attach']) if (b[k]) assert.ok((b[k][1] - b[k][0]) * b.ms <= 1000 + 0.12 * b.ms, `${maker.id} ${i}: ${k} too long`);
    }
  }
  const m = R.motion({ id: 't', eyebrow: 'x', title: 'x' });
  const A = m.array('A', [1, 2, 3, 4, 5, 6]);
  m.point('i', A.at(0));
  m.step('a');
  m.point('i', A.at(1));
  m.step('one cell');
  m.point('i', A.at(5));
  m.step('four cells');
  A.swap(0, 1);
  m.step('swap');
  const f = m.done().frames;
  const meas = L.measureLesson({ frames: f });
  const lays = f.map((x) => L.layoutFrame(x, meas, 880));
  const one = C.planBeats(f[0], lays[0], f[1], lays[1], { ink: true }).ms;
  const four = C.planBeats(f[1], lays[1], f[2], lays[2], { ink: true }).ms;
  assert.ok(one >= 320 && one < four && four <= 600, `slides ${one} then ${four}`);
  assert.equal(C.planBeats(f[2], lays[2], f[3], lays[3], { ink: true }).ms, 1000);
  // Off, the old timing is unchanged.
  assert.equal(C.planBeats(f[0], lays[0], f[1], lays[1]).ms, 560);
});

test('Ink motion: no glow, no scale; leaving only fades in place; entering rises 4px; ends match the frames', () => {
  for (const maker of X.LESSONS) {
    const lesson = maker.make(defaults(maker));
    const m = L.measureLesson(lesson);
    const lays = lesson.frames.map((f) => L.layoutFrame(f, m, 880));
    for (let i = 1; i < lesson.frames.length; i++) {
      const A = lesson.frames[i - 1];
      const Bf = lesson.frames[i];
      for (const t of [0, 0.25, 0.5, 0.75, 1]) {
        const p = C.picture(A, lays[i - 1], Bf, lays[i], t, undefined, undefined, { ink: true });
        for (const d of p.blocks) {
          assert.equal(d.glow, 0, `${maker.id} ${i} t=${t}: ${d.id} glows`);
          assert.equal(d.scale, 1, `${maker.id} ${i} t=${t}: ${d.id} scales`);
          if (!Bf.blocks[d.id]) {
            const r = lays[i - 1].blocks[d.id];
            assert.ok(Math.abs(d.x - r.x) < 0.01 && Math.abs(d.y - r.y) < 0.01, `${maker.id} ${i}: leaving ${d.id} drifts`);
            if (t === 1) assert.equal(d.opacity, 0);
          } else if (!A.blocks[d.id] && !lays[i].blocks[d.id].grow) {
            const r = lays[i].blocks[d.id];
            assert.ok(Math.abs(d.x - r.x) < 0.01 && d.y - r.y >= -0.01 && d.y - r.y <= 4.01, `${maker.id} ${i}: entering ${d.id} not a 4px rise`);
            if (t === 0) assert.equal(d.opacity, 0);
            if (t === 1) assert.equal(d.opacity, 1);
          } else if (t === 1) {
            const r = lays[i].blocks[d.id];
            assert.ok(Math.abs(d.x - r.x) < 0.01 && Math.abs(d.y - r.y) < 0.01, `${maker.id} ${i}: ${d.id} not at rest`);
          }
        }
      }
    }
  }
});

test('the old look is untouched: Ink rules only under :root[data-ui="ink"], the stage draws both from one switch', () => {
  const css = fs.readFileSync(path.join(ROOT, 'client', 'src', 'motion', 'motion.css'), 'utf8');
  const at = css.indexOf('Nexora Ink: the figure grammar');
  assert.ok(at > 0, 'the Ink block exists');
  const before = css.slice(0, at);
  assert.doesNotMatch(before, /--fig-/, 'grammar tokens only in the Ink block');
  const inkPart = css.slice(css.indexOf('*/', at) + 2).replace(/\/\*[\s\S]*?\*\//g, '');
  for (const sel of inkPart.match(/(^|\})\s*[^@{}][^{}]*\{/g) ?? []) {
    const s = sel.replace(/^\}?\s*/, '').replace(/\{$/, '').trim();
    if (!s || s.startsWith('@')) continue;
    for (const one of s.split(',')) assert.match(one.trim(), /^:root\[data-ui='ink'\]/, `unscoped Ink rule: ${one.trim()}`);
  }
  // No shadows, glows or gradients inside figures (D29).
  assert.doesNotMatch(inkPart, /drop-shadow\(|box-shadow:\s*0 [^;]*blur|gradient\(|text-shadow/);
  // The G1 token block and the stroke weights.
  for (const v of ['--fig-ink', '--fig-line', '--fig-quiet', '--fig-faint', '--fig-wash', '--fig-paper', '--fig-on-ink', '--fig-accent', '--fig-error', '--fig-index']) assert.match(inkPart, new RegExp(`${v}:`));
  assert.match(inkPart, /--fig-stroke:\s*1\.25px/);
  assert.match(inkPart, /--fig-r-cell:\s*2px/);
  assert.match(inkPart, /--fig-r-box:\s*4px/);
  assert.equal(G.R_CELL, 2);
  assert.equal(G.R_BOX, 4);
  assert.equal(G.STROKE, 1.25);
  const stage = fs.readFileSync(path.join(ROOT, 'client', 'src', 'motion', 'Stage.tsx'), 'utf8');
  assert.match(stage, /InkCtx/);
  // The stage has no hard-coded colour of its own.
  assert.doesNotMatch(stage, /#[0-9a-f]{6}\b|rgba?\(/i);
});

test('every structure kind has an example in the motion lab gallery (03 §G12)', async () => {
  const kinds = new Set();
  for (const maker of X.LESSONS) for (const f of maker.make(defaults(maker)).frames) for (const s of f.structures) kinds.add(s.kind);
  const G2 = await load('gallery.ts');
  for (const ex of G2.KIND_EXAMPLES) {
    const frames = ex.lesson().frames;
    assert.ok(frames.length && frames.every((f) => f.structures.some((s) => s.kind === ex.kind)), `${ex.id} draws ${ex.kind}`);
    for (const f of frames) for (const s of f.structures) kinds.add(s.kind);
  }
  // 'free' is laid out as a graph and no recorder or adapter makes it, so it has no example of its own.
  const all = ['list', 'array', 'tree', 'graph', 'stack', 'queue', 'hash', 'table', 'grid', 'timeline', 'circuit', 'axis', 'venn', 'sequence', 'note', 'scope', 'wire', 'pipeline', 'filemap', 'classes', 'loop', 'frames', 'flow', 'listing'];
  const missing = all.filter((k) => !kinds.has(k));
  assert.deepEqual(missing, [], `kinds with no example: ${missing.join(', ')}`);
});

test('the Figure shell (03 §G2, G3): one chrome under Ink, a real slider, the step sentence underneath', () => {
  const read = (f) => fs.readFileSync(path.join(ROOT, 'client', 'src', 'motion', f), 'utf8');
  const player = read('Player.tsx');
  assert.match(player, /ink \? <InkPlayer/, 'MotionPlayer renders the Figure under Ink');
  const fig = read('Figure.tsx');
  for (const part of ['<figcaption', 'Fig. {number}', '<Scrubber', 'fig-step', 'Pause all figures', 'Copy link to this step', 'dwellMs(']) assert.ok(fig.includes(part), `Figure has ${part}`);
  const scrub = read('Scrubber.tsx');
  for (const a of ['role="slider"', 'aria-valuemin', 'aria-valuemax', 'aria-valuenow', 'aria-valuetext', "'PageUp'", "'Home'"]) assert.ok(scrub.includes(a), `Scrubber has ${a}`);
  // Every Figure style is scoped to Ink.
  const css = read('figure.css').replace(/\/\*[\s\S]*?\*\//g, '');
  for (const sel of css.match(/(^|\})\s*[^@{}][^{}]*\{/g) ?? []) {
    const s = sel.replace(/^\}?\s*/, '').replace(/\{$/, '').trim();
    if (!s || s.startsWith('@')) continue;
    for (const one of s.split(',')) assert.match(one.trim(), /^:root\[data-ui='ink'\]/, `unscoped figure rule: ${one.trim()}`);
  }
});
