// The DSA lesson format 2 (docs/dsa/LESSON-FORMAT.md): its text budget and
// rhythm are checked by client/scripts/learn-budget.mjs, used by check-learn.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const load = () => import(path.join(__dirname, '..', 'client', 'scripts', 'learn-budget.mjs'));
const code = { cpp: 'x', java: 'x', python: 'x', js: 'x', c: 'x' };
const good = () => ({
  id: 'halving',
  blocks: [
    { t: 'md', md: 'You guess a number from 1 to 100. How few guesses can you need?' },
    { t: 'viz', algo: 'bs-classic', ask: [{ at: 'mid', q: 'bs-q-1' }] },
    { t: 'idea', md: 'The answer is **always inside [lo, hi]**.', points: ['Halve each step'] },
    { t: 'code', code },
    { t: 'check', ids: ['a', 'b', 'c'] },
    { t: 'deeper', title: 'Proof', blocks: [{ t: 'md', md: 'word '.repeat(400) }] },
  ],
});

test('a lesson in the format passes; text under Go deeper does not count', async () => {
  const { lessonProblems } = await load();
  assert.deepEqual(lessonProblems(good()), []);
});

test('long text, a missing animation, idea, pause or language is reported', async () => {
  const { lessonProblems } = await load();
  const p = good();
  p.blocks[0].md = 'word '.repeat(60);
  p.blocks.splice(1, 2, { t: 'md', md: 'word '.repeat(95) });
  p.blocks[2] = { t: 'code', code: { cpp: 'x' } };
  const got = lessonProblems(p).join('\n');
  for (const m of ['hook has 60 words', 'text block has 95 words', 'no animation', 'no key idea', 'lacks java', 'pauses to ask']) assert.match(got, new RegExp(m));
});

test('a formula counts as one word; cheatsheets and tests need no animation', async () => {
  const { words, lessonProblems } = await load();
  assert.equal(words('The cost is $O(n \\log n)$ and $$T(n) = 2T(n/2) + n$$ here'), 7);
  assert.deepEqual(lessonProblems({ id: 'cheatsheet', blocks: [{ t: 'md', md: 'All the patterns.' }] }, 'cheatsheet'), []);
});

test('every chapter of the plan is in the syllabus, with its own folder', () => {
  const syllabus = fs.readFileSync(path.join(__dirname, '..', 'client/src/learn/content/dsa/syllabus.ts'), 'utf8');
  const ids = [...syllabus.matchAll(/\{ id: '([^']+)', unit: '([^']+)'/g)].map((m) => m[1]);
  const plan = fs.readFileSync(path.join(__dirname, '..', 'docs/dsa/PLAN.md'), 'utf8');
  const planned = [...plan.matchAll(/\| \*\*[^*]+\*\* \(`([a-z0-9-]+)`, `[a-z0-9]+`\)/g)].map((m) => m[1]);
  assert.equal(ids.length, 39);
  assert.deepEqual(ids, planned);
  for (const id of ids) assert.ok(fs.existsSync(path.join(__dirname, '..', `client/src/learn/content/dsa/${id}/meta.ts`)), `${id}/meta.ts`);
});
