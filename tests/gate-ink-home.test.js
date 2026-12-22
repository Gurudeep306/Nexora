'use strict';
/*
  GATE Home's facts under Nexora Ink (docs/redesign/04-practice-gate.md §3.1):
  the plan block ids Home ticks are ones the server accepts, the week is the
  last seven days in order, and the suggested starts prefer heavy subjects
  not yet practised.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const load = () => import(pathToFileURL(path.join(__dirname, '..', 'client/src/gate/ink/home.ts')).href);
// The server's rule for a block id (src/routes/gate-me.js PLAN_BLOCK_RE).
const SERVER_BLOCK = /^\d{4}-\d{2}-\d{2}:[A-Za-z0-9_.:-]{1,80}$/;

test('plan block ids pass the server rule, one per task', async () => {
  const { planBlockId } = await load();
  const a = planBlockId('2026-12-17', { kind: 'learn', subject: 'operating-systems', topic: 'deadlock & starvation (part 2)' });
  const b = planBlockId('2026-12-17', { kind: 'revise' });
  const c = planBlockId('2026-12-17', { kind: 'mock' });
  for (const id of [a, b, c]) assert.match(id, SERVER_BLOCK, id);
  assert.equal(new Set([a, b, c]).size, 3);
  assert.equal(planBlockId('2026-12-17', { kind: 'learn', subject: 'os', topic: 't' }), planBlockId('2026-12-17', { kind: 'learn', subject: 'os', topic: 't' }), 'the same task, the same id');
});

test('the week: the last seven days ending today, oldest first', async () => {
  const { weekFacts } = await load();
  const w = weekFacts({ '2026-12-11': 5, '2026-12-17': 3, '2026-12-14': 2, '2026-12-10': 9 }, '2026-12-17');
  assert.deepEqual(w.days.map((d) => d.date), ['2026-12-11', '2026-12-12', '2026-12-13', '2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17']);
  assert.equal(w.activeDays, 3);
  assert.equal(w.answered, 10, 'the 10th is outside the week');
  assert.equal(weekFacts(undefined, '2026-12-17').answered, 0);
});

test('suggested starts: the heaviest subjects not practised yet first', async () => {
  const { suggestedSubjects } = await load();
  const weight = { ga: 15, os: 8, dbms: 7, toc: 9 };
  assert.deepEqual(suggestedSubjects(weight, { ga: 20 }), ['toc', 'os', 'dbms']);
  assert.deepEqual(suggestedSubjects(weight, { ga: 1, toc: 1, os: 1, dbms: 1 }), ['ga', 'toc', 'os'], 'all practised: by weight');
});

test('an open paper is called by its name, not its id', async () => {
  const { paperName } = await load();
  assert.equal(paperName('cse-2018'), 'GATE CSE 2018');
  assert.equal(paperName('cse-2014-1'), 'GATE CSE 2014 Set 1');
  assert.equal(paperName('it-2008'), 'GATE IT 2008');
  assert.equal(paperName('something else'), 'something else');
});
