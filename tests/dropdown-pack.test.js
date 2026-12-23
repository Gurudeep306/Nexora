// The dropdown pack (client/src/components/sc/dropdown.tsx): its pure rules,
// its stylesheet's scoping, and the guard that keeps every page on it.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const SRC = path.join(__dirname, '..', 'client', 'src');
const load = (rel) => import(pathToFileURL(path.join(SRC, rel)).href);
const read = (rel) => fs.readFileSync(path.join(SRC, rel), 'utf8');
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? walk(path.join(dir, d.name)) : [path.join(dir, d.name)]));

test('search shows on long lists only, unless asked', async () => {
  const r = await load('components/sc/dropdown-rules.ts');
  assert.equal(r.SEARCH_AT, 12);
  assert.equal(r.shouldSearch('auto', 12), false);
  assert.equal(r.shouldSearch('auto', 13), true);
  assert.equal(r.shouldSearch(undefined, 40), true);
  assert.equal(r.shouldSearch(true, 2), true);
  assert.equal(r.shouldSearch(false, 400), false);
});

test('values are strings; nothing is the empty string', async () => {
  const r = await load('components/sc/dropdown-rules.ts');
  assert.equal(r.toValue(null), '');
  assert.equal(r.toValue(undefined), '');
  assert.equal(r.toValue(7), '7');
  assert.equal(r.toValue('cpp'), 'cpp');
});

test('search matches every word, in any order, ignoring case and accents', async () => {
  const r = await load('components/sc/dropdown-rules.ts');
  const list = [
    { value: 'os', text: 'Operating systems', group: 'Core' },
    { value: 'toc', text: 'Theory of computation', keywords: 'automata TOC' },
    { value: 'cafe', text: 'Café networks' },
    { value: 'g24', text: 'GATE 2024 (set 1)' },
  ];
  assert.deepEqual(r.filterOptions(list, '').map((o) => o.value), ['os', 'toc', 'cafe', 'g24']);
  assert.deepEqual(r.filterOptions(list, 'systems operating').map((o) => o.value), ['os']);
  assert.deepEqual(r.filterOptions(list, 'AUTOMATA').map((o) => o.value), ['toc'], 'keywords count');
  assert.deepEqual(r.filterOptions(list, 'cafe').map((o) => o.value), ['cafe'], 'accents fold');
  assert.deepEqual(r.filterOptions(list, 'core').map((o) => o.value), ['os'], 'the group counts');
  assert.deepEqual(r.filterOptions(list, '2024 set').map((o) => o.value), ['g24']);
  assert.deepEqual(r.filterOptions(list, 'zzz'), []);
  assert.equal(r.fold('  Mixed   CASE  '), 'mixed case');
});

test('groups gather where their first option stood; loose options keep their place', async () => {
  const r = await load('components/sc/dropdown-rules.ts');
  const list = [
    { value: 'any', text: 'Any' },
    { value: 'a', text: 'A', group: 'Core' },
    { value: 'x', text: 'X', group: 'More' },
    { value: 'b', text: 'B', group: 'Core' },
    { value: 'z', text: 'Z' },
  ];
  const g = r.groupOptions(list);
  assert.deepEqual(
    g.map((x) => [x.group ?? null, x.items.map((o) => o.value)]),
    [
      [null, ['any']],
      ['Core', ['a', 'b']],
      ['More', ['x']],
      [null, ['z']],
    ],
  );
  assert.equal(r.optionFor(list, 'b').text, 'B');
  assert.equal(r.optionFor(list, 'nope'), undefined);
});

test('the matched letters are marked, and scripts that fold differently are left plain', async () => {
  const r = await load('components/sc/dropdown-rules.ts');
  assert.deepEqual(r.highlightParts('Operating systems', 'sys op'), [
    { text: 'Op', hit: true },
    { text: 'erating ', hit: false },
    { text: 'sys', hit: true },
    { text: 'tems', hit: false },
  ]);
  assert.deepEqual(r.highlightParts('Graphs', ''), [{ text: 'Graphs', hit: false }]);
  assert.equal(r.highlightParts('हिंदी', 'हि').map((p) => p.text).join(''), 'हिंदी', 'text is never lost');
  assert.equal(r.resultsText(0), 'No results');
  assert.equal(r.resultsText(1), '1 result');
  assert.equal(r.resultsText(12), '12 results');
});

test('menus drop empty rows and stray separators', async () => {
  const r = await load('components/sc/dropdown-rules.ts');
  const S = { kind: 'separator' };
  const tidy = r.tidyEntries([S, false, { label: 'Copy' }, S, null, S, { label: 'Pin' }, undefined, S]);
  assert.deepEqual(tidy.map((e) => e.kind ?? e.label), ['Copy', 'separator', 'Pin']);
  assert.deepEqual(r.tidyEntries([S, S]), []);
});

test('the pack stylesheet applies only under :root[data-ui=ink] and is loaded after the kit', () => {
  const css = read('styles/ink-dropdown.css').replace(/\/\*[\s\S]*?\*\//g, '');
  const selectors = [...css.matchAll(/([^{}]+)\{/g)].map((m) => m[1].trim()).filter((s) => s && !s.startsWith('@'));
  assert.ok(selectors.length > 30);
  for (const sel of selectors) for (const part of sel.split(/,(?![^(]*\))/)) assert.match(part.trim(), /^:root\[data-ui='ink'\]/, part.trim());
  const main = read('main.tsx');
  assert.ok(main.indexOf("'./styles/ink-dropdown.css'") > main.indexOf("'./styles/ink-kit.css'"), 'ink-dropdown.css after ink-kit.css');
});

test('every page uses the dropdown pack: no new plain <select>, no direct native-select', () => {
  // Native lists stay only where a floating list can't follow: inside a
  // full-screen video player or a live call's stage (a portal outside the
  // full-screen element is not shown), and in the kit's own parts.
  const NATIVE_OK = new Set([
    'components/sc/native-select.tsx', // the kit part itself
    'components/sc/dropdown.tsx', // mentions <select> in its notes
    'explain/Player.tsx', // speed, inside the full-screen player
    'motion/Player.tsx', // speed, inside the full-screen figure
    'live/ui/Board.tsx', // the teaching board, full screen on tablets
    'live/ui/CodePad.tsx', // the call's code pad
    'live/ui/Panels.tsx', // panels on the call's stage
  ]);
  const NATIVE_SELECT_OK = new Set(['components/sc/native-select.tsx', 'components/sc/dropdown.tsx', 'components/sc/pagination.tsx', 'components/sc/segmented.tsx']);
  for (const file of walk(SRC).filter((f) => /\.tsx?$/.test(f))) {
    const rel = path.relative(SRC, file).split(path.sep).join('/');
    const src = fs.readFileSync(file, 'utf8');
    if (rel.endsWith('.tsx') && /<select\b/.test(src)) assert.ok(NATIVE_OK.has(rel), `${rel} draws a plain <select>; use Dropdown from components/sc/dropdown`);
    if (/from\s+['"]@\/components\/sc\/native-select['"]/.test(src)) assert.ok(NATIVE_SELECT_OK.has(rel), `${rel} imports NativeSelect; use Dropdown from components/sc/dropdown`);
    const radix = src.match(/import\s*\{([^}]*)\}\s*from\s*['"]radix-ui['"]/);
    if (radix && /\b(DropdownMenu|Select)\b/.test(radix[1])) assert.fail(`${rel} builds a menu or select on Radix; use the dropdown pack`);
  }
});
