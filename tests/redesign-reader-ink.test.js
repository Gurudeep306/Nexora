/*
  Nexora Ink in the notes reader (docs/redesign/03-learn.md §A8, part A of the
  last redesign pass): a lesson's practice questions, the past GATE questions
  in it, their figures and worked solutions take Ink classes when Ink is on
  and keep their old classes when it is off. Part B adds the DSA lessons: the
  trace player (also the dry run), code tabs, lesson blocks, checks and the
  question bank.

  1. Every rule in the Ink style sheets is under :root[data-ui='ink'], so
     members (Ink off) see no change.
  2. Every Ink class the components use has a rule: those chosen with
     `ink ? '…' : '…'` and, once a file keeps only the Ink side (phase 13b),
     those written plainly.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const SRC = path.join(__dirname, '..', 'client', 'src');
const read = (p) => fs.readFileSync(path.join(SRC, p), 'utf8');

const SHEETS = ['gate/solution/solution-ink.css', 'gate/ink/gate-question-ink.css', 'learn/engine/player-ink.css', 'learn/ui/learn-ink.css'];
const COMPONENTS = [
  'components/question/Question.tsx',
  'gate/QuestionView.tsx',
  'gate/practice/BookmarkButton.tsx',
  'gate/ReconstructedDiagram.tsx',
  'gate/solution/GateSolution.tsx',
  'gate/notes/render/PracticeEmbed.tsx',
  'gate/notes/LearnThis.tsx',
  'components/ui/BackButton.tsx',
  'learn/engine/FramePlayer.tsx',
  'learn/engine/VizPlayer.tsx',
  'learn/ui/Blocks.tsx',
  'learn/ui/CodeTabs.tsx',
  'learn/ui/QuestionCard.tsx',
  'learn/ui/PracticePage.tsx',
  'learn/ui/TopicPage.tsx',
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
  const css = [...SHEETS, 'gate/notes/bank.css', 'styles/ink-kit.css', 'components/question/question.css'].map(read).join('\n');
  const missing = [];
  let seen = 0;
  for (const file of COMPONENTS) {
    const src = read(file);
    const inkOnly = !/useInk\(\)/.test(src);
    // The Ink side of `ink ? 'a b' : …`, `inkUi ? 'a' : …`, cn(ink ? 'a' : …), and every
    // plain class string ("qc-done", 'lci-tab') in files that keep only the Ink side.
    for (const m of src.matchAll(/(?:\b(?:ink|inkUi)\s*\?\s*'([^']+)'|className="([^"]+)"|className=\{cn\('([^']+)')/g)) {
      const list = m[1] ?? (inkOnly ? (m[2] ?? m[3]) : undefined);
      if (!list) continue;
      for (const cls of list.split(/\s+/)) {
        if (!/^(qc|gsi|gfx|lt|ink|vzi|lci|lbi)(-|$)/.test(cls)) continue;
        seen++;
        if (!new RegExp(`\\.${cls.replace(/[-]/g, '\\-')}(?![\\w-])`).test(css)) missing.push(`${file}: ${cls}`);
      }
    }
  }
  assert.ok(seen >= 80, `the Ink choices were found (${seen})`);
  assert.deepEqual(missing, []);
});

test('the old look keeps its classes when Ink is off, until its file keeps only the Ink side', () => {
  // Spot checks: the old class is still the other side of each choice.
  assert.match(read('components/question/Question.tsx'), /!ink && 'ed-btn', 'qc-check'/);
  assert.match(read('gate/QuestionView.tsx'), /ink \? 'qc-icon-btn' : 'ed-icon-btn'/);
  assert.match(read('gate/ReconstructedDiagram.tsx'), /inkUi \? 'gfx-surface' : 'rounded-xl ui-solid bg-bg-surface'/);
  assert.match(read('gate/solution/GateSolution.tsx'), /ink \? 'gsi-walk' : 'ed-feature/);
  // The lesson reader keeps only the Ink side (lane P-A, phase 13b): no old classes, no switch.
  for (const [file, ink, old] of [
    ['learn/engine/FramePlayer.tsx', "'viz-player vzi outline-none'", 'viz-player card overflow-hidden'],
    ['learn/ui/CodeTabs.tsx', 'className="lci"', 'card overflow-hidden p-0'],
    ['learn/ui/QuestionCard.tsx', 'className="qc-solve"', 'ed-btn ed-btn-clay'],
  ]) {
    const src = read(file);
    assert.ok(src.includes(ink), `${file} draws ${ink}`);
    assert.ok(!src.includes(old), `${file} no longer carries the old ${old}`);
    assert.doesNotMatch(src, /useInk\(\)/, `${file} no longer asks for the switch`);
  }
});

test('small text in the Ink sheets is never the faintest grey', () => {
  // --text-3 fails 4.5:1 for small text on light paper (axe found 3.77:1): text uses --text-2.
  for (const sheet of SHEETS) {
    for (const line of read(sheet).split('\n')) {
      if (/(?<![-\w])color: var\(--text-3\)/.test(line)) assert.match(line, /\.(lbi-chev|qc-grip)\b/, `${sheet}: ${line.trim().slice(0, 90)}`);
    }
  }
});
