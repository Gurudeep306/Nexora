'use strict';
/*
  Lesson 02-02, "What is actually inside a request and a response?"
  (content/engineering/02-http/02-inside-a-request; docs/engineering/modules/02.md):
  - its code is the shop's own files, byte for byte;
  - every scene plays the story its text tells, with the numbers the text
    quotes (Content-Length 426, 9, 15 and 46; 400 without Host; 31 bytes
    read and 47 left over from the AI's request; an order with no item when
    JSON is labelled as a form, and a 400 from the checking shop);
  - Go deeper p3 accepts a valid request and refuses broken ones, through
    the same HTTP/1.1 reader the shop's server uses.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const ROOT = path.join(__dirname, '..');
const SHOP = path.join(ROOT, 'content/engineering/apps/shop');
const DIR = path.join(ROOT, 'content/engineering/02-http/02-inside-a-request');
const read = (...p) => fs.readFileSync(path.join(...p), 'utf8');
const src = (rel) => import(pathToFileURL(path.join(ROOT, rel)).href);

test('02-02 uses the shop\'s own files, unchanged', () => {
  const lesson = JSON.parse(read(DIR, 'lesson.json'));
  for (const f of [...lesson.code, ...lesson.support]) assert.equal(read(DIR, f), read(SHOP, path.basename(f)), `${f} is the shop's ${path.basename(f)}`);
  assert.equal(lesson.draft, undefined, 'published: it passed every gate (HANDOFF.md §1.2)');
});

let mods;
async function load() {
  if (mods) return mods;
  const [S, story, F, scenes] = await Promise.all([
    src('client/src/engineering/lesson/scene.ts'),
    src('client/src/engineering/views/time/story.ts'),
    src('scripts/engineering/views-fixtures.mjs'),
    src('content/engineering/02-http/02-inside-a-request/scenes.ts'),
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
const field = (headers, name) => headers.find(([n]) => n.toLowerCase() === name)?.[1];

test('02-02: every scene plays the story its text tells', async () => {
  const { play } = await load();

  const cart = await play('cartOnly');
  const [get] = of(cart, 'http.send');
  assert.deepEqual(get.data.headers.map(([n]) => n), ['Host', 'User-Agent', 'Accept'], 'three fields, as explain-fields says');
  const [page] = of(cart, 'http.receive');
  assert.equal(field(page.data.headers, 'content-length'), '426');
  assert.equal(Buffer.byteLength(page.data.body), 426, 'Content-Length is the page in bytes');

  const noHost = await play('noHostAll');
  assert.equal(of(noHost, 'http.reject')[0].cause.rule, 'h1-host');
  assert.equal(of(noHost, 'http.receive').at(-1).data.status, 400);
  assert.equal(of(noHost, 'handler.enter').length, 1, 'only the browser\'s own request reached the shop\'s code');

  const bodies = await play('formAndJson');
  const posts = of(bodies, 'http.send').filter((e) => e.data.method === 'POST');
  assert.deepEqual(posts.map((e) => [field(e.data.headers, 'content-type'), field(e.data.headers, 'content-length'), e.data.body]), [
    ['application/x-www-form-urlencoded', '9', 'item=book'],
    ['application/json', '15', '{"item":"book"}'],
  ]);
  assert.deepEqual(of(bodies, 'db.insert').map((e) => e.data.row.item), ['book', 'book'], 'both formats make an order for a book');

  const lengths = await play('lengthAll');
  assert.deepEqual(of(lengths, 'http.send').filter((e) => e.data.method === 'POST').map((e) => field(e.data.headers, 'content-length')), ['15', '46'], 'predict-3 is 15, predict-4 is 46');

  const broken = await play('jsonAsForm');
  const [saved] = of(broken, 'db.insert');
  assert.equal(saved.data.row.item, undefined, 'JSON read as a form: no item');
  assert.equal(saved.data.row.price, null);
  assert.match(of(broken, 'http.receive').at(-1).data.body, /Order 1 is placed: undefined/);

  const fixed = await play('checked');
  assert.deepEqual(of(fixed, 'http.receive').slice(1).map((e) => e.data.status), [400, 200]);
  assert.equal(of(fixed, 'db.insert').length, 1, 'only the order labelled as JSON is saved');

  const ai = await play('aiRaw');
  const sent = of(ai, 'http.send').at(-1);
  assert.equal(Buffer.byteLength(sent.data.body), 31, 'the server read the 31 bytes the request promised');
  const extra = of(ai, 'http.extra')[0];
  assert.equal(extra.data.bytes, 47);
  assert.equal(31 + extra.data.bytes, 78, 'the content is 78 bytes, as the AI check says');
});

test('02-02: predictions wait before the moment they ask about', async () => {
  const { scenes } = await load();
  assert.equal(scenes.cartAsk.at, 1);
  assert.equal(scenes.noHostAsk.at, 2);
  assert.equal(scenes.lengthAsk.at, 2);
  assert.equal(scenes.hindiAsk.at, 3);
  assert.equal(scenes.sendYourOwn.compose, true);
});

test('02-02 Go deeper p3: the request is read by the shop\'s own HTTP/1.1 reader', async () => {
  const { commentRequest } = await src('content/engineering/02-http/02-inside-a-request/deeper.ts');
  assert.equal(commentRequest('POST /comments HTTP/1.1\r\nHost: blog.example\r\nContent-Type: application/x-www-form-urlencoded\r\nContent-Length: 7\r\n\r\ntext=hi'), true);
  assert.equal(commentRequest('POST /comments HTTP/1.1\r\nHost: blog.example\r\nContent-Type: application/x-www-form-urlencoded\r\nContent-Length: 8\r\n\r\ntext=hi!'), false, 'another comment');
  assert.equal(commentRequest('POST /comments HTTP/1.1\r\nHost: blog.example\r\nContent-Type: application/x-www-form-urlencoded\r\nContent-Length: 5\r\n\r\ntext=hi'), false, 'a short Content-Length leaves bytes over');
  assert.equal(commentRequest(null), false);
});
