/*
  GATE questions display cleanly: the shared Markdown inline rules
  (client/src/learn/mdInline.ts, used by md.tsx) and the whole bank —
  question text, options, answers and every worked solution — checked by
  scripts/gate/audit-render.mjs. Also "marks to all" (MTA) grading.
*/
process.env.NODE_ENV = 'test';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { gradeQuestion } = require('../src/gate/grade');

const ROOT = path.join(__dirname, '..');
const load = (p) => import(pathToFileURL(path.join(ROOT, p)).href);

test('escapes show the character: \\_ blanks, \\$ end markers, \\*', async () => {
  const { inlineTokens } = await load('client/src/learn/mdInline.ts');
  const shown = (s) => inlineTokens(s).map((t) => (t.k === 'text' || t.k === 'escape' ? t.s : `[${t.k}]`)).join('');
  assert.equal(shown('each blank (\\_\\_\\_) is filled'), 'each blank (___) is filled');
  assert.equal(shown('M[S\', \\$] and \\$ again'), "M[S', $] and $ again");
  assert.equal(shown("'+', '\\*' and"), "'+', '*' and");
  // A backslash before a letter is not an escape (K-map headings, '\0').
  assert.equal(shown('A \\ BC and \\0'), 'A \\ BC and \\0');
});

test('emphasis never cuts into maths or code', async () => {
  const { inlineTokens } = await load('client/src/learn/mdInline.ts');
  // A bare * in prose used to open an italic run that ended inside $(a*b)$.
  assert.deepEqual(inlineTokens('tighter than *, so it is $(a*b)*c$ here'), [
    { k: 'text', s: 'tighter than *, so it is ' },
    { k: 'math', tex: '(a*b)*c' },
    { k: 'text', s: ' here' },
  ]);
  // Bold around maths that holds a *.
  assert.deepEqual(inlineTokens('**rejects $\\{0,1\\}^* - L$** now'), [
    { k: 'bold', inner: 'rejects $\\{0,1\\}^* - L$' },
    { k: 'text', s: ' now' },
  ]);
  assert.deepEqual(inlineTokens('`a*b` and *it*'), [
    { k: 'code', s: 'a*b' },
    { k: 'text', s: ' and ' },
    { k: 'italic', inner: 'it' },
  ]);
  // \$ inside maths is a dollar, not the end of the maths.
  assert.deepEqual(inlineTokens('$M[R, \\$]$'), [{ k: 'math', tex: 'M[R, \\$]' }]);
});

test('$$…$$ closes mid-line, and works inside a sentence', async () => {
  const { inlineTokens, displayBlock } = await load('client/src/learn/mdInline.ts');
  assert.deepEqual(displayBlock(['$$x^2$$ is the area'], 0), { tex: 'x^2', rest: 'is the area', end: 0 });
  assert.deepEqual(displayBlock(['$$a', 'b$$', 'next'], 0), { tex: 'a\nb', rest: '', end: 1 });
  assert.deepEqual(displayBlock(['$$\\$5$$'], 0), { tex: '\\$5', rest: '', end: 0 });
  assert.equal(displayBlock(['$$open', 'never'], 0), null);
  assert.deepEqual(inlineTokens('so $$t = 1$$ holds'), [
    { k: 'text', s: 'so ' },
    { k: 'math', tex: 't = 1', display: true },
    { k: 'text', s: ' holds' },
  ]);
});

test('the audit catches what would show broken', async () => {
  const { auditText } = await load('scripts/gate/audit-render.mjs');
  assert.deepEqual(auditText('Clean $x^2$ and \\_\\_ and $$\\frac12$$ is'), []);
  assert.match(auditText('raw \\frac{1}{2} here')[0], /raw LaTeX \\frac/);
  assert.match(auditText('2^{n+1} written bare')[0], /raw sub\/superscript/);
  assert.match(auditText('a $ b')[0], /stray \$/);
  assert.match(auditText('$\\frac{1}{$')[0], /stray \$|KaTeX/);
  assert.match(auditText('$$never closed')[0], /never closed/);
});

test('every question, option, answer and worked solution displays cleanly', async () => {
  const { auditBank } = await load('scripts/gate/audit-render.mjs');
  const found = auditBank({ solutions: true });
  assert.deepEqual(
    found.map((f) => `${f.id} [${f.field}] ${f.problem}`),
    [],
    'run: node scripts/gate/audit-render.mjs --solutions',
  );
});

test('MTA (marks to all): everyone gets the marks, nobody loses any', () => {
  const q = { type: 'MCQ', marks: 2, answer: 'MTA', options: [{ l: 'A' }, { l: 'B' }] };
  assert.deepEqual(gradeQuestion(q, 'B'), { attempted: true, correct: true, marks: 2, max: 2 });
  assert.deepEqual(gradeQuestion(q, null), { attempted: false, correct: false, marks: 2, max: 2 });
  // A normal key still grades as before.
  assert.equal(gradeQuestion({ ...q, answer: 'A' }, 'B').marks, -2 / 3);
});

test('an MCQ key is always an option letter (or MTA)', () => {
  const bank = require('../src/gate/questions.json');
  const bad = bank.questions.filter(
    (q) =>
      q.type === 'MCQ' &&
      q.options.length > 0 &&
      typeof q.answer === 'string' &&
      !/^\s*MTA\s*$/i.test(q.answer) &&
      !q.answer.split(/\s+or\s+/i).every((k) => q.options.some((o) => o.l.toUpperCase() === k.trim().toUpperCase())),
  );
  assert.deepEqual(
    bad.map((q) => `${q.id}: ${JSON.stringify(q.answer)}`),
    [],
  );
});

test('the bank agrees with every stored official answer key (type, answer, marks)', async () => {
  const { checkAll } = await load('scripts/gate/official-keys.mjs');
  assert.deepEqual(checkAll(), [], 'run: node scripts/gate/official-keys.mjs check');
});
