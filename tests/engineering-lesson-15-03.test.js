'use strict';
/*
  Lesson 15-03, "What is a program, and how does code become something
  running?" (content/engineering/15-from-zero/03-what-is-a-program;
  docs/engineering/modules/15.md), and what it is built on: jsrun's reading
  (knob `read`, jsrun 1.3.0: the words, then the tree), the program story
  (a step per statement and per call) and the Reading view, checked like
  every animation (VISUALS.md §6) at 880 and 330 px in English and the
  pseudo-language.

  Every scene plays what its text says: line 5 works out price + 2 before
  show is called; the syntax errors stop the reader before any line runs (at
  line 4, and at the } on line 3 for the missing bracket); the runtime
  error waits until line 4, after Hello; the toy machine shows 42.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const H = require('./helpers/motion-check.js');

const ROOT = path.join(__dirname, '..');
const DIR = path.join(ROOT, 'content/engineering/15-from-zero/03-what-is-a-program');
const src = (rel) => import(pathToFileURL(path.join(ROOT, rel)).href);
const catalogs = {
  en: JSON.parse(fs.readFileSync(path.join(ROOT, 'client/src/engineering/i18n/en.json'), 'utf8')),
  pseudo: JSON.parse(fs.readFileSync(path.join(ROOT, 'client/src/engineering/i18n/pseudo.json'), 'utf8')),
};

let mods;
async function load() {
  if (mods) return mods;
  const [S, story, scenes, deeper, read, view, T, L, C, R] = await Promise.all([
    src('client/src/engineering/lesson/scene.ts'),
    src('client/src/engineering/views/time/story.ts'),
    src(path.relative(ROOT, path.join(DIR, 'scenes.ts'))),
    src(path.relative(ROOT, path.join(DIR, 'deeper.ts'))),
    src('client/src/engineering/engines/jsrun/core/read.ts'),
    src('client/src/engineering/views/read/read.ts'),
    src('client/src/engineering/i18n/t.ts'),
    src('client/src/motion/layout.ts'),
    src('client/src/motion/choreo.ts'),
    src('client/src/motion/route.ts'),
  ]);
  const deps = { sandbox: () => Promise.reject(new Error('no server in a program story')) };
  const play = (scene) => story.playStory(S.sceneRecord({ lesson: { code: [] }, files: {} }, scene), deps);
  const runs = {};
  for (const name of ['program', 'typo', 'noOperator', 'bracket']) runs[name] = await play(scenes[name]);
  mods = { S, story, scenes, deeper, read, view, play, runs, deps, t: (lang) => T.createT({ lang, catalogs }), mods: { L, C, R } };
  return mods;
}

const kinds = (run) => run.events.map((e) => e.kind);
const printed = (run) => run.events.filter((e) => e.kind === 'console').map((e) => e.data.text);

test('jsrun reads a program before it runs it: its words, then its tree', async () => {
  const { read } = await load();
  const words = read.readWords("let price = 40\nshow(price + 'x')\n");
  assert.deepEqual(words.map((w) => [w.text, w.kind]), [['let', 'keyword'], ['price', 'name'], ['=', 'symbol'], ['40', 'number'], ['show', 'name'], ['(', 'symbol'], ['price', 'name'], ['+', 'symbol'], ["'x'", 'text'], [')', 'symbol']]);
  assert.deepEqual([words[4].line, words[4].col], [2, 1]);
  const [decl, call] = read.readTree("let price = 40\nshow(price + 2)\n");
  assert.equal(decl.label, 'let price =');
  assert.equal(decl.children[0].value, 40);
  assert.equal(call.label, 'show( )');
  assert.equal(call.children[0].label, '+');
  assert.deepEqual(call.children[0].children.map((c) => c.label), ['price', '2']);
  assert.equal(call.children[0].text, 'price + 2');
  const fn = read.readTree('function show(amount) {\n  return amount\n}\n')[0];
  assert.deepEqual([fn.label, fn.line, fn.to], ['function show(amount)', 1, 3]);
  // anything without a shape of its own is one node with its own text: never wrong, only less detailed
  assert.equal(read.readTree('for (;;) break\n')[0].kind, 'other');
  assert.throws(() => read.readTree('let total = price tax\n'), SyntaxError);
});

test('the program story: words, tree, then a step per statement and per call', async () => {
  const { runs, scenes, play, story } = await load();
  const p = runs.program;
  assert.deepEqual(kinds(p).slice(0, 2), ['code.words', 'code.tree']);
  // steps: words, tree, line 4, line 5 (price + 2 first), show called with 42, line 2 prints
  assert.equal(p.steps.length, 6);
  const step = (i) => p.events.slice(p.steps[i].from, p.steps[i].to + 1);
  assert.deepEqual(step(2).map((e) => [e.kind, e.at?.line]), [['code.line', 4], ['var.set', 4]]);
  assert.deepEqual(step(3).map((e) => [e.kind, e.at?.line]), [['code.line', 5]], 'line 5 starts: no call yet');
  assert.deepEqual(step(4).map((e) => [e.kind, e.data.name ?? e.data.fn]), [['call.enter', 'show'], ['var.set', 'amount']]);
  assert.equal(step(4)[1].data.value, 42, 'show gets 42: price + 2 was worked out before the call');
  assert.deepEqual(printed(p), ['You pay 42']);
  // lines 1 to 3 do not run at the start: the first line run is 4
  assert.equal(p.events.find((e) => e.kind === 'code.line').at.line, 4);
  // the prediction waits before line 5 starts
  assert.equal(scenes.programAsk.at, 4);
  const asked = await story.playStory(story.firstActions(story.programStory(scenes.PROGRAM), 3), { sandbox: () => Promise.reject() });
  assert.equal(asked.steps.length, 3);
  assert.ok(!asked.events.some((e) => e.kind === 'call.enter'));
  // the same record always plays the same run
  assert.deepEqual((await play(scenes.program)).events, p.events);
});

test('a syntax error stops the reader before any line runs; a runtime error waits for its line', async () => {
  const { runs, scenes } = await load();
  const no = runs.noOperator;
  assert.deepEqual(kinds(no), ['code.words', 'error']);
  assert.equal(no.events[1].data.name, 'SyntaxError');
  assert.equal(no.events[1].at.line, 4, 'price tax: the reader stops at line 4');
  assert.deepEqual(printed(no), [], 'nothing is printed, not even Hello (the AI check)');
  assert.equal(no.steps.length, 2);
  const br = runs.bracket;
  assert.deepEqual(kinds(br), ['code.words', 'error']);
  assert.equal(br.events[1].at.line, 3, 'the missing ) on line 2 is noticed at the } on line 3');
  const ty = runs.typo;
  assert.deepEqual(printed(ty), ['Hello'], 'line 1 ran');
  const err = ty.events.find((e) => e.kind === 'error');
  assert.deepEqual([err.data.name, err.at.line], ['ReferenceError', 4]);
  assert.match(err.data.message, /taks/);
  // the prediction waits before line 4 runs: Hello is printed, no error yet
  assert.equal(scenes.typoAsk.at, ty.steps.length);
  const before = ty.events.filter((e) => e.action < scenes.typoAsk.at);
  assert.ok(before.some((e) => e.kind === 'console') && !before.some((e) => e.kind === 'error'));
});

test('the toy machine runs price + 2 compiled by hand and shows 42', async () => {
  const { scenes, play } = await load();
  const run = await play(scenes.compiled);
  assert.deepEqual(run.events.filter((e) => e.kind === 'machine.print').map((e) => e.data.value), [42]);
  assert.equal(run.events.at(-1).data.reason, 'stop');
});

test('the Reading view: words with their kinds, trees, values worked out from the inside, and where it stopped', async () => {
  const { runs, view, t } = await load();
  const en = t('en');
  const p = runs.program;
  const f = view.readFrames(p.events, p.steps, en);
  assert.equal(f.length, p.steps.length, 'one picture per step');
  for (const fr of f) assert.ok(Object.keys(fr.blocks).length > 0, 'no step has an empty stage');
  const values = (fr, id) => Object.values(fr.blocks).filter((b) => b.of === id).map((b) => b.fields[0].value);
  const tones = (fr, id) => Object.values(fr.blocks).filter((b) => b.of === id).map((b) => b.tone);
  // words: line 4 is let, price, =, 40 with their kinds under them
  assert.deepEqual(values(f[0], 'w4'), ['let', 'price', '=', '40']);
  assert.deepEqual(Object.values(f[0].blocks).filter((b) => b.of === 'w4').map((b) => b.under), ['keyword', 'name', 'symbol', 'number']);
  // the tree replaces the words
  assert.ok(!f[1].structures.some((s) => s.id === 'w4'));
  assert.deepEqual(f[1].structures.map((s) => [s.id, s.title]), [['s0', 'Lines 1 to 3'], ['s1', 'Line 4'], ['s2', 'Line 5']]);
  // line 5: the inside first (price → 40, + → 42), the call not yet
  assert.deepEqual(values(f[3], 's2'), ['show( )', '+ → 42', 'price → 40', '2']);
  assert.deepEqual(tones(f[3], 's2'), ['active', 'done', 'done', 'base']);
  // then show is called with 42, and line 2 prints
  assert.equal(values(f[4], 's2')[0], 'show(42)');
  assert.deepEqual(f[4].vars, { price: '40', amount: '42' });
  assert.equal(values(f[5], 's0')[1], "console.log('You pay 42')");
  assert.deepEqual(values(f[5], 'out'), ['You pay 42']);
  assert.equal(view.stepTitle(p.events, p.steps, 3, en), 'Line 5 starts with the inside: price + 2 gives 42');
  assert.equal(view.stepTitle(p.events, p.steps, 4, en), 'show is called with amount = 42');
  // a syntax error: the words stay, the word where the reader stopped is marked
  const no = runs.noOperator;
  const g = view.readFrames(no.events, no.steps, en).at(-1);
  const w4 = Object.values(g.blocks).filter((b) => b.of === 'w4');
  assert.deepEqual(w4.filter((b) => b.tone === 'error').map((b) => b.fields[0].value), ['tax']);
  assert.ok(g.structures.some((s) => s.id === 'err' && s.title === 'The reader stopped: nothing ran'));
  // a runtime error: the name with no value is marked in its tree
  const ty = runs.typo;
  const h = view.readFrames(ty.events, ty.steps, en).at(-1);
  assert.deepEqual(Object.values(h.blocks).filter((b) => b.of === 's3' && b.tone === 'error').map((b) => b.fields[0].value), ['let total =', 'taks']);
  assert.deepEqual(values(h, 'out'), ['Hello']);
});

for (const lang of ['en', 'pseudo'])
  test(`the Reading view (${lang}): clean at rest, mid-move and over the run, at 880 and 330 px`, async () => {
    const { runs, view, t, mods: m } = await load();
    const tr = t(lang);
    const problems = [];
    for (const [name, r] of Object.entries(runs)) {
      const frames = view.readFrames(r.events, r.steps, tr);
      for (const w of [880, 330]) {
        const lays = H.layOut(m, frames, w, { wrap: true, foresight: true });
        problems.push(...H.rest(m, frames, w, name, { lays }), ...H.midframes(m, frames, w, name, { lays }), ...H.stability(m, frames, w, name, { lays }), ...H.labels(m, frames, w, name, { lays }));
      }
    }
    assert.deepEqual(problems.slice(0, 12), [], `${problems.length} problems`);
  });

test('the Go deeper checks', async () => {
  const { deeper } = await load();
  assert.equal(await deeper.sumThree('load 13\nadd 14\nadd 15\nprint\nstop'), true);
  assert.equal(await deeper.sumThree('load 13\nadd 15\nadd 14\nprint\nstop'), true, 'any order of the sum');
  assert.equal(await deeper.sumThree('load 5\nprint\nstop\n0\n0\n18'), false, 'a fixed 18 fails the second set of numbers');
  assert.equal(await deeper.sumThree('load 13\nadd 14\nprint\nstop'), false);
  assert.equal(await deeper.sumThree(42), false);
  assert.equal(deeper.treeOrder('price, 2, +, show'), true);
  assert.equal(deeper.treeOrder('show, price, +, 2'), false);
});
