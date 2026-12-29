'use strict';
// Every Theory of Computation, Compiler Design, Computer Networks and Databases lesson meets the measurable part of docs/gate/toc/BENCHMARK.md.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const load = () => import(pathToFileURL(path.join(__dirname, '..', 'scripts', 'gate-notes', 'toc-benchmark.mjs')).href);

test('every toc lesson meets the benchmark', async () => {
  const { checkCourse } = await load();
  const rows = checkCourse();
  assert.ok(rows.length >= 2);
  for (const r of rows) assert.deepEqual(r.problems, [], r.lesson);
});

test('every Compiler Design lesson meets it too', async () => {
  const { checkCourse } = await load();
  for (const r of checkCourse(undefined, '', 'cd')) assert.deepEqual(r.problems, [], r.lesson);
});

test('every Computer Networks lesson meets it too', async () => {
  const { checkCourse } = await load();
  const rows = checkCourse(undefined, '', 'cn');
  assert.ok(rows.length >= 72);
  for (const r of rows) assert.deepEqual(r.problems, [], r.lesson);
});

test('every Databases lesson meets it too', async () => {
  const { checkCourse } = await load();
  const rows = checkCourse(undefined, '', 'dbms');
  assert.ok(rows.length);
  for (const r of rows) assert.deepEqual(r.problems, [], r.lesson);
});

test('a lesson below the benchmark is caught on every count', async () => {
  const { lessonProblems } = await load();
  const bad = `---
id: x
---

Clearly this is long — too long.

## A category

${'word '.repeat(210)}

::::example{#e title="E"}
:::step
No reason given.
:::
::::
:::pyq{id="cse-2023-cs-53"}
:::
:::trick{title="No id" depth="quick"}
- **Works when:** it is easy.
- **Fails when:** never.
:::

::::example{#more view="row" level="gate" title="First" adds="One idea" depth="quick"}
${'word '.repeat(140)}
::::
::::example{#again view="row" level="easy" title="A title that is far too long to fit on one line of a phone" adds="one idea" depth="quick"}
Short.
::::
::::example{#third view="row" level="gate" title="Third" depth="quick"}
Short.
::::

:::proof{#p depth="standard"}
Shown to everyone.
:::
`;
  const said = lessonProblems(bad, { practice: [{ id: 'q', common_wrong: [] }], years: { 'cse-2023-cs-53': 2023 }, shortcuts: {} }).join('\n');
  for (const part of ['depth="deep"', '—', 'clearly', 'the limit is 200', 'the limit is 45', 'must be folded', 'Spot it', 'animated figure', 'two practice questions', 'no why', 'no :::summary', 'at least 5', 'common_wrong', 'needs a #id', '“Example:”', 'starts with the move', 'look-alike', 'the limit is 130', 'already adds the same', 'says what is new', 'the example again: its title is over', 'must include an easy', 'go from easy to GATE level', 'folded examples hold an animated figure', 'has no trick']) assert.ok(said.includes(part), `not caught: ${part}`);
});

test('a category with too few folded examples is caught', async () => {
  const { lessonProblems } = await load();
  const said = lessonProblems('---\nid: x\n---\n\nHello.\n\n## A category\n\n**Spot it:** this.\n\n:::pyq{id="a" view="row" title="A"}\n:::\n', { practice: [], years: { a: 2020 }, shortcuts: { a: '' } }).join('\n');
  assert.ok(said.includes('0 folded examples; a category has at least 3'));
});

test('a section of timed tests is no category, but one more question outside the test makes it one', async () => {
  const { lessonProblems } = await load();
  const q = ':::practice{id="nx-a" view="row" title="Question 1" depth="quick"}\n:::\n';
  const page = (more) => `---\nid: x\n---\n\nHello.\n\n## The tests\n\n::::mock{#t title="Test" minutes="9" depth="quick"}\n${q}::::\n${more}`;
  const told = (s) => lessonProblems(s, { practice: [], years: {}, shortcuts: {} }).filter((m) => m.startsWith('“The tests”'));
  assert.deepEqual(told(page('')), []);
  assert.ok(told(page(`\n${q}`)).length);
});

test('the SQL course is held to it too, with problems to solve in every lesson', async () => {
  const { checkCourse } = await load();
  const rows = checkCourse(undefined, '', 'sql');
  assert.ok(rows.length);
  for (const r of rows) assert.deepEqual(r.problems, [], r.lesson);
});
