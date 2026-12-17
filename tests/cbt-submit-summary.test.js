'use strict';
/*
  The exam console's submit summary (client/src/gate/cbt/cbtCore.ts) shows the five states the real
  GATE console shows, each question in exactly one, "Answered and marked for review" included.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const load = () => import(pathToFileURL(path.join(__dirname, '..', 'client', 'src', 'gate', 'cbt', 'cbtCore.ts')).href);

test('five columns, "Answered and marked for review" among them', async () => {
  const { SUBMIT_COLUMNS } = await load();
  assert.deepEqual(SUBMIT_COLUMNS.map((c) => c.status), ['answered', 'not-answered', 'marked-for-review', 'answered-marked', 'not-visited']);
  assert.ok(SUBMIT_COLUMNS.some((c) => c.label === 'Answered and marked for review'));
});

test('every question counts once', async () => {
  const { countStatuses } = await load();
  const c = countStatuses(['a', 'b', 'c', 'd', 'e', 'f'], { a: 'answered', b: 'answered-marked', c: 'marked-for-review', d: 'not-answered', e: 'answered-marked' });
  assert.deepEqual(c, { answered: 1, 'not-answered': 1, 'not-visited': 1, 'marked-for-review': 1, 'answered-marked': 2 });
  assert.equal(Object.values(c).reduce((a, b) => a + b, 0), 6);
});
