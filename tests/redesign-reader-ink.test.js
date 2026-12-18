/*
  Nexora Ink in the notes reader (docs/redesign/03-learn.md §A8, part A of the
  last redesign pass): a lesson's practice questions, the past GATE questions
  in it, their figures and worked solutions take Ink classes when Ink is on
  and keep their old classes when it is off.

  1. Every rule in the Ink style sheets is under :root[data-ui='ink'], so
     members (Ink off) see no change.
  2. Every Ink class the components choose (`ink ? '…' : '…'`) has a rule.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const SRC = path.join(__dirname, '..', 'client', 'src');
const read = (p) => fs.readFileSync(path.join(SRC, p), 'utf8');

const SHEETS = ['gate/solution/solution-ink.css', 'gate/ink/gate-question-ink.css'];
const COMPONENTS = [
  'components/question/Question.tsx',
  'gate/QuestionView.tsx',
  'gate/practice/BookmarkButton.tsx',
  'gate/ReconstructedDiagram.tsx',
  'gate/solution/GateSolution.tsx',
  'gate/notes/render/PracticeEmbed.tsx',
  'gate/notes/LearnThis.tsx',
  'components/ui/BackButton.tsx',
];

/** The selectors of every rule in a sheet (comments dropped; @media blocks opened). */
function selectors(css) {
  const out = [];
  const body = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const re = /([^{}]+)\{/g;
  let m;
  while ((m = re.exec(body))) {
    const sel = m[1].trim();
    if (!sel || sel.startsWith('@')) continue;
    out.push(sel);
  }
  return out;
}

test('every rule in the Ink sheets is under the Ink switch', () => {
  for (const sheet of SHEETS) {
    for (const sel of selectors(read(sheet))) {
      for (const part of sel.split(/,(?![^(]*\))/)) {
        assert.match(part.trim(), /^:root\[data-ui='ink'\]/, `${sheet}: "${part.trim()}" is not under :root[data-ui='ink']`);
      }
    }
  }
});

test('every Ink class a component picks has a rule', () => {
  const css = [...SHEETS, 'gate/notes/bank.css', 'styles/ink-kit.css'].map(read).join('\n');
  const missing = [];
  let seen = 0;
  for (const file of COMPONENTS) {
    const src = read(file);
    // The Ink side of `ink ? 'a b' : …`, `inkUi ? 'a' : …`, and cn(ink ? 'a' : …).
    for (const m of src.matchAll(/\b(?:ink|inkUi)\s*\?\s*'([^']+)'/g)) {
      for (const cls of m[1].split(/\s+/)) {
        if (!/^(qc|gsi|gfx|lt|ink)-/.test(cls)) continue;
        seen++;
        if (!new RegExp(`\\.${cls.replace(/[-]/g, '\\-')}(?![\\w-])`).test(css)) missing.push(`${file}: ${cls}`);
      }
    }
  }
  assert.ok(seen >= 30, `the Ink choices were found (${seen})`);
  assert.deepEqual(missing, []);
});

test('the old look keeps its classes when Ink is off', () => {
  // Spot checks: the old class is still the other side of each choice.
  assert.match(read('components/question/Question.tsx'), /!ink && 'ed-btn', 'qc-check'/);
  assert.match(read('gate/QuestionView.tsx'), /ink \? 'qc-icon-btn' : 'ed-icon-btn'/);
  assert.match(read('gate/ReconstructedDiagram.tsx'), /inkUi \? 'gfx-surface' : 'rounded-xl ui-solid bg-bg-surface'/);
  assert.match(read('gate/solution/GateSolution.tsx'), /ink \? 'gsi-walk' : 'ed-feature/);
});
