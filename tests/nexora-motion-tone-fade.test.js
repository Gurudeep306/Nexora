'use strict';
/*
  Nexora Motion, a box's change of state (Ink). The box's surface fades from
  the old state's colours to the new over the value fade (180 ms, the
  entrance curve), drawn by the stage (grammar.ts INK_FACE, faceFadeStyle;
  choreo.ts picture() sets toneWas and toneFade). It used to be a CSS
  transition on every box, which made each step start a style pass long
  enough to drop a frame on the phone profile (lesson 15-01). These checks
  keep the stage's colours equal to the stylesheet's and keep the transition
  from coming back.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const ROOT = path.join(__dirname, '..');
const load = (rel) => import(pathToFileURL(path.join(ROOT, 'client', 'src', 'motion', rel)).href);
const CSS = fs.readFileSync(path.join(ROOT, 'client', 'src', 'motion', 'motion.css'), 'utf8');

/** The Ink rules that colour a box's surface: `{ base: {fill, stroke}, active: {...}, … }`. */
function inkFaceRules() {
  const out = {};
  const rule = /:root\[data-ui='ink'\] (?:\.nm-block\[data-tone='(\w+)'\] )?\.nm-face \{([^}]*)\}/g;
  for (const m of CSS.matchAll(rule)) {
    const decl = Object.fromEntries(
      m[2]
        .split(';')
        .map((d) => d.trim())
        .filter(Boolean)
        .map((d) => [d.slice(0, d.indexOf(':')).trim(), d.slice(d.indexOf(':') + 1).trim()]),
    );
    const tone = m[1] ?? 'base';
    out[tone] = { ...(out[tone] ?? {}), ...decl };
  }
  return out;
}

test('tone fade: the stage mixes the same surface colours the stylesheet gives each state', async () => {
  const G = await load('grammar.ts');
  const rules = inkFaceRules();
  assert.ok(rules.base && rules.active, 'the Ink surface rules were not found in motion.css');
  for (const [tone, decl] of Object.entries(rules)) {
    const want = G.INK_FACE[tone];
    assert.ok(want, `motion.css colours the "${tone}" state but INK_FACE has no entry for it`);
    // A rule that sets no fill or stroke keeps the base one, as the stylesheet does.
    assert.equal(decl.fill ?? rules.base.fill, want.fill, `${tone}: fill`);
    assert.equal(decl.stroke ?? rules.base.stroke, want.stroke, `${tone}: stroke`);
  }
  for (const tone of Object.keys(G.INK_FACE)) assert.ok(rules[tone], `INK_FACE has "${tone}" but motion.css has no rule for it`);
});

test('tone fade: no CSS transition on a box under Ink (the stage fades it)', () => {
  for (const sel of ['.nm-face', '.nm-cell-field']) {
    const decls = [...CSS.matchAll(new RegExp(`:root\\[data-ui='ink'\\][^{]*\\${sel}[^{]*\\{([^}]*)\\}`, 'g'))].map((m) => m[1]);
    for (const d of decls) {
      const t = /transition\s*:\s*([^;]+)/.exec(d);
      if (t) assert.equal(t[1].trim(), 'none', `${sel} has "transition: ${t[1].trim()}" under Ink`);
    }
  }
});

test('tone fade: picture() fades a changed state in over 180 ms on the entrance curve, and only then', async () => {
  const R = await load('record.ts');
  const L = await load('layout.ts');
  const C = await load('choreo.ts');
  const B = await load('bezier.ts');
  const Gr = await load('grammar.ts');
  const m = R.motion({ id: 't', eyebrow: 'x', title: 'x' });
  const A = m.array('A', [3, 1, 2]);
  m.step('start');
  A.mark(1, 'active');
  m.step('light one');
  const { frames } = m.done();
  const lay = L.layoutRun(frames, L.measureFrames(frames), 760, { foresight: true });
  const ink = { ink: true };
  const beats = C.planBeats(frames[0], lay[0], frames[1], lay[1], ink);
  const lit = (pic) => pic.blocks.find((d) => d.block.tone === 'active');
  for (const ms of [0, 45, 90, 135]) {
    const t = ms / beats.ms;
    const d = lit(C.picture(frames[0], lay[0], frames[1], lay[1], t, undefined, undefined, ink));
    assert.ok(d, 'the lit box is drawn');
    assert.equal(d.toneWas, 'base');
    assert.ok(Math.abs(d.toneFade - B.easeEnter(ms / Gr.VALUE_FADE_MS)) < 1e-9, `fade at ${ms} ms`);
  }
  // Done after 180 ms and at rest; the old look keeps no fade of its own here.
  assert.equal(lit(C.picture(frames[0], lay[0], frames[1], lay[1], Gr.VALUE_FADE_MS / beats.ms + 1e-6, undefined, undefined, ink)).toneFade, undefined);
  assert.equal(lit(C.picture(frames[0], lay[0], frames[1], lay[1], 1, undefined, undefined, ink)).toneFade, undefined);
  assert.equal(lit(C.picture(frames[0], lay[0], frames[1], lay[1], 0.1)).toneFade, undefined);
  // A box whose state did not change has no fade.
  for (const d of C.picture(frames[0], lay[0], frames[1], lay[1], 0.1, undefined, undefined, ink).blocks) if (d.block.tone !== 'active') assert.equal(d.toneFade, undefined, d.id);
});

test('tone fade: faceFadeStyle mixes from the old colours to the new', async () => {
  const G = await load('grammar.ts');
  assert.deepEqual(G.faceFadeStyle('base', 'active', 0.25), {
    fill: 'color-mix(in oklab, var(--fig-ink) 25.0%, var(--fig-paper))',
    stroke: 'color-mix(in oklab, var(--fig-ink) 25.0%, var(--fig-line))',
  });
  // No state reads as base, as the stylesheet draws it.
  assert.deepEqual(G.faceFadeStyle(null, 'visited', 0.5), G.faceFadeStyle('base', 'visited', 0.5));
});
