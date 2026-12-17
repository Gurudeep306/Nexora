'use strict';
/*
  The GATE countdown's words under Nexora Ink (docs/redesign/04-practice-gate.md
  §3.0.3): days only, the official sitting named, "today" on the day, the
  results date after it, and nothing urgent.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const load = () => import(pathToFileURL(path.join(__dirname, '..', 'client/src/gate/ink/countdown.ts')).href);
// Noon in India on a day: the clock that decides "today".
const at = (day) => Date.parse(`${day}T12:00:00+05:30`);

test('no date: "Set your exam date"', async () => {
  const { countdownLine } = await load();
  assert.deepEqual(countdownLine(null, at('2026-12-17')), { kind: 'unset', text: 'Set your exam date' });
  assert.equal(countdownLine({ examDate: null }, at('2026-12-17')).kind, 'unset');
});

test('an official sitting: its name, the Indian date and the days left', async () => {
  const { countdownLine } = await load();
  const l = countdownLine({ examDate: '2027-02-06', examSession: 'CS1' }, at('2026-12-16'));
  assert.equal(l.kind, 'before');
  assert.equal(l.text, 'CS1 · Sat 6 Feb · 52 days');
  assert.equal(countdownLine({ examDate: null, examSession: 'CS1' }, at('2027-02-05')).text, 'CS1 · Sat 6 Feb · 1 day', 'the sitting gives the date; one day is singular');
  assert.doesNotMatch(l.text, /hour|minute|!/, 'days only, nothing urgent');
});

test('the day itself and after it', async () => {
  const { countdownLine } = await load();
  assert.equal(countdownLine({ examDate: '2027-02-06', examSession: 'CS2' }, at('2027-02-06')).text, 'CS2 · today, 2:30 pm');
  assert.equal(countdownLine({ examDate: '2027-02-06', examSession: 'CS1' }, at('2027-02-10')).text, 'Results on Fri 19 Mar');
  assert.equal(countdownLine({ examDate: '2027-02-06', examSession: 'CS1' }, at('2027-04-01')).kind, 'past');
});

test('a date of their own: the date and the days, without a sitting', async () => {
  const { countdownLine } = await load();
  const l = countdownLine({ examDate: '2027-03-01', examSession: 'other' }, at('2027-02-27'));
  assert.equal(l.text, 'Mon 1 Mar · 2 days');
  assert.equal(countdownLine({ examDate: '2027-03-01' }, at('2027-03-01')).text, 'Your exam is today');
});
