'use strict';
/*
  The question of the day's record under Nexora Ink (docs/redesign/04-practice-gate.md
  §3.14): answered, right and the longest run of consecutive days, and the
  last 30 days as right, wrong or missed.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const load = () => import(pathToFileURL(path.join(__dirname, '..', 'client/src/gate/ink/daily.ts')).href);
const e = (outcome) => ({ outcome, timeMs: 60000 });

test('the record: answered, right, and the longest run across month ends', async () => {
  const { dailyRecord } = await load();
  const log = { '2026-11-29': e('correct'), '2026-11-30': e('wrong'), '2026-12-01': e('correct'), '2026-12-03': e('correct'), junk: e('correct') };
  assert.deepEqual(dailyRecord(log), { answered: 4, right: 3, longest: 3 });
  assert.deepEqual(dailyRecord({}), { answered: 0, right: 0, longest: 0 });
});

test('the last 30 days end today, oldest first', async () => {
  const { lastThirty } = await load();
  const m = lastThirty({ '2026-12-17': e('correct'), '2026-12-16': e('wrong') }, '2026-12-17');
  assert.equal(m.length, 30);
  assert.equal(m[0].date, '2026-11-18');
  assert.deepEqual(m.slice(-3).map((d) => d.state), ['missed', 'wrong', 'right']);
});
