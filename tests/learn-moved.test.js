'use strict';
/*
 * DSA problems kept once (src/learn/moved.json): an old slug opens the copy
 * that stays, its solves count for it, and nothing stored is rewritten.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { MOVED, currentSlug, codeItems, withMovedSolves, currentItem } = require('../src/learn/moved');
const { findProblem } = require('../src/routes/learn');

const DIR = path.join(__dirname, '..', 'src', 'learn', 'problems');
const slugs = new Set();
for (const f of fs.readdirSync(DIR).filter((f) => f.endsWith('.json'))) {
  for (const p of JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8')).problems) slugs.add(p.slug);
}

test('every moved problem is gone and its copy that stays is there', () => {
  for (const [from, to] of Object.entries(MOVED)) {
    assert.ok(!slugs.has(from), `${from} should no longer be a problem`);
    assert.ok(slugs.has(to), `${to} (where ${from} went) must be a problem`);
    assert.ok(!MOVED[to], `${to} must not move again (no chains)`);
  }
});

test('an old address opens the copy that stays', () => {
  for (const [from, to] of Object.entries(MOVED)) {
    assert.equal(currentSlug(from), to);
    assert.equal(findProblem(from), null, 'the old slug itself is not a problem');
    assert.equal(findProblem(currentSlug(from)).slug, to);
  }
  assert.equal(currentSlug('tp-c-trap'), 'tp-c-trap', 'a slug that never moved stays');
});

test('a solve of an old copy counts for the copy that stays, without rewriting it', () => {
  const items = { 'code:arr-c-range-sum': { status: 'solved' }, 'code:stk-c-rain': { status: 'attempted' }, 'code:tp-c-trap': { status: 'solved' } };
  const out = withMovedSolves({ ...items });
  assert.deepEqual(out['code:pre-c-range-sum'], { status: 'solved' }, 'the old solve shows on the copy that stays');
  assert.deepEqual(out['code:arr-c-range-sum'], { status: 'solved' }, 'the stored item is still there');
  assert.deepEqual(out['code:tp-c-trap'], { status: 'solved' }, 'an attempt never hides a solve');
  assert.deepEqual(withMovedSolves({ 'code:arr-c-trap-rain': { status: 'attempted' } })['code:tp-c-trap'], { status: 'attempted' });
});

test('new progress on an old address is written under the copy that stays', () => {
  assert.equal(currentItem('code:arr-c-merge'), 'code:tp-c-merge');
  assert.equal(currentItem('code:tp-c-merge'), 'code:tp-c-merge');
  assert.equal(currentItem('q:arr-q-x'), 'q:arr-q-x');
  assert.deepEqual(codeItems('tp-c-trap').sort(), ['code:arr-c-trap-rain', 'code:stk-c-rain', 'code:tp-c-trap']);
});
