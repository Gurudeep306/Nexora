'use strict';
// The film of the whole story (docs/gate/coa/BEYOND.md, 18-06): its acts lead to real lessons, and its times follow the machines.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const rules = () => import(pathToFileURL(path.join(root, 'client/src/motion/computer/beyond/rules/story.ts')).href);

test('every act has its picture and its lesson', async () => {
  const { ACTS } = await rules();
  const coa = path.join(root, 'content/gate-notes/coa');
  const slugs = new Set(fs.readdirSync(coa).filter((d) => /^\d/.test(d)).flatMap((d) => fs.readdirSync(path.join(coa, d))).filter((f) => f.endsWith('.md')).map((f) => f.slice(3, -3)));
  assert.equal(ACTS.length, 14);
  assert.equal(new Set(ACTS.map((a) => a.id)).size, 14);
  for (const a of ACTS) {
    assert.ok(slugs.has(a.lesson), a.lesson);
    assert.ok(fs.existsSync(path.join(root, 'public/coa', `${a.picture}.webp`)), a.picture);
    for (const [x, y, near] of [a.from, a.to]) assert.ok(x >= 0 && x <= 100 && y >= 0 && y <= 100 && near >= 1 && near < 4);
  }
});

test('the times of a million sums', async () => {
  const { ACTS, jobTime, words, progress } = await rules();
  const of = (id) => ACTS.find((a) => a.id === id);
  const time = (id) => words(jobTime(of(id), 1e6));
  assert.equal(time('relay'), '9 days 6 h');
  assert.equal(time('valve'), '3 min 20 s');
  assert.equal(time('program'), '1 h 20 min');
  assert.equal(time('rings'), '9 s');
  assert.equal(time('gpu'), '19.1 ns');
  assert.equal(time('memory'), '4.46 µs');
  assert.equal(time('hall'), '0.45 ps');
  assert.equal(jobTime(of('made'), 1e6), undefined);
  assert.equal(progress(of('valve'), 1e6, 100), 0.5);
  assert.equal(progress(of('gpu'), 1e6, 1), 1);
});
