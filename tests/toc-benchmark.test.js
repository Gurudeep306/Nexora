'use strict';
// Every Theory of Computation lesson meets the measurable part of docs/gate/toc/BENCHMARK.md.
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

:::proof{#p depth="standard"}
Shown to everyone.
:::
`;
  const said = lessonProblems(bad, { practice: [{ id: 'q', common_wrong: [] }], years: { 'cse-2023-cs-53': 2023 }, shortcuts: {} }).join('\n');
  for (const part of ['depth="deep"', '—', 'clearly', 'the limit is 200', 'the limit is 45', 'must be folded', 'Spot it', 'animated figure', 'two practice questions', 'no why', 'no :::summary', 'at least 5', 'common_wrong', 'needs a #id', '“Example:”', 'starts with the move', 'look-alike', 'has no trick']) assert.ok(said.includes(part), `not caught: ${part}`);
});
