/*
  Nexora Ink's icons and manifest (docs/redesign/06 A3): the files the
  manifest and the page name exist, the colours are Ink's dark page, the
  maskable icon is declared maskable only, and the first-paint swap in
  client/index.html names the same links as theme/inkIcons.ts.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const PUB = path.join(__dirname, '..', 'client', 'public');

test('the Ink manifest: dark colours, three icons that exist, one of them maskable', async () => {
  const m = JSON.parse(fs.readFileSync(path.join(PUB, 'ink', 'manifest.webmanifest'), 'utf8'));
  const { INK } = await import(pathToFileURL(path.join(__dirname, '..', 'client', 'src', 'theme', 'ink.ts')).href);
  assert.equal(m.background_color, INK.dark.bg);
  assert.equal(m.theme_color, INK.dark.bg);
  assert.equal(m.background_color.toUpperCase(), '#0D0E12');
  assert.equal(m.name, 'NexoraGuru');
  assert.equal(m.display, 'standalone');
  assert.deepEqual(m.icons.map((i) => i.purpose), ['any', 'any', 'maskable']);
  for (const i of m.icons) {
    const file = path.join(PUB, i.src);
    assert.ok(fs.existsSync(file), `${i.src} exists`);
    const png = fs.readFileSync(file);
    assert.equal(png.readUInt32BE(16), Number(i.sizes.split('x')[0]), `${i.src} is ${i.sizes}`);
  }
});

test('the Ink favicon is one 32×32 image; the SVG changes colour with the scheme', () => {
  const ico = fs.readFileSync(path.join(PUB, 'ink', 'favicon.ico'));
  assert.equal(ico.readUInt16LE(4), 1, 'one image');
  assert.equal(ico[6], 32);
  assert.equal(ico[7], 32);
  const svg = fs.readFileSync(path.join(PUB, 'ink', 'icon.svg'), 'utf8');
  assert.match(svg, /@media \(prefers-color-scheme: dark\)/);
  assert.ok(fs.existsSync(path.join(PUB, 'ink', 'apple-touch-icon.png')));
  assert.equal(fs.readFileSync(path.join(PUB, 'ink', 'apple-touch-icon.png')).readUInt32BE(16), 180);
});

test('the first-paint swap names the same links and files as theme/inkIcons.ts', async () => {
  const { INK_ICON_LINKS } = await import(pathToFileURL(path.join(__dirname, '..', 'client', 'src', 'theme', 'inkIcons.ts')).href);
  const html = fs.readFileSync(path.join(__dirname, '..', 'client', 'index.html'), 'utf8');
  for (const [sel, href] of INK_ICON_LINKS) {
    assert.ok(html.includes(`'${sel}', '${href}'`), `index.html swaps ${sel} → ${href}`);
    assert.ok(fs.existsSync(path.join(PUB, href)), `${href} exists`);
  }
});
