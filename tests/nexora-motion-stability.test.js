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

for (const set of ['library', 'dsa', 'gate']) {
  test(`stability: ${set} animations keep their landmarks, only move what changed, and keep labels clear`, async () => {
    const { mods, runs } = await H.loadRuns([set]);
    const problems = [];
    for (const r of runs)
      for (const w of [760, 330]) {
        const lays = H.layOut(mods, r.frames, w, { foresight: true });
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

test('a titled row whose cells carry addresses above them keeps the title clear of them, all run', async () => {
  const { mods } = await H.loadRuns([]);
  const path = require('node:path');
  const { pathToFileURL } = require('node:url');
  const R = await import(pathToFileURL(path.join(__dirname, '..', 'client', 'src', 'motion', 'record.ts')).href);
  const m = R.motion({ id: 't', eyebrow: 'x', title: 'x' });
  m.array('arr', [12, 7, 30], { title: 'arr (int, 4 bytes each)' });
  m.step('plain');
  m.step('with addresses');
  const lesson = m.done();
  // Addresses only in the second frame, the way a trace adds them.
  const f1 = lesson.frames[1];
  f1.structures[0].order.forEach((id, i) => (f1.blocks[id] = { ...f1.blocks[id], caption: String(4096 + 4 * i) }));
  const { L } = mods;
  const met = L.measureFrames(lesson.frames);
  const lays = L.layoutRun(lesson.frames, met, 880, { foresight: true });
  const id = f1.structures[0].order[0];
  const title = lays[1].titles.find((t) => t.id === f1.structures[0].id);
  // The caption's baseline sits 9px over the cell; its capitals reach about 10px higher.
  assert.ok(lays[1].blocks[id].y - 9 - 10 >= title.y + 3, 'the address line sits under the title, not on it');
  assert.equal(lays[0].blocks[id].y, lays[1].blocks[id].y, 'the row does not move when the addresses appear');
});
