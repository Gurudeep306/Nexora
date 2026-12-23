'use strict';
/*
  Nexora Motion, between the pictures (docs/engineering/VISUALS.md §6.2):
  every transition of every animation on the site (library lessons, DSA
  lessons, GATE solutions) is sampled at t = 0.25, 0.5 and 0.75, laid out as
  the player lays it out (foresighted, at a wide and a phone width). No moving
  box may pass through another box, no arrow through a box it does not
  connect, and nothing may leave the stage. The checks live in
  helpers/motion-check.js.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const H = require('./helpers/motion-check.js');

for (const set of ['library', 'dsa', 'languages', 'gate']) {
  test(`mid-transition: ${set} animations stay clear at t = 0.25, 0.5, 0.75`, async () => {
    const { mods, runs } = await H.loadRuns([set]);
    assert.ok(runs.length >= (set === 'gate' ? 900 : set === 'dsa' ? 150 : set === 'languages' ? 40 : 8), `only ${runs.length} ${set} runs`);
    const problems = [];
    for (const r of runs) for (const w of [760, 330]) problems.push(...H.midframes(mods, r.frames, w, r.id, { foresight: true, tight: r.tight }));
    assert.equal(problems.length, 0, `${problems.length} problems, first:\n${problems.slice(0, 15).join('\n')}`);
  });
}

for (const set of ['library', 'dsa', 'languages', 'gate']) {
  test(`mid-transition, Ink grammar (03 §G5): ${set} animations stay clear at t = 0.25, 0.5, 0.75`, async () => {
    const { mods, runs } = await H.loadRuns([set]);
    const problems = [];
    for (const r of runs) for (const w of [760, 330]) problems.push(...H.midframes(mods, r.frames, w, r.id, { foresight: true, ink: true, tight: r.tight }));
    assert.equal(problems.length, 0, `${problems.length} problems, first:\n${problems.slice(0, 15).join('\n')}`);
  });
}

test('mid-transition: neighbours trading places pass clear of each other (one over, one under)', async () => {
  const { mods } = await H.loadRuns([]);
  const path = require('node:path');
  const { pathToFileURL } = require('node:url');
  const R = await import(pathToFileURL(path.join(__dirname, '..', 'client', 'src', 'motion', 'record.ts')).href);
  const m = R.motion({ id: 't', eyebrow: 'x', title: 'x' });
  const A = m.array('A', [3, 1, 2]);
  m.step('a');
  A.swap(0, 1);
  m.step('neighbours');
  A.swap(0, 2);
  m.step('two apart');
  const lesson = m.done();
  for (const w of [880, 330]) assert.deepEqual(H.midframes(mods, lesson.frames, w, 'swap', { foresight: true }), []);
});
