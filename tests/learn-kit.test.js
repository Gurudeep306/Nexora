// The rules behind Nexora Ink's shared learning parts (docs/redesign/03-learn.md §A, §E15).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const DIR = path.join(__dirname, '..', 'client', 'src', 'components', 'learn-kit');
const load = () => import(pathToFileURL(path.join(DIR, 'logic.ts')).href);

test('finishing mirrors the server rule: read to the end, then min(5, checks) answers', async () => {
  const { finishReason, CHECKS_TO_FINISH } = await load();
  const server = fs.readFileSync(path.join(__dirname, '..', 'src', 'routes', 'gate-notes.js'), 'utf8');
  assert.match(server, new RegExp(`CHECKS_TO_FINISH = ${CHECKS_TO_FINISH};`), 'the client copy of CHECKS_TO_FINISH matches the server');
  const f = (o) => finishReason({ read: false, answered: 0, checks: 5, done: false, signedIn: true, ...o });
  assert.equal(f({}), 'Read to the end and answer 5 checks to finish.');
  assert.equal(f({ read: true }), 'To finish: answer 5 checks.');
  assert.equal(f({ read: true, answered: 2 }), 'To finish: answer 3 more checks.');
  assert.equal(f({ read: true, answered: 4 }), 'To finish: answer 1 more check.');
  assert.equal(f({ read: true, answered: 5 }), null);
  assert.equal(f({ read: false, answered: 5 }), 'Read to the end to finish.');
  // a lesson with fewer checks needs all of them; one with none only needs reading
  assert.equal(f({ read: true, answered: 1, checks: 2 }), 'To finish: answer 1 more check.');
  assert.equal(f({ read: true, checks: 0 }), null);
  assert.equal(f({ read: false, checks: 0 }), 'Read to the end to finish.');
  // more checks than needed: 5 is enough
  assert.equal(f({ read: true, answered: 5, checks: 9 }), null);
  assert.equal(f({ done: true }), null);
  assert.equal(f({ signedIn: false }), 'Sign in to keep your progress.');
});

test('time left: words at the member pace, plus figures and checks', async () => {
  const { minutesLeft, paceFrom, DEFAULT_WPM } = await load();
  assert.equal(minutesLeft({ wordsLeft: 0 }), 0);
  assert.equal(minutesLeft({ wordsLeft: 1 }), 1, 'anything left rounds up to a minute');
  assert.equal(minutesLeft({ wordsLeft: 2000 }), 10, '2,000 words at 200 a minute');
  assert.equal(minutesLeft({ wordsLeft: 2000, wpm: 250 }), 8);
  assert.equal(minutesLeft({ wordsLeft: 1000, figuresLeft: 2, checksLeft: 3 }), 9, '5 min + 1 min of figures + 3 min of checks');
  assert.equal(paceFrom([]), DEFAULT_WPM);
  assert.equal(paceFrom([{ words: 30, ms: 5000 }]), DEFAULT_WPM, 'sessions too short to mean anything are ignored');
  assert.equal(paceFrom([{ words: 1500, ms: 6 * 60_000 }, { words: 1500, ms: 4 * 60_000 }]), 300);
  assert.equal(paceFrom([{ words: 10_000, ms: 60_000 }]), 600, 'held at 600 a minute');
  assert.equal(paceFrom([{ words: 100, ms: 10 * 60_000 }]), 80, 'held at 80 a minute');
  const many = Array.from({ length: 15 }, (_, i) => ({ words: i < 5 ? 100 : 2000, ms: 10 * 60_000 }));
  assert.equal(paceFrom(many), 200, 'only the last 10 sessions count');
});

