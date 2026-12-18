'use strict';
/*
  The course's shop (phase P12, content/engineering/apps/shop) and the pilot
  lesson that runs it (content/engineering/02-http/01-refresh-warning):
  - the lesson's code and the lab's copy are the shop's own files, byte for
    byte, so a fix to the shop can never miss one of them;
  - every scene of the lesson tells the story its text tells: one order for
    one payment, four after three resends, one with Post/Redirect/Get, two
    when the answer is lost under PRG, one with an idempotency key, two
    charges for the AI's handler;
  - the lab serves the same shop in the learner's real browser at
    /lab/checkout/;
  - the lesson is a draft until the owner approves it: the lesson API answers
    a member who is not staff as if it did not exist.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const express = require('express');
const { freePort } = require('./helpers/free-port');

const ROOT = path.join(__dirname, '..');
const SHOP = path.join(ROOT, 'content/engineering/apps/shop');
const LESSON_DIR = path.join(ROOT, 'content/engineering/02-http/01-refresh-warning');
const LAB_COPY = path.join(ROOT, 'content/engineering/lab-apps/checkout');
const read = (...p) => fs.readFileSync(path.join(...p), 'utf8');
const src = (rel) => import(pathToFileURL(path.join(ROOT, rel)).href);

test('the lesson and the lab use the shop\'s own files, unchanged', () => {
  for (const f of ['catalog.js', 'pages.js', 'server.js', 'server-prg.js', 'server-key.js']) assert.equal(read(LESSON_DIR, 'code', f), read(SHOP, f), `lesson code/${f} is the shop's ${f}`);
  for (const f of ['catalog.js', 'pages.js', 'server.js']) assert.equal(read(LAB_COPY, f), read(SHOP, f), `lab-apps/checkout/${f} is the shop's ${f}`);
  const lesson = JSON.parse(read(LESSON_DIR, 'lesson.json'));
  for (const f of [...lesson.code, ...lesson.support]) assert.ok(fs.existsSync(path.join(LESSON_DIR, f)), `${f} exists`);
});

test('lesson 00-00 shows the shop\'s own files, and its broken server differs by one typo only', () => {
  const dir = path.join(ROOT, 'content/engineering/00-whole-path/00-words/code');
  for (const f of ['catalog.js', 'pages.js', 'server.js']) assert.equal(read(dir, f), read(SHOP, f), `00-00 code/${f} is the shop's ${f}`);
  const good = read(SHOP, 'server.js').split('\n');
  const bug = read(dir, 'server-bug.js').split('\n');
  assert.equal(bug.length, good.length);
  const diff = good.map((l, i) => i).filter((i) => good[i] !== bug[i]);
  assert.equal(diff.length, 1, 'one line differs');
  assert.equal(bug[diff[0]], good[diff[0]].replace('catalog.price(', 'catalog.prise('), 'the typo: prise for price');
});

let mods;
async function load() {
  if (mods) return mods;
  const [S, scenes, F] = await Promise.all([
    src('client/src/engineering/lesson/scene.ts'),
    src('content/engineering/02-http/01-refresh-warning/scenes.ts'),
    src('scripts/engineering/views-fixtures.mjs'),
  ]);
  const story = await src('client/src/engineering/views/time/story.ts');
  const lesson = JSON.parse(read(LESSON_DIR, 'lesson.json'));
  const files = {};
  for (const f of [...lesson.code, ...lesson.support]) files[f] = read(LESSON_DIR, f);
  const deps = await F.storyDeps();
  const play = (name) => story.playStory(S.sceneRecord({ lesson, files }, scenes[name]), deps);
  mods = { lesson, scenes, play };
  return mods;
}
const count = (run, kind, store) => run.events.filter((e) => e.kind === kind && e.data.store === store).length;
const kinds = (run, kind) => run.events.filter((e) => e.kind === kind);

test('every scene plays the story its step tells', async () => {
  const { lesson, scenes, play } = await load();
  for (const s of lesson.steps) if (s.scene) assert.ok(scenes[s.scene], `step ${s.id}: scene ${s.scene} exists`);

  const both = await play('sendBoth');
  assert.deepEqual(kinds(both, 'http.send').map((e) => `${e.data.method} ${new URL(e.data.url).pathname}`), ['GET /cart', 'POST /orders']);
  assert.equal(count(both, 'db.insert', 'orders'), 1);

  // The cart's refresh is silent; the "Thank you" page's refresh asks, at the step predict-1 is about.
  const refresh = await play('refreshBoth');
  const asks = kinds(refresh, 'reload.confirm');
  assert.equal(asks.length, 1);
  assert.equal(asks[0].action, scenes.refreshBoth.at);
  assert.equal(asks[0].data.method, 'POST');
  assert.equal(count(refresh, 'db.insert', 'orders'), 1);

  // Break it: three resends make four orders for one book.
  assert.equal(count(await play('resendThrice'), 'db.insert', 'orders'), 4);

  // Fix 1: one 303, one GET, and the refresh repeats only the GET.
  const prg = await play('prg');
  assert.equal(kinds(prg, 'redirect.follow')[0].data.status, 303);
  assert.equal(kinds(prg, 'reload.confirm').length, 0);
  assert.equal(count(prg, 'db.insert', 'orders'), 1);

  // PRG does not stop a retry after a lost answer: predict-3's answer.
  const prgDrop = await play('prgDrop');
  assert.equal(kinds(prgDrop, 'http.lost').length, 1);
  assert.equal(count(prgDrop, 'db.insert', 'orders'), lesson.steps.find((s) => s.id === 'predict-3').answer);

  // Fix 2: the retry with the same key gets the first answer, and no second order: predict-4's answer.
  const keyDrop = await play('keyDrop');
  assert.equal(kinds(keyDrop, 'http.lost').length, 1);
  assert.equal(count(keyDrop, 'db.insert', 'orders'), lesson.steps.find((s) => s.id === 'predict-4').answer);
  const locations = kinds(keyDrop, 'http.response').filter((e) => e.data.status === 303).map((e) => e.data.headers.find(([n]) => n === 'Location')[1]);
  assert.deepEqual(locations, ['/orders/1', '/orders/1']);

  // The AI check: the retry charges the card a second time.
  const ai = await play('aiDrop');
  assert.equal(count(ai, 'db.insert', 'charges'), 2);
  assert.equal(count(ai, 'db.insert', 'orders'), 2);
});

test('the lab serves the same shop in a real browser at /lab/checkout/', async () => {
  const { createLab } = require('../src/engineering/lab');
  const app = express();
  const lab = createLab();
  app.use('/lab', lab);
  await lab.ready;
  const port = await freePort();
  const server = await new Promise((resolve) => {
    const s = app.listen(port, '127.0.0.1', () => resolve(s));
  });
  try {
    const base = `http://127.0.0.1:${port}`;
    const cart = await fetch(`${base}/lab/checkout/cart`);
    const cookie = cart.headers.getSetCookie()[0].split(';')[0];
    const page = await cart.text();
    assert.match(page, /<form id="pay" method="post" action="\/lab\/checkout\/orders">/);
    const pay = () => fetch(`${base}/lab/checkout/orders`, { method: 'POST', headers: { cookie, 'content-type': 'application/x-www-form-urlencoded' }, body: 'item=book' }).then((r) => r.text());
    assert.match(await pay(), /Order 1 is placed: book, ₹499\./);
    // what the learner's own refresh does once they choose to send it again
    assert.match(await pay(), /Order 2 is placed/);
  } finally {
    await new Promise((r) => server.close(r));
  }
});

test('the published lesson is there for members; a draft is not, for a member who is not staff', async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-eng-draft-'));
  // the real lesson, and a copy of it marked draft (LESSON-SPEC.md §7)
  const content = path.join(tmp, 'content');
  const real = path.join(ROOT, 'content/engineering/02-http/01-refresh-warning');
  fs.cpSync(real, path.join(content, '02-http/01-refresh-warning'), { recursive: true });
  fs.cpSync(real, path.join(content, '02-http/99-draft-copy'), { recursive: true });
  const draftFile = path.join(content, '02-http/99-draft-copy/lesson.json');
  fs.writeFileSync(draftFile, JSON.stringify({ ...JSON.parse(fs.readFileSync(draftFile, 'utf8')), id: '02-99', slug: 'draft-copy', draft: true }));
  const port = await freePort();
  const base = `http://127.0.0.1:${port}`;
  let log = '';
  const proc = spawn(process.execPath, ['src/server.js'], {
    cwd: ROOT,
    env: { ...process.env, PORT: String(port), NODE_ENV: 'test', DB_PATH: path.join(tmp, 'test.db'), DISABLE_PUPPETEER: '1', DISABLE_SCRAPER: '1', ENG_CONTENT_DIR: content },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  proc.stdout.on('data', (d) => (log += d));
  proc.stderr.on('data', (d) => (log += d));
  try {
    for (let i = 0; i < 160; i++) {
      try {
        if ((await fetch(`${base}/api/health`)).ok) break;
      } catch {}
      if (proc.exitCode !== null) throw new Error(`server exited early: ${log}`);
      await new Promise((r) => setTimeout(r, 250));
    }
    const user = `draft${Date.now().toString(36).slice(-6)}`;
    const reg = await fetch(`${base}/api/user/register`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: user, email: `${user}@t.io`, password: 'secret123' }) });
    assert.equal(reg.status, 200);
    const cookie = (reg.headers.get('set-cookie') || '').split(';')[0];
    const predict = (id) => fetch(`${base}/api/engineering/lessons/${id}/predictions`, { method: 'POST', headers: { 'Content-Type': 'application/json', Cookie: cookie }, body: JSON.stringify({ step: 'predict-1', option: 'b' }) });
    const published = await predict('02-01');
    assert.equal(published.status, 200, await published.text());
    const draft = await predict('02-99');
    assert.equal(draft.status, 404);
    assert.equal((await draft.json()).error, 'eng.ui.player.unknown-lesson');
  } finally {
    const done = new Promise((r) => proc.once('exit', r));
    proc.kill('SIGKILL');
    await done;
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
