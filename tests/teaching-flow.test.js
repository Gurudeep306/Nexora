'use strict';
// The teaching flow (docs/teaching/FLOW.md): what a program can measure of it, in DSA lessons and in the notes.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const load = (f) => import(pathToFileURL(path.join(__dirname, '..', f)).href);

test('every notes chapter with "flow": true keeps the flow', async () => {
  const { checkFlow } = await load('scripts/gate-notes/flow-check.mjs');
  for (const r of checkFlow()) assert.deepEqual(r.problems, [], r.lesson);
});

const notes = (body) => `---\nid: x\n---\n\nA hook.\n\n${body}`;
const OPENING = `:::why{#w}
- **The problem:** a.
- **The obvious way:** b.
- **Where it hurts:** c.
- **The idea:** d.
:::

:::terms{#t}
- **One:** a word.
- **Two:** a word.
:::

:::world{#r}
- **Here:** used.
- **There:** used.
:::
`;
const REST = `
## A category

**Picture it:** a scene.

**Spot it:** words.

:::machine{#m spec="s"}
:::

:::example{#e title="E"}
Text.
:::
`;

test('a notes lesson in the flow passes; one that starts with its rule does not', async () => {
  const { flowProblems } = await load('scripts/gate-notes/flow-check.mjs');
  assert.deepEqual(flowProblems(notes(OPENING + REST)), []);
  const got = flowProblems(notes(`:::definition{#d term="D"}\nD.\n:::\n\n${OPENING}${REST.replace('**Picture it:** a scene.', 'word '.repeat(70))}`)).join('\n');
  for (const m of [':::why comes before', ':::terms comes before', 'Picture it', 'paragraph of 70 words']) assert.ok(got.includes(m), m);
});

const md = (t, x) => ({ t, ...x });
const code = { cpp: 'x', java: 'x', python: 'x', js: 'x', c: 'x' };
const lesson = () => ({
  id: 'x',
  blocks: [
    md('md', { md: 'A hook.' }),
    md('why', { problem: 'a', first: 'b', hurts: 'c', idea: 'd' }),
    md('terms', { items: [{ term: 'A', md: 'a' }, { term: 'B', md: 'b' }] }),
    md('viz', { algo: 'a', ask: [{ at: 'x', q: 'q' }] }),
    md('steps', { items: [{ title: '1', md: 'a' }, { title: '2', md: 'b' }, { title: '3', md: 'c' }] }),
    md('idea', { md: 'The idea.' }),
    md('code', { code }),
    md('world', { items: [{ place: 'A', md: 'a' }, { place: 'B', md: 'b' }] }),
    md('check', { ids: ['a', 'b', 'c'] }),
  ],
});

test('a DSA lesson in the flow passes; each missing part is reported', async () => {
  const { lessonProblems } = await load('client/scripts/learn-budget.mjs');
  assert.deepEqual(lessonProblems(lesson(), 'lesson', true), []);
  const p = lesson();
  p.blocks = p.blocks.filter((b) => !['why', 'terms', 'world', 'steps'].includes(b.t));
  const got = lessonProblems(p, 'lesson', true).join('\n');
  for (const m of ['no why block', 'no terms block', 'no world block', 'no steps block']) assert.ok(got.includes(m), m);
  assert.deepEqual(lessonProblems(p), [], 'a chapter that has not turned the flow on is judged as before');
  const late = lesson();
  late.blocks.push(late.blocks.splice(1, 1)[0]);
  assert.match(lessonProblems(late, 'lesson', true).join('\n'), /why block must come before/);
});