test('the time-left strip cycles, and skips "place" when the lesson has none', async () => {
  const { nextTimeLeftMode, timeLeftText } = await load();
  assert.equal(nextTimeLeftMode('time', true), 'place');
  assert.equal(nextTimeLeftMode('place', true), 'share');
  assert.equal(nextTimeLeftMode('share', true), 'time');
  assert.equal(nextTimeLeftMode('time', false), 'share');
  const facts = { minutes: 8, share: 0.523, place: { kind: 'page', n: 3, of: 24 } };
  assert.equal(timeLeftText('time', facts), '8 min left in this lesson');
  assert.equal(timeLeftText('place', facts), 'Page 3 of 24');
  assert.equal(timeLeftText('place', { ...facts, place: { kind: 'section', n: 4, of: 9 } }), 'Section 4 of 9');
  assert.equal(timeLeftText('share', facts), '52% read');
  assert.equal(timeLeftText('time', { ...facts, minutes: 0 }), 'Read to the end');
});

test('the reading line: Start, Continue, or nothing once every lesson is done', async () => {
  const { readingLine } = await load();
  assert.deepEqual(readingLine({ done: 0, total: 36, hours: 18 }), { text: '36 lessons · about 18 h', action: 'Start', finished: false });
  assert.deepEqual(readingLine({ done: 12, total: 36, next: 'Process states', nextMinutes: 22 }), {
    text: '12 of 36 lessons · next: Process states · 22 min',
    action: 'Continue',
    finished: false,
  });
  assert.deepEqual(readingLine({ done: 36, total: 36 }), { text: 'All 36 lessons done', action: null, finished: true });
  assert.equal(readingLine({ done: 3, total: 9, unit: 'skills' }).text, '3 of 9 skills');
});

test('list keys, chapter folds and the page stepper', async () => {
  const { rowKeyTarget, chapterOpenByDefault, pageStep, stateLabel } = await load();
  assert.equal(rowKeyTarget('j', -1, 4), 0);
  assert.equal(rowKeyTarget('j', 3, 4), 3, 'stays on the last row');
  assert.equal(rowKeyTarget('k', -1, 4), 0);
  assert.equal(rowKeyTarget('k', 0, 4), 0);
  assert.equal(rowKeyTarget('ArrowUp', 2, 4), 1);
  assert.equal(rowKeyTarget('End', 0, 4), 3);
  assert.equal(rowKeyTarget('x', 0, 4), null);
  assert.equal(rowKeyTarget('j', 0, 0), null);
  assert.equal(chapterOpenByDefault(4, 9, false), true, 'in progress: open');
  assert.equal(chapterOpenByDefault(9, 9, false), false, 'finished: folded');
  assert.equal(chapterOpenByDefault(0, 9, false), false, 'not started: folded');
  assert.equal(chapterOpenByDefault(0, 9, true), true, 'holds the current lesson: open');
  assert.deepEqual(pageStep(1, 24), { prev: null, next: 2, last: false });
  assert.deepEqual(pageStep(24, 24), { prev: 23, next: null, last: true });
  assert.deepEqual(pageStep(30, 24), { prev: 23, next: null, last: true });
  assert.equal(stateLabel('part', '4 of 9 pages read'), 'Started, 4 of 9 pages read');
  assert.equal(stateLabel('current'), 'You are here');
});

test('every learning-kit style is Ink only, uses tokens, and has no banned look', () => {
  const css = fs.readFileSync(path.join(DIR, 'learn-kit.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  // every rule's selector list starts with the Ink root (keyframes and @media wrappers aside)
  const selectors = [...css.matchAll(/(?:^|[{}])\s*([^{}]+?)\s*\{/g)].map((m) => m[1].trim()).filter((s) => !/^(@|from\b|to\b|\d+%)/.test(s));
  assert.ok(selectors.length > 50);
  for (const sel of selectors) {
    for (const part of sel.split(/,(?![^()]*\))/)) assert.match(part.trim(), /^:root\[data-ui='ink'\]/, `not under Ink: ${part.trim()}`);
  }
  assert.doesNotMatch(css, /#[0-9a-f]{3,8}\b/i, 'no raw colours');
  assert.doesNotMatch(css, /gradient|blur\(|backdrop-filter|dashed/i, 'nothing from the banned list');
  assert.doesNotMatch(css, /text-transform:\s*uppercase|letter-spacing/i, 'no tracked capitals');
});
