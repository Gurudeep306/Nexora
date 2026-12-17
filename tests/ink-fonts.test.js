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
  const main = read('src/main.tsx');
  const notices = read('public/fonts/LICENSES.md');
  for (const [name, version] of Object.entries(want)) {
    assert.equal(pkg.dependencies[name], version, `${name} pinned`);
    assert.ok(main.includes(`'${name}`), `${name} imported in main.tsx`);
    assert.ok(notices.includes(name), `${name} in public/fonts/LICENSES.md`);
  }
});

test('the fallback metrics are fresh (scripts/theme/ink-fallbacks.mjs)', () => {
  execFileSync(process.execPath, [path.join(client, 'scripts', 'theme', 'ink-fallbacks.mjs'), '--check'], { stdio: 'pipe' });
});

test('the Ink stacks use only the Ink faces and their fallbacks; no ligatures in code', () => {
  const css = read('src/styles/ink.css');
  const stacks = ['--font-ui', '--font-read', '--font-code'].map((v) => css.match(new RegExp(`${v}: ([^;]+);`))[1]);
  const allowed = /^('(Inter Variable|Newsreader Variable|JetBrains Mono Variable|IBM Plex Sans Devanagari|Tiro Devanagari Hindi)( Ink Fallback)?'|system-ui|sans-serif|serif|Georgia|ui-monospace|monospace)$/;
  for (const s of stacks) for (const f of s.split(',').map((x) => x.trim())) assert.match(f, allowed, `allowed face: ${f}`);
  assert.match(css, /font-variant-ligatures: none/);
});
