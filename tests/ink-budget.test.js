// The Nexora Ink first-load budget check (scripts/redesign/budget.mjs,
// docs/redesign/07-build-order.md §4): how it names chunks, which files count
// as first load, and when it fails. The check itself runs in CI after the build.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const load = () => import(path.join(__dirname, '..', 'scripts', 'redesign', 'budget.mjs'));

test('chunk names drop the content hash', async () => {
  const { chunkName } = await load();
  assert.equal(chunkName('/assets/main-D_MZXQOA.js'), 'main.js');
  assert.equal(chunkName('/assets/rolldown-runtime-DUjHZjTj.js'), 'rolldown-runtime.js');
  assert.equal(chunkName('/assets/main-DFTU71Eb.css'), 'main.css');
});

test('first load is the entry script, its modulepreloads and stylesheets only', async () => {
  const { firstLoadFiles } = await load();
  const html = `<script type="module" crossorigin src="/assets/main-AAAAAAAA.js"></script>
    <link rel="modulepreload" crossorigin href="/assets/vendor-BBBBBBBB.js">
    <link rel="stylesheet" crossorigin href="/assets/main-CCCCCCCC.css">
    <link rel="icon" href="/favicon.ico"><link rel="manifest" href="/manifest.webmanifest">`;
  assert.deepEqual(firstLoadFiles(html).sort(), ['/assets/main-AAAAAAAA.js', '/assets/main-CCCCCCCC.css', '/assets/vendor-BBBBBBBB.js']);
});

test('fails on a new first-load chunk over 150 kB and on growth over 15 kB', async () => {
  const { compareChunks } = await load();
  const k = 1024;
  assert.deepEqual(compareChunks({ 'main.js': 300 * k, 'small.js': 20 * k }, { 'main.js': 295 * k }).problems, []);
  assert.equal(compareChunks({ 'main.js': 300 * k, 'big.js': 151 * k }, { 'main.js': 300 * k }).problems.length, 1);
  assert.equal(compareChunks({ 'main.js': 316 * k }, { 'main.js': 300 * k }).problems.length, 1);
});

test('the committed baseline is well formed', () => {
  const base = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'scripts', 'redesign', 'budget-baseline.json'), 'utf8'));
  assert.ok(base.chunks['main.js'] > 0 && base.chunks['main.css'] > 0);
});
