'use strict';
/*
  Lesson 02-03, "PUT, PATCH or POST?"
  (content/engineering/02-http/03-put-patch-post; docs/engineering/modules/02.md):
  - its code is the shop's own files, byte for byte, and the AI's handler is
    the free model's answer, unchanged;
  - every scene plays the story its text tells: the incident (PUT with only
    the pin code leaves only the pin code), the three ways (PUT replaces,
    PATCH merges, POST makes address 2), each sent twice after a lost answer
    (only POST changes the result), "add ₹50" sent twice gives ₹100, the
    merge-patch fix, the 415 with Accept-Patch, and the AI's merging PUT
    keeping the old landmark;
  - the shop's mergePatch follows RFC 7396's examples, and Go deeper p3
    accepts a right patch and refuses wrong ones.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const ROOT = path.join(__dirname, '..');
const SHOP = path.join(ROOT, 'content/engineering/apps/shop');
const DIR = path.join(ROOT, 'content/engineering/02-http/03-put-patch-post');
const read = (...p) => fs.readFileSync(path.join(...p), 'utf8');
const src = (rel) => import(pathToFileURL(path.join(ROOT, rel)).href);

test('02-03 uses the shop\'s own files, unchanged, and is published', () => {
  const lesson = JSON.parse(read(DIR, 'lesson.json'));
  for (const f of ['server-addresses.js', 'account.js', 'merge-patch.js']) assert.equal(read(DIR, 'code', f), read(SHOP, f), `code/${f} is the shop's ${f}`);
  assert.equal(lesson.draft, undefined, 'published: it passed every gate (HANDOFF.md §1.2)');
  // The AI's handler is shown in en.md and run from code/server-ai.js: the same text.
  const shown = /```js\n(app\.put[\s\S]*?\n\}\);)\n```/.exec(read(DIR, 'en.md'))[1];
  assert.ok(read(DIR, 'code/server-ai.js').includes(shown), 'server-ai.js runs the handler en.md shows, unchanged');
});

let mods;
async function load() {
  if (mods) return mods;
  const [S, story, F, scenes] = await Promise.all([
    src('client/src/engineering/lesson/scene.ts'),
    src('client/src/engineering/views/time/story.ts'),
    src('scripts/engineering/views-fixtures.mjs'),
    src('content/engineering/02-http/03-put-patch-post/scenes.ts'),
  ]);
  const lesson = JSON.parse(read(DIR, 'lesson.json'));
  const files = {};
  for (const f of [...lesson.code, ...lesson.support]) files[f] = read(DIR, f);
  const deps = await F.storyDeps();
  const play = (name) => story.playStory(S.sceneRecord({ lesson, files }, scenes[name]), deps);
  mods = { scenes, play };
  return mods;
}
const of = (run, kind) => run.events.filter((e) => e.kind === kind);
const stored = (run, store, id) => of(run, 'db.set').concat(of(run, 'db.insert')).filter((e) => e.data.store === store && (e.data.key ?? e.data.id) === id).sort((a, b) => a.seq - b.seq).at(-1)?.data.row;
const page = (run) => of(run, 'http.receive').at(-1).data.body;
const writes = (run) => of(run, 'http.send').filter((e) => e.data.method !== 'GET').map((e) => e.data.method);
const FULL = { name: 'Asha Rao', line: '14 Lake Road', landmark: 'Opposite the bus stand', city: 'Pune' };

test('02-03: the incident and the three ways', async () => {
  const { play } = await load();

  const incident = await play('incident');
  assert.deepEqual(stored(incident, 'addresses', '1'), { pin: '411038', id: '1' }, 'PUT with only the pin code leaves only the pin code');
  assert.equal(of(incident, 'http.receive').at(-2).data.status, 200, 'and the answer is 200 OK');
  assert.match(page(incident), /<a id="address-1" href="\/addresses\/1">411038<\/a>/, 'the address book shows only the pin code');

  const three = await play('threeWays');
  const sent = of(three, 'http.send').filter((e) => e.data.method !== 'GET');
  assert.deepEqual(sent.map((e) => `${e.data.method} ${new URL(e.data.url).pathname}`), ['POST /addresses', 'PUT /addresses/1', 'PATCH /addresses/1', 'POST /addresses']);
  const answers = of(three, 'http.receive').filter((e) => !e.data.url.endsWith('/account'));
  assert.deepEqual(answers.map((e) => e.data.status), [201, 200, 200, 201]);
  assert.equal(answers[3].data.headers.find(([n]) => n.toLowerCase() === 'location')?.[1], '/addresses/2', 'POST answers 201 with the new address in Location');
  assert.deepEqual(stored(three, 'addresses', '1'), { ...FULL, pin: '411045', id: '1' }, 'PUT replaced, then PATCH changed only the pin code');
  assert.deepEqual(stored(three, 'addresses', '2'), { ...FULL, pin: '411057', id: '2' }, 'POST made address 2');
});

test('02-03: each method sent twice after a lost answer; the credit patch', async () => {
  const { play } = await load();

  const lost = await play('lostAll');
  assert.deepEqual(writes(lost), ['POST', 'PUT', 'PUT', 'PATCH', 'PATCH', 'POST', 'POST']);
  assert.equal(of(lost, 'http.lost').length, 3, 'one lost answer for each method');
  assert.deepEqual(stored(lost, 'addresses', '1'), { ...FULL, pin: '411038', id: '1' }, 'two PUTs and two PATCHes leave address 1 as one would');
  assert.equal(of(lost, 'db.insert').length, 3, 'the saved address, then the two POSTs: addresses 2 and 3');
  assert.match(page(lost), /address-3/, 'the address book shows three addresses');

  const credit = await play('creditAll');
  assert.deepEqual(of(credit, 'db.set').map((e) => e.data.row.rupees), [50, 100], 'add ₹50, sent twice: ₹100 (predict-2)');
  assert.equal(of(credit, 'http.lost').length, 1);

  const asked = await play('incidentAsk');
  assert.deepEqual(stored(asked, 'addresses', '1'), { pin: '411038', id: '1' }, 'predict-3 asks about the incident');
});

test('02-03: the fix, the 415, and the AI\'s PUT', async () => {
  const { play, scenes } = await load();

  const fixed = await play('fixed');
  assert.deepEqual(writes(fixed), ['POST', 'PATCH', 'PATCH']);
  assert.equal(of(fixed, 'http.send')[2].data.headers.find(([n]) => n === 'Content-Type')[1], 'application/merge-patch+json');
  assert.equal(of(fixed, 'http.lost').length, 1);
  const sets = of(fixed, 'db.set').map((e) => e.data.row);
  assert.deepEqual(sets, [{ ...FULL, pin: '411038', id: '1' }, { ...FULL, pin: '411038', id: '1' }], 'the merge patch keeps every field, and the repeat changes nothing');

  const wrong = await play('wrongType');
  const refused = of(wrong, 'http.receive').at(-1).data;
  assert.equal(refused.status, 415);
  assert.equal(refused.headers.find(([n]) => n.toLowerCase() === 'accept-patch')?.[1], 'application/merge-patch+json');
  assert.equal(of(wrong, 'db.set').length, 0, 'nothing is changed');

  const ai = await play('aiMerge');
  const answer = JSON.parse(of(ai, 'http.receive').filter((e) => e.data.url.endsWith('/addresses/1')).at(-1).data.body);
  assert.equal(answer.line, '7 Hill View');
  assert.equal(answer.landmark, 'Opposite the bus stand', 'the old landmark survives a whole-address PUT without one');
  assert.match(page(ai), /7 Hill View, Opposite the bus stand/);

  assert.equal(scenes.lostAsk.at, 3);
  assert.equal(scenes.creditAsk.at, 2);
  assert.equal(scenes.incidentAsk.at, 3);
});

test('02-03: mergePatch follows RFC 7396, and Go deeper p3 checks the patch', async () => {
  const { mergePatch, readPatch } = await src('content/engineering/apps/shop/merge-patch.js');
  // RFC 7396, Appendix A, a selection of its test cases
  const cases = [
    [{ a: 'b' }, { a: 'c' }, { a: 'c' }],
    [{ a: 'b' }, { b: 'c' }, { a: 'b', b: 'c' }],
    [{ a: 'b' }, { a: null }, {}],
    [{ a: 'b', b: 'c' }, { a: null }, { b: 'c' }],
    [{ a: ['b'] }, { a: 'c' }, { a: 'c' }],
    [{ a: 'c' }, { a: ['b'] }, { a: ['b'] }],
    [{ a: { b: 'c' } }, { a: { b: 'd', c: null } }, { a: { b: 'd' } }],
    [{ a: [{ b: 'c' }] }, { a: [1] }, { a: [1] }],
    [['a', 'b'], ['c', 'd'], ['c', 'd']],
    [{ a: 'b' }, ['c'], ['c']],
    [{ a: 'foo' }, null, null],
    [{ a: 'foo' }, 'bar', 'bar'],
    [{ e: null }, { a: 1 }, { e: null, a: 1 }],
    [[1, 2], { a: 'b', c: null }, { a: 'b' }],
    [{}, { a: { bb: { ccc: null } } }, { a: { bb: {} } }],
  ];
  for (const [target, patch, result] of cases) assert.deepEqual(mergePatch(target, patch), result, `${JSON.stringify(target)} + ${JSON.stringify(patch)}`);
  assert.equal(readPatch('[1]'), null, 'a list is not a patch for an address');
  assert.equal(readPatch('{'), null);

  const { addressPatch } = await src('content/engineering/02-http/03-put-patch-post/deeper.ts');
  assert.equal(addressPatch('{"landmark":null,"pin":"411038","contact":{"phone":"+91 20 2555 0199"}}'), true);
  assert.equal(addressPatch('{"pin":"411038","contact":{"phone":"+91 20 2555 0199"}}'), false, 'the landmark must go');
  assert.equal(addressPatch('{"landmark":null,"pin":"411038","contact":{"phone":"+91 20 2555 0199","email":null}}'), false, 'the email must stay');
  assert.equal(addressPatch(null), false);
});
