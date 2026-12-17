// Nexora Ink fonts (docs/redesign/01 §5): the five faces are imported, their
// fallback metrics are fresh, and the Ink stacks name only them.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const client = path.join(__dirname, '..', 'client');
const read = (f) => fs.readFileSync(path.join(client, f), 'utf8');

test('the five Ink faces are pinned, imported and licensed', () => {
  const pkg = JSON.parse(read('package.json'));
  const want = {
    '@fontsource-variable/inter': '5.3.2',
    '@fontsource-variable/newsreader': '5.3.1',
    '@fontsource-variable/jetbrains-mono': '5.3.1',
    '@fontsource/tiro-devanagari-hindi': '5.3.1',
    '@fontsource/ibm-plex-sans-devanagari': '5.3.1',
  };
  // The Devanagari faces are declared in styles/ink-devanagari.css (with their unicode-range).
  const main = read('src/main.tsx') + read('src/styles/ink-devanagari.css');
  const notices = read('public/fonts/LICENSES.md');
  for (const [name, version] of Object.entries(want)) {
    assert.equal(pkg.dependencies[name], version, `${name} pinned`);
    assert.ok(main.includes(`'${name}`), `${name} imported in main.tsx or styles/ink-devanagari.css`);
    assert.ok(notices.includes(name), `${name} in public/fonts/LICENSES.md`);
  }
});

// fontsource's single-subset files (devanagari-400.css) have no unicode-range, so
// the browser used them as a fallback for any missing character and downloaded
// every Devanagari file on most Ink pages (docs/redesign/perf-budget.md).
test('the Devanagari faces download only for Devanagari text', () => {
  const main = read('src/main.tsx');
  assert.doesNotMatch(main, /@fontsource\/(tiro-devanagari-hindi|ibm-plex-sans-devanagari)\/devanagari-/, 'no range-less single-subset files');
  assert.match(main, /import '\.\/styles\/ink-devanagari\.css'/);
  const css = read('src/styles/ink-devanagari.css');
  const faces = css.match(/@font-face\s*{[^}]*}/g) ?? [];
  assert.equal(faces.length, 5, 'Plex 400/500/600 and Tiro 400 normal/italic');
  for (const f of faces) {
    assert.match(f, /unicode-range: U\+0900-097F/, 'each face carries the Devanagari range');
    assert.match(f, /font-display: swap/);
    const file = f.match(/url\('@fontsource\/([^']+)'\)/)[1];
    assert.ok(fs.existsSync(path.join(client, 'node_modules', '@fontsource', file)), `${file} exists`);
  }
});

test('each fallback face names fonts found on phones and Linux too, not only Arial', () => {
  const faces = JSON.parse(read('src/theme/inkFallbacks.json'));
  const all = faces.flatMap((f) => f.local);
  for (const name of ['Arial', 'Roboto', 'Liberation Sans', 'Georgia', 'Noto Serif', 'Courier New', 'Liberation Mono']) assert.ok(all.includes(name), name);
});

test('the fallback metrics are fresh (scripts/theme/ink-fallbacks.mjs)', () => {
  execFileSync(process.execPath, [path.join(client, 'scripts', 'theme', 'ink-fallbacks.mjs'), '--check'], { stdio: 'pipe' });
});

test('the Ink stacks use only the Ink faces and their fallbacks; no ligatures in code', () => {
  const css = read('src/styles/ink.css');
  const stacks = ['--font-ui', '--font-read', '--font-code'].map((v) => css.match(new RegExp(`${v}: ([^;]+);`))[1]);
  const allowed = /^('(Inter Variable|Newsreader Variable|JetBrains Mono Variable|IBM Plex Sans Devanagari|Tiro Devanagari Hindi)( Ink Fallback( Noto| Times)?)?'|system-ui|sans-serif|serif|Georgia|ui-monospace|monospace)$/;
  for (const s of stacks) for (const f of s.split(',').map((x) => x.trim())) assert.match(f, allowed, `allowed face: ${f}`);
  assert.match(css, /font-variant-ligatures: none/);
});
