'use strict';
/*
  Nexora Motion, over a whole run (docs/engineering/VISUALS.md §1.2 and §6.3):
  with foresighted layout (every structure keeps one place for the run), the
  landmarks of every animation on the site never move, and a box moves only
  on a step where something in its own structure changed. Every frame at rest
  is also clean in that layout: no overlaps, no arrow through a box, and
  pointer tags and arrow labels never on each other, on a box or under an arrow. The checks live in helpers/motion-check.js.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const H = require('./helpers/motion-check.js');

for (const set of ['library', 'dsa', 'languages', 'gate']) {
  test(`stability: ${set} animations keep their landmarks, only move what changed, and keep labels clear`, async () => {
    const { mods, runs } = await H.loadRuns([set]);
    const problems = [];
    for (const r of runs)
      for (const w of [760, 330]) {
        const lays = H.layOut(mods, r.frames, w, { foresight: true, tight: r.tight });
        problems.push(...H.stability(mods, r.frames, w, r.id, { lays }), ...H.rest(mods, r.frames, w, r.id, { lays }), ...H.labels(mods, r.frames, w, r.id, { lays }));
      }
    assert.equal(problems.length, 0, `${problems.length} problems, first:\n${problems.slice(0, 15).join('\n')}`);
  });
}

test('foresight: a structure that appears later already has its place, and pictures that replace each other share one', async () => {
  const { mods } = await H.loadRuns([]);
  const path = require('node:path');
  const { pathToFileURL } = require('node:url');
  const R = await import(pathToFileURL(path.join(__dirname, '..', 'client', 'src', 'motion', 'record.ts')).href);
  const m = R.motion({ id: 't', eyebrow: 'x', title: 'x' });
  m.array('A', [1, 2, 3]);
  m.step('one');
  m.stack('S', [4]);
  m.step('a stack appears');
  const lesson = m.done();
  const { L } = mods;
  const met = L.measureFrames(lesson.frames);
  const lays = L.layoutRun(lesson.frames, met, 880, { foresight: true });
  const a0 = lays[0].blocks[lesson.frames[0].structures[0].order[0]];
  const a1 = lays[1].blocks[lesson.frames[0].structures[0].order[0]];
  assert.deepEqual([a0.x, a0.y], [a1.x, a1.y], 'the array does not move when the stack arrives');
  const slots = L.planSlots(lesson.frames, met, 880);
  assert.ok(slots.has('S') && slots.has('A'));
});

test('tight: only a tight picture gives up the room for a pointer nobody uses', async () => {
  const { mods } = await H.loadRuns([]);
  const path = require('node:path');
  const { pathToFileURL } = require('node:url');
  const R = await import(pathToFileURL(path.join(__dirname, '..', 'client', 'src', 'motion', 'record.ts')).href);
  const m = R.motion({ id: 't', eyebrow: 'x', title: 'x' });
  m.array('A', [1, 2, 3]);
  m.step('one');
  const { frames } = m.done();
  const height = (opts) => H.layOut(mods, frames, 760, { foresight: true, ...opts })[0].bounds.h;
  // The room for a tag is part of every other picture on the site (the approved ones in tests/engineering-shots too).
  assert.ok(height({}) >= height({ tight: true }) + 20, `${height({})} against ${height({ tight: true })}`);
});
