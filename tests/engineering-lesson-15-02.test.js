'use strict';
/*
  Lesson 15-02, "How is everything stored as numbers?"
  (content/engineering/15-from-zero/02-stored-as-numbers; docs/engineering/modules/15.md):
  every scene plays what its text says (Asha's four bytes, आशा's nine, the
  orange pixel, 250 + 10 = 4, 300 kept as 44, प्रिया cut in the middle
  of a character, नमस्ते's 18 bytes), "type your own" puts the learner's word
  in place of the scene's text, and the Go deeper checks accept right answers
  and refuse wrong ones.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const ROOT = path.join(__dirname, '..');
const DIR = path.join(ROOT, 'content/engineering/15-from-zero/02-stored-as-numbers');
const src = (rel) => import(pathToFileURL(path.join(ROOT, rel)).href);

let mods;
async function load() {
  if (mods) return mods;
  const [S, story, scenes, deeper] = await Promise.all([src('client/src/engineering/lesson/scene.ts'), src('client/src/engineering/views/time/story.ts'), src(path.relative(ROOT, path.join(DIR, 'scenes.ts'))), src(path.relative(ROOT, path.join(DIR, 'deeper.ts')))]);
  const play = async (scene) => story.playMachine(S.sceneRecord({ lesson: { code: [] }, files: {} }, scene));
  mods = { S, scenes, deeper, play };
  return mods;
}

/** The cells after the whole scene: the start, then every change. */
function cellsAfter(run) {
  const cells = [...run.events.find((e) => e.kind === 'machine.start').data.cells];
  for (const e of run.events) {
    if (e.kind === 'machine.set') cells[e.data.cell] = e.data.to;
    if (e.kind === 'machine.encode') e.data.chars.flatMap((c) => c.bytes).slice(0, 16 - e.data.cell).forEach((b, i) => (cells[e.data.cell + i] = b));
    if (e.kind === 'machine.step') for (const w of e.data.wrote) if (w.at !== 'acc') cells[w.at] = w.to;
  }
  return cells;
}

test('each scene plays what the lesson says', async () => {
  const { scenes, play } = await load();
  assert.deepEqual(cellsAfter(await play(scenes.asha)).slice(0, 5), [65, 115, 104, 97, 0], 'Asha is 65, 115, 104, 97');
  const both = await play(scenes.ashaBoth);
  const hindi = both.events.filter((e) => e.kind === 'machine.encode')[1].data;
  assert.equal(hindi.bytes, 9, 'आशा is nine bytes');
  assert.deepEqual(hindi.chars.map((c) => c.bytes.length), [3, 3, 3]);
  assert.deepEqual(hindi.chars[0].bytes, [224, 164, 134], 'आ is 224 164 134');
  assert.equal(both.steps.length, 3);
  assert.equal(scenes.ashaBothAsk.at, 3, 'the prediction waits before आशा is written');
  const shades = cellsAfter(await play(scenes.shades));
  assert.deepEqual(shades.slice(0, 4), [255, 128, 0, 51], 'cells 0 to 2 become an orange pixel; cell 3 keeps its grey');
  assert.equal(scenes.shades.machine.at(-1), 255, 'the greys end in white');
  const add = await play(scenes.addRun);
  assert.deepEqual(add.events.filter((e) => e.kind === 'machine.print').map((e) => e.data.value), [4], '250 + 10 shows 4');
  const big = await play(scenes.bigAll);
  assert.equal(cellsAfter(big)[13], 44, '300 is kept as 44');
  assert.equal(scenes.bigAsk.at, big.steps.length, 'the prediction waits before the 300');
  const long = (await play(scenes.tooLong)).events.find((e) => e.kind === 'machine.encode').data;
  assert.equal(long.bytes, 18);
  assert.equal(long.fit, false);
  assert.equal(cellsAfter(await play(scenes.tooLong))[15], 224, 'cell 15 holds the first byte of ा');
  const namaste = (await play(scenes.namaste)).events.find((e) => e.kind === 'machine.encode').data;
  assert.equal(namaste.bytes, 18, 'नमस्ते is 18 bytes, not the 15 the AI said');
  assert.equal(namaste.chars.length, 6);
});

test('type your own: the learner\'s word replaces the scene\'s text, and only on a type scene', async () => {
  const { S, scenes, play } = await load();
  const mine = S.typedScene(scenes.nameAsha, 'Ravi');
  assert.deepEqual(cellsAfter(await play(mine)).slice(0, 4), [82, 97, 118, 105]);
  assert.equal(S.typedScene(scenes.nameAsha, null), scenes.nameAsha, 'nothing typed: the scene as written');
  assert.equal(scenes.nameAsha.actions[0].text, 'Asha', 'the scene itself is unchanged');
  const long = S.typedScene(scenes.nameAsha, 'x'.repeat(100));
  assert.equal(long.actions[0].text.length, S.TYPED_MAX, 'a long word is cut to TYPED_MAX characters');
  assert.equal([...S.typedScene(scenes.nameAsha, '😀'.repeat(30)).actions[0].text].length, S.TYPED_MAX, 'cut by characters, never in the middle of one');
  assert.equal(S.typedScene({ views: ['browser'], parts: [] }, 'x').views[0], 'browser', 'a scene with no machine is left alone');
});

test('Go deeper checks', async () => {
  const { deeper } = await load();
  assert.ok(deeper.aaBytes('224 164 134') && deeper.aaBytes(' 224, 164, 134 '));
  for (const a of ['134 164 224', '224 164', '2310', '', 7]) assert.equal(deeper.aaBytes(a), false, String(a));
  assert.equal(await deeper.showHi('load 5\nprint\nload 6\nprint\nstop\n72\n105'), true);
  for (const a of ['load 5\nprint\nload 6\nprint\njump 0\n72\n105', 'Hi', 'add', '', null]) assert.equal(await deeper.showHi(a), false, String(a));
  for (const a of ['1114111', '1,114,111', 'U+10FFFF', '0x10ffff', 1114111]) assert.equal(deeper.largestPoint(a), true, String(a));
  for (const a of ['2097151', 'U+1FFFFF', '65535', '', 0]) assert.equal(deeper.largestPoint(a), false, String(a));
});
