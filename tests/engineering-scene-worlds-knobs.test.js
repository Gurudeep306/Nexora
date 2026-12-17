'use strict';
/*
  Two worlds and a scene's own knobs in a lesson (lane A's ask 2,
  docs/engineering/HANDOFF.md §4; client/src/engineering/lesson/scene.ts):
  world B is the scene with its own server version or actions; a knob scene's
  values give its actions through `vary`, the defaults when none are chosen;
  names come from the lesson's `label scene.<scene>.<key>` blocks. Played for
  real on the fixture lesson's shop with the engines.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const ROOT = path.join(__dirname, '..');
const src = (rel) => import(pathToFileURL(path.join(ROOT, 'client', 'src', rel)).href);
const DIR = path.join(ROOT, 'tests/fixtures/engineering/content/02-http/01-refresh-warning');

const cart = { type: 'navigate', url: 'https://shop.example/cart' };
const pay = { type: 'submit', selector: '#pay' };

function bundle(blocks = {}) {
  const lesson = JSON.parse(fs.readFileSync(path.join(DIR, 'lesson.json'), 'utf8'));
  const files = {};
  for (const f of [...lesson.code, ...(lesson.support ?? [])]) files[f] = fs.readFileSync(path.join(DIR, f), 'utf8');
  return { lesson, lang: 'en', blocks, files, scenes: {} };
}

/** pays `times` times */
const knobScene = {
  views: ['browser', 'wire'],
  parts: [],
  actions: [cart, pay],
  knobs: [{ id: 'times', label: 'times', values: [1, 2, 3] }],
  // each payment opens the cart first (after paying, the page is the thank-you page)
  vary: (v) => Array.from({ length: Number(v.times) }, () => [cart, pay]).flat(),
};

test('world B is the scene with its own entry and actions; names come from the lesson\'s label blocks', async () => {
  const S = await src('engineering/lesson/scene.ts');
  const b = bundle({ 'label scene.twice.a': 'Pay once', 'label scene.twice.b': 'Pay twice' });
  const scene = { views: ['wire'], parts: [], actions: [cart, pay], worlds: { b: { actions: [cart, pay, pay] }, view: 'wire', labels: ['a', 'b'] } };
  const [A, B] = S.worldRecords(b, scene);
  assert.equal(A.actions.length, 2);
  assert.equal(B.actions.length, 3);
  assert.equal(A.inputs.entry, B.inputs.entry, 'the same server when world B names no entry of its own');
  assert.equal(S.sceneLabel(b, 'twice', 'b'), 'Pay twice');
  assert.equal(S.sceneLabel(b, 'twice', 'missing'), 'missing', 'a missing label shows its key, so it is noticed');
});

test('a knob scene: the defaults give its opening actions; chosen values give theirs; unknown values fall back', async () => {
  const S = await src('engineering/lesson/scene.ts');
  const b = bundle({ 'label scene.payTimes.times': 'Times paid' });
  const record = S.sceneRecord(b, knobScene);
  assert.equal(S.variedRecord(record, knobScene).actions.length, 2, 'the default (1) pays once');
  assert.equal(S.variedRecord({ ...record, knobs: { times: 3 } }, knobScene).actions.length, 6);
  assert.equal(S.variedRecord({ ...record, knobs: { times: 99 } }, knobScene).actions.length, 2, 'a value the knob does not allow is its default');
  const [k] = S.sceneKnobs(b, 'payTimes', knobScene);
  assert.equal(k.name, 'Times paid');
  const K = await src('engineering/views/knobs/knobs.ts');
  const t = (id) => `[${id}]`;
  assert.equal(K.knobName(t, k), 'Times paid', 'a lesson knob shows its own name');
  assert.equal(K.knobName(t, { id: 'latencyMs', label: 'eng.ui.knobs.latency', values: [20] }), '[eng.ui.knobs.latency]');
  assert.match(K.changedText(t, [k], { times: 1 }, { times: 3 }), /^Times paid: 3$/);
  // a scene without knobs keeps its record
  assert.equal(S.variedRecord(record, { views: [], parts: [], actions: [cart] }), record);
});

test('played with the engines: two orders in world B, and a knob turn changes only what it should', async () => {
  const S = await src('engineering/lesson/scene.ts');
  const { playStory } = await src('engineering/views/time/story.ts');
  const { storyDeps } = await import(pathToFileURL(path.join(ROOT, 'scripts/engineering/views-fixtures.mjs')).href);
  const deps = await storyDeps();
  const b = bundle();
  // the fixture's shop stores nothing: count the payments that reached the server
  const orders = (run) => run.events.filter((e) => e.kind === 'http.request' && e.data.method === 'POST').length;
  const scene = { views: ['wire'], parts: [], actions: [cart, pay], worlds: { b: { actions: [cart, pay, cart, pay] }, view: 'wire', labels: ['a', 'b'] } };
  const [A, B] = S.worldRecords(b, scene);
  const [ra, rb] = await Promise.all([playStory(A, deps), playStory(B, deps)]);
  assert.equal(orders(ra), 1);
  assert.equal(orders(rb), 2);
  const base = S.sceneRecord(b, knobScene);
  const once = await playStory(S.variedRecord(base, knobScene), deps);
  const thrice = await playStory(S.variedRecord({ ...base, knobs: { times: 3 } }, knobScene), deps);
  assert.equal(orders(once), 1);
  assert.equal(orders(thrice), 3);
  // the same values always give the same run
  const again = await playStory(S.variedRecord({ ...base, knobs: { times: 3 } }, knobScene), deps);
  assert.deepEqual(again.events, thrice.events);
});
