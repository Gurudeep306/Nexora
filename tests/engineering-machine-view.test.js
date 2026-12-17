'use strict';
/*
  The Machine and Bytes views (P42), checked like every animation
  (docs/engineering/VISUALS.md §6): at rest nothing overlaps, between
  pictures nothing passes through anything, landmarks stay put over a run,
  labels never sit on each other; at 880 and 330 px, in English and in the
  pseudo-language (40% longer). Played from real toy machine runs: the sum
  of 1 to 10 step by step, an overflow, a name written as bytes.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const H = require('./helpers/motion-check.js');

const ROOT = path.join(__dirname, '..');
const src = (rel) => import(pathToFileURL(path.join(ROOT, 'client', 'src', rel)).href);
const catalogs = {
  en: JSON.parse(fs.readFileSync(path.join(ROOT, 'client/src/engineering/i18n/en.json'), 'utf8')),
  pseudo: JSON.parse(fs.readFileSync(path.join(ROOT, 'client/src/engineering/i18n/pseudo.json'), 'utf8')),
};

const SUM = ['load 13', 'add 14', 'store 13', 'load 14', 'subtract 15', 'store 14', 'ifzero 8', 'jump 0', 'load 13', 'print', 'stop', 0, 0, 0, 3, 1];
const RUNS = {
  // the sum of 3, 2, 1, one instruction a step
  sum: [SUM, Array.from({ length: 30 }, () => ({ type: 'step' }))],
  overflow: [['load 14', 'add 15', 'print', 'stop', 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 250, 10], [{ type: 'step' }, { type: 'step' }, { type: 'step' }, { type: 'set', cell: 13, value: 300 }, { type: 'step' }]],
  // a loop that never stops, run in one go: 200 numbers shown, cut off at the step limit
  forever: [['print', 'jump 0', 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], [{ type: 'step' }, { type: 'run' }]],
  name: [[], [{ type: 'encode', text: 'Asha', cell: 0 }, { type: 'encode', text: 'आशा', cell: 0 }, { type: 'encode', text: 'Gurudeep Krishnan', cell: 0 }]],
};

let cache;
async function load() {
  if (cache) return cache;
  const [L, C, R, T, story, mv, bv] = await Promise.all([
    src('motion/layout.ts'),
    src('motion/choreo.ts'),
    src('motion/route.ts'),
    src('engineering/i18n/t.ts'),
    src('engineering/views/time/story.ts'),
    src('engineering/views/machine/machine.ts'),
    src('engineering/views/bytes/bytes.ts'),
  ]);
  const runs = {};
  for (const [name, [cells, actions]] of Object.entries(RUNS)) runs[name] = await story.playMachine(story.machineStory(cells, actions));
  cache = { mods: { L, C, R }, t: (lang) => T.createT({ lang, catalogs }), mv, bv, runs };
  return cache;
}

function check(mods, frames, name) {
  const problems = [];
  for (const w of [880, 330]) {
    const lays = H.layOut(mods, frames, w, { wrap: true, foresight: true });
    problems.push(...H.rest(mods, frames, w, name, { lays }), ...H.midframes(mods, frames, w, name, { lays }), ...H.stability(mods, frames, w, name, { lays }), ...H.labels(mods, frames, w, name, { lays }));
  }
  return problems;
}

for (const lang of ['en', 'pseudo'])
  test(`the Machine and Bytes views (${lang}): clean at rest, mid-move and over the run, at 880 and 330 px`, async () => {
    const { mods, t, mv, bv, runs } = await load();
    const tr = t(lang);
    const problems = [];
    for (const [name, r] of Object.entries(runs)) {
      problems.push(...check(mods, mv.machineFrames(r.events, r.steps, tr).frames, `machine ${name} ${lang}`));
      problems.push(...check(mods, bv.bytesFrames(r.events, r.steps, tr), `bytes ${name} ${lang}`));
    }
    assert.deepEqual(problems.slice(0, 12), [], `${problems.length} problems`);
  });

test('one picture per step, none empty; the pointer follows the instruction the machine is on', async () => {
  const { t, mv, bv, runs } = await load();
  const tr = t('en');
  for (const [name, r] of Object.entries(runs)) {
    const { frames, ids } = mv.machineFrames(r.events, r.steps, tr);
    assert.equal(frames.length, r.steps.length, `${name}: one machine picture per step`);
    assert.equal(ids.length, 16);
    const bytes = bv.bytesFrames(r.events, r.steps, tr);
    assert.equal(bytes.length, r.steps.length, `${name}: one bytes picture per step`);
    for (const f of [...frames, ...bytes]) assert.ok(Object.keys(f.blocks).length > 0, `${name}: an empty stage`);
  }
  const { frames, ids } = mv.machineFrames(runs.sum.events, runs.sum.steps, tr);
  const now = (f) => [...Array(16).keys()].filter((i) => f.blocks[`memory:c${i}:Runs next`].fields[0].value === 'now');
  assert.deepEqual(now(frames[0]), [0]);
  assert.deepEqual(now(frames[1]), [1]);
  // the program's cells show words; its numbers show numbers
  const cell = (f, i, col) => f.blocks[`memory:c${i}:${col}`].fields[0].value;
  assert.equal(cell(frames[0], 1, 'Number'), '62');
  assert.equal(cell(frames[0], 1, 'As an instruction'), 'add 14');
  assert.equal(cell(frames[0], 6, 'As an instruction'), 'if 0, go to 8');
  assert.equal(cell(frames[0], 14, 'Number'), '3');
  assert.equal(cell(frames[0], 14, 'As an instruction'), '–');
  // the last picture: 3 + 2 + 1 = 6 on the screen, the counter at 0
  const last = frames.at(-1);
  const vars = Object.values(last.blocks).filter((b) => b.of === 'cpu').map((b) => [b.caption, b.fields[0].value]);
  assert.deepEqual(vars, [['working number', '6'], ['screen', '6']]);
  assert.equal(cell(last, 13, 'Number'), '6');
  assert.equal(cell(last, 14, 'Number'), '0');
  // selecting a step's event lights its cell, and picking the cell selects it back
  const seq = runs.sum.events.find((e) => e.kind === 'machine.step' && e.data.pc === 2).seq;
  assert.equal(mv.blockForSeq(runs.sum.events, seq, ids), ids[2]);
  const step = runs.sum.steps.findIndex((s) => s.from <= seq && seq <= s.to);
  assert.equal(mv.seqOfBlock(runs.sum.events, runs.sum.steps, step, ids[2], ids), seq);
});

test('the Bytes view: UTF-8 rows, the bits, and what did not fit', async () => {
  const { t, bv, runs } = await load();
  assert.equal(bv.bits(5), '0000 0101');
  assert.equal(bv.bits(300), '1 0010 1100');
  assert.equal(bv.codePoint(0x906), 'U+0906');
  const tr = t('en');
  const frames = bv.bytesFrames(runs.name.events, runs.name.steps, tr);
  const rows = (f) => f.structures.find((s) => s.id === 'text').rows.map((r) => [0, 1, 2].map((c) => f.blocks[`text:${r}:${f.structures.find((s) => s.id === 'text').columns[c]}`].fields[0].value));
  assert.deepEqual(rows(frames[2]), [['आ', 'U+0906', '224 164 134'], ['श', 'U+0936', '224 164 182'], ['ा', 'U+093E', '224 164 190']]);
  const long = frames[3];
  const text = long.structures.find((s) => s.id === 'text');
  const tones = text.rows.map((r) => long.blocks[`text:${r}:${text.columns[0]}`].tone);
  assert.deepEqual(tones.filter((x) => x === 'warn').length, 1, 'the 17th byte did not fit');
  const o = bv.bytesFrames(runs.overflow.events, runs.overflow.steps, tr);
  const nums = o.at(-1).structures.find((s) => s.id === 'numbers');
  const cellsOf = (r) => nums.columns.map((c) => o.at(-1).blocks[`numbers:${r}:${c}`].fields[0].value);
  assert.deepEqual(nums.rows.map(cellsOf), [['260', '1 0000 0100', '4 (0000 0100)'], ['300', '1 0010 1100', '44 (0010 1100)']]);
});

test('a long run: the screen lists its last numbers and a count, and the step is titled by how it ended', async () => {
  const { mv, runs, t } = await load();
  const en = t('en');
  assert.equal(mv.screenText([1, 2, 3], en), '1, 2, 3');
  assert.equal(mv.screenText([1, 2, 3, 4, 5, 6, 7], en), '… 5, 6, 7 (7 shown)');
  const { events, steps } = runs.forever;
  assert.equal(mv.stepTitle(events, steps, 1, en), null, 'one instruction: its own line says what it did');
  assert.equal(mv.stepTitle(events, steps, 2, en), 'Stopped after 1000 instructions: the program never reached stop');
  const { frames } = mv.machineFrames(events, steps, en);
  const screen = Object.values(frames.at(-1).blocks).find((b) => b.caption === 'screen');
  assert.equal(screen.fields[0].value, '… 0, 0, 0 (500 shown)', 'the last frame shows the short screen text');
  assert.equal(screen.under, undefined, 'no "was" line under the screen');
});

test('a long step lists its first lines, how many it left out, and how it ended', async () => {
  const { mv, bv, runs, t } = await load();
  const en = t('en');
  const { events, steps } = runs.forever;
  const lines = mv.stepList(events, steps, 2, en);
  assert.equal(lines.length, mv.LIST_HEAD + 1 + mv.LIST_TAIL);
  assert.match(lines[mv.LIST_HEAD].text, /^… [\d,]+ more lines of this run, left out here$/);
  assert.equal(lines.at(-1).text, 'Stopped after 1000 instructions: the program never reached stop');
  for (let i = 1; i < lines.length; i++) assert.ok(lines[i].seq > lines[i - 1].seq, 'still in order');
  assert.ok(bv.stepList(events, steps, 2, en).length <= mv.LIST_HEAD + 1 + mv.LIST_TAIL);
  const run = await src('engineering/views/run.ts');
  const whole = mv.condense(run.stepLines(events, steps, 2, en, new Set(events.map((e) => e.kind))), en);
  assert.deepEqual(mv.condensedLines(events, steps, 2, en, new Set(events.map((e) => e.kind))), whole, 'writing out only the kept lines gives the same list');
  assert.equal(mv.stepList(runs.sum.events, runs.sum.steps, 3, en).length, 1, 'a short step is listed whole');
});
