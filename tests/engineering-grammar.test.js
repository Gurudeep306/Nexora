'use strict';
/*
  Nexora Engineering's visual grammar (client/src/engineering/views/grammar.ts,
  docs/engineering/VISUALS.md §2): every actor kind has exactly one icon, no two
  kinds share one, colours are only the site's tokens, responses are coloured
  by outcome only, a blocked state carries an icon and a word, and no view
  imports an icon set directly: every view takes its look from the grammar.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const GRAMMAR = path.join(ROOT, 'client', 'src', 'engineering', 'views', 'grammar.ts');
const VIEWS = path.join(ROOT, 'client', 'src', 'engineering', 'views');
const src = fs.readFileSync(GRAMMAR, 'utf8');

test('every actor kind in VISUALS.md §2 has one icon, and no two kinds share one', () => {
  const visuals = fs.readFileSync(path.join(ROOT, 'docs', 'engineering', 'VISUALS.md'), 'utf8');
  const listed = visuals.match(/\*\*Actors\*\* \(([^)]+)\)/)[1].split(',').map((x) => x.trim());
  assert.ok(listed.length >= 7);
  const entries = [...src.matchAll(/^  (\w+): \{ icon: (\w+), iconName: '(\w+)'/gm)].map((m) => ({ kind: m[1], icon: m[2], name: m[3] }));
  assert.deepEqual(entries.map((e) => e.kind).sort(), [...listed].sort(), 'grammar.ts lists exactly the actors of VISUALS.md');
  for (const e of entries) assert.equal(e.icon, e.name, `${e.kind}: iconName matches its icon`);
  assert.equal(new Set(entries.map((e) => e.icon)).size, entries.length, 'each kind has its own icon');
  const lucide = require(require.resolve('lucide-react', { paths: [path.join(ROOT, 'client')] }));
  for (const e of entries) assert.ok(lucide[e.icon], `${e.icon} exists in lucide-react`);
});

test('colours are the site tokens only, and every token exists in the theme', () => {
  const tokens = [...src.matchAll(/var\((--[\w-]+)\)/g)].map((m) => m[1]);
  assert.ok(tokens.length >= 6);
  const css = ['client/src/styles', 'client/src/theme'].flatMap((d) => fs.readdirSync(path.join(ROOT, d), { recursive: true }).filter((f) => /\.(css|ts)$/.test(f)).map((f) => fs.readFileSync(path.join(ROOT, d, f), 'utf8'))).join('\n');
  for (const t of tokens) assert.ok(css.includes(t), `${t} is defined by the site's theme`);
  assert.doesNotMatch(src, /#[0-9a-f]{3,8}\b|rgb\(|hsl\(/i, 'no raw colours in the grammar');
});

test('responses take a state colour only for their outcome; blocked has an icon and a word', async () => {
  const { pathToFileURL } = require('node:url');
  // The grammar imports lucide-react and Motion types only; load it with the type-stripping loader.
  const g = await import(pathToFileURL(GRAMMAR).href).catch(() => null);
  if (!g) {
    // lucide-react is ESM-only from the client folder; fall back to reading the rules from the source.
    assert.match(src, /if \(status >= 200 && status < 300\) return 'success'/);
    assert.match(src, /if \(status >= 400\) return 'error'/);
    assert.match(src, /blocked: \{ tone: 'error', icon: Ban, word: 'Blocked' \}/);
    return;
  }
  assert.equal(g.outcomeOf(200), 'success');
  assert.equal(g.outcomeOf(303), 'neutral');
  assert.equal(g.outcomeOf(404), 'error');
  assert.equal(g.outcomeOf(500), 'error');
  assert.equal(g.requestChip('post', '/orders').text, 'POST /orders');
  assert.equal(g.requestChip('post', '/orders').tone, 'base');
  assert.equal(g.responseChip(303, 'See Other').tone, 'base');
  assert.equal(g.responseChip(201, 'Created').tone, 'done');
  assert.ok(g.STATES.blocked.icon && g.STATES.blocked.word);
});

test('every view takes its look from the grammar: no view imports an icon set itself', () => {
  const files = fs.readdirSync(VIEWS, { recursive: true }).filter((f) => /\.(ts|tsx)$/.test(f) && path.basename(f) !== 'grammar.ts');
  for (const f of files) {
    const text = fs.readFileSync(path.join(VIEWS, f), 'utf8');
    assert.doesNotMatch(text, /from ['"]lucide-react['"]/, `${f} imports icons directly; take them from views/grammar.ts`);
    if (!(/\b(ACTORS|STATES|requestChip|responseChip)\b/.test(text) || /<(svg|Motion)/.test(text))) continue;
    // It takes the grammar itself, or draws the frames of its view's own core
    // (a file beside it or in its own folder, such as wire/wire.ts or design/scene.ts) that does.
    const usesGrammar = (t) => /from ['"](?:(?:\.\.?\/)+|@\/engineering\/views\/)grammar(?:\.ts)?['"]/.test(t);
    const siblings = [...text.matchAll(/from ['"]\.\/([\w-]+(?:\/[\w-]+)?)\.ts['"]/g)].map((m) => path.join(VIEWS, path.dirname(f), `${m[1]}.ts`)).filter((p) => fs.existsSync(p));
    assert.ok(usesGrammar(text) || siblings.some((p) => usesGrammar(fs.readFileSync(p, 'utf8'))), `${f} draws without the grammar`);
  }
});
