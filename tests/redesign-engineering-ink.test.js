/*
  Nexora Ink on the Engineering pages and the staff 3D lab (part C of the
  last redesign pass). The pages choose Ink classes only when Ink is on, so
  members (Ink off) see no change:
  1. Every rule in the Ink-only sheets is under :root[data-ui='ink'].
  2. Every Ink class a component picks (`ink ? 'a' : …`, `tx('a', …)`,
     `solid('a')`) has a rule in its sheets.
  3. The old classes are still the other side of each choice.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const SRC = path.join(__dirname, '..', 'client', 'src');
const read = (p) => fs.readFileSync(path.join(SRC, p), 'utf8');

const INK_ONLY = ['pages/engineering/player/go-deeper-ink.css', 'pages/ai-lab-ink.css', 'ai/ai-ink.css'];
const SHEETS = [...INK_ONLY, 'pages/engineering/player/player.css', 'pages/engineering/ep.css', 'pages/engineering/design/design.css', 'pages/engineering/studio/studio.css'];
const COMPONENTS = [
  'pages/engineering/player/GoDeeper.tsx',
  'pages/engineering/player/LessonPlayer.tsx',
  'pages/engineering/player/StageAsk.tsx',
  'pages/engineering/hub/LivePanel.tsx',
  'pages/AiLabPage.tsx',
  'ai/three/scenes.tsx',
  'ai/stage/Stage.tsx',
];

function selectors(css) {
  const out = [];
  const re = /([^{}]+)\{/g;
  let m;
  const body = css.replace(/\/\*[\s\S]*?\*\//g, '');
  while ((m = re.exec(body))) {
    const sel = m[1].trim();
    if (sel && !sel.startsWith('@')) out.push(sel);
  }
  return out;
}

test('every rule in the Ink-only sheets is under the Ink switch', () => {
  for (const sheet of INK_ONLY) {
    for (const sel of selectors(read(sheet))) {
      for (const part of sel.split(/,(?![^(]*\))/)) assert.match(part.trim(), /^:root\[data-ui='ink'\]/, `${sheet}: "${part.trim()}"`);
    }
  }
});

test('every Ink class a component picks has a rule', () => {
  const css = SHEETS.map(read).join('\n');
  const missing = [];
  let seen = 0;
  for (const file of COMPONENTS) {
    const src = read(file);
    const picks = [...src.matchAll(/\bink \? '([^']+)'/g), ...src.matchAll(/\btx\('([^']+)'/g)].map((m) => m[1]);
    for (const cls of picks.flatMap((p) => p.split(/\s+/))) {
      if (!/^(gdi|el|ep-i|alb|a3i)(-|$)/.test(cls)) continue;
      seen++;
      if (!new RegExp(`\\.${cls.replace(/-/g, '\\-')}(?![\\w-])`).test(css)) missing.push(`${file}: ${cls}`);
    }
  }
  assert.ok(seen >= 40, `the Ink choices were found (${seen})`);
  assert.deepEqual(missing, []);
});

test('the Ink rules for the shared lesson boxes and studios exist, and the old look keeps its classes', () => {
  const player = read('pages/engineering/player/player.css');
  assert.match(player, /:root\[data-ui='ink'\] :is\(\.el-box, \.el-slice, \.el-banner\)/);
  assert.match(read('pages/engineering/design/design.css'), /:root\[data-ui='ink'\] :is\(\.sd-open, \.sd-guide, \.sd-card\)/);
  assert.match(read('pages/engineering/studio/studio.css'), /:root\[data-ui='ink'\] \.es-box/);
  // The old side of each choice.
  assert.match(read('pages/engineering/player/GoDeeper.tsx'), /ink \? 'gdi' : 'ui-solid rounded-2xl bg-bg-surface'/);
  assert.match(read('pages/engineering/player/LessonPlayer.tsx'), /ink \? 'el-box' : 'el-box ui-solid'/);
  assert.match(read('pages/engineering/design/DesignStudioPage.tsx'), /inkOn\(\) \? cls : `\$\{cls\} ui-solid`/);
  assert.match(read('pages/engineering/Studio.tsx'), /inkOn\(\) \? cls : `\$\{cls\} ui-solid`/);
});

test('small text in the Ink-only sheets is never the faintest grey', () => {
  for (const sheet of INK_ONLY) {
    assert.doesNotMatch(read(sheet), /(?<![-\w])color: var\(--text-3\)/, sheet);
  }
});
