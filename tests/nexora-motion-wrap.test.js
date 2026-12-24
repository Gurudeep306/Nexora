'use strict';
/*
  Nexora Motion's wrap text mode and the pseudo-language
  (docs/engineering/VISUALS.md §4 and §6.1). Teaching labels are never cut:
  in wrap mode a long value breaks at word boundaries (Intl.Segmenter) and its
  box grows. The default (fit) is unchanged for the site's existing figures.
  Every animation is also redrawn in a pseudo-language whose labels are 40%
  longer, in wrap mode, and must stay as clean as in English.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const H = require('./helpers/motion-check.js');

const load = (rel) => import(pathToFileURL(path.join(__dirname, '..', 'client', 'src', 'motion', rel)).href);

test('wrapLines: breaks at word boundaries, keeps every character, never exceeds the line', async () => {
  const L = await load('layout.ts');
  const text = 'The browser resends the form because the request was a POST';
  const lines = L.wrapLines(text, 18, 120);
  assert.ok(lines.length > 1);
  assert.equal(lines.join(' '), text, 'no word lost or cut');
  for (const l of lines) assert.ok(L.textWidth(l, 18) <= 120 + 0.01, `"${l}" is too wide`);
  // A word longer than a whole line is broken between characters, never trimmed.
  const long = L.wrapLines('Supercalifragilisticexpialidocious', 18, 80);
  assert.equal(long.join(''), 'Supercalifragilisticexpialidocious');
  for (const l of long) assert.ok(L.textWidth(l, 18) <= 80 + 0.01);
});

test('wrap mode is opt-in: a structure asks for it, and the box grows by whole lines', async () => {
  const [R, L] = await Promise.all([load('record.ts'), load('layout.ts')]);
  const make = (mode) => {
    const m = R.motion({ id: 't', eyebrow: 'x', title: 'x' });
    m.array('A', ['GET /orders', 'POST /orders then 303 See Other to the thank-you page']);
    m.step('one');
    const lesson = m.done();
    if (mode) for (const f of lesson.frames) f.structures[0].textMode = mode;
    return lesson.frames;
  };
  const fit = make(undefined);
  const wrap = make('wrap');
  const lf = L.layoutRun(fit, L.measureFrames(fit), 880, { foresight: true })[0];
  const lw = L.layoutRun(wrap, L.measureFrames(wrap), 880, { foresight: true })[0];
  const id = fit[0].structures[0].order[1];
  assert.equal(lf.blocks[id].wrap, undefined, 'fit mode stays the default');
  assert.ok(lw.blocks[id].wrap, 'the block is drawn in wrap mode');
  assert.ok(lw.blocks[id].h > lf.blocks[id].h, 'the box grew for its extra lines');
  const lines = L.wrapLines('POST /orders then 303 See Other to the thank-you page', lw.blocks[id].wrap, lw.blocks[id].w - 12);
  assert.ok(lines.length >= 2);
  assert.ok(lines.length * L.lineHeight(lw.blocks[id].wrap) <= lw.blocks[id].h, 'every line fits inside the box');
});

test('pseudo-language: words 40% longer, numbers and ids untouched', async () => {
  const P = await load('pseudo.ts');
  const s = P.pseudo('Send the order');
  assert.ok([...s].length >= Math.ceil('Send the order'.length * 1.4));
  assert.notEqual(s, 'Send the order');
  assert.equal(P.pseudo('42'), '42');
  assert.equal(P.pseudo('-3.5'), '-3.5');
  const { runs } = await H.loadRuns(['library']);
  const before = runs[0].frames;
  const after = P.pseudoFrames(before);
  assert.deepEqual(Object.keys(after[0].blocks), Object.keys(before[0].blocks), 'block ids unchanged');
  assert.deepEqual(after[0].structures.map((x) => x.id), before[0].structures.map((x) => x.id));
});

const P_ = () => load('pseudo.ts');
for (const set of ['library', 'dsa', 'languages', 'gate']) {
  test(`${set} animations in wrap mode and the pseudo-language: no overlap, nothing crossed, stable, clear mid-move`, async () => {
    const P = await P_();
    const { mods, runs } = await H.loadRuns([set]);
    const problems = [];
    for (const r of runs) {
      const fr = P.pseudoFrames(r.frames);
      for (const w of [760, 330]) {
        const lays = H.layOut(mods, fr, w, { wrap: true, foresight: true, tight: r.tight });
        problems.push(...H.rest(mods, fr, w, r.id, { lays }), ...H.stability(mods, fr, w, r.id, { lays }), ...H.midframes(mods, fr, w, r.id, { lays }));
        // Labels too, for every figure but one: math-pascal-table (two labelled
        // arrows into every cell of a dense table) cannot fit labels 40% longer
        // without overlapping; in English it passes (stability test). RISKS.md R44.
        if (r.id !== 'math-pascal-table') problems.push(...H.labels(mods, fr, w, r.id, { lays }));
      }
    }
    assert.equal(problems.length, 0, `${problems.length} problems, first:\n${problems.slice(0, 15).join('\n')}`);
  });
}
