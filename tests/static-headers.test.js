/*
  Nexora Ink 3.12 (docs/redesign/02-shell.md §17): the client's cache rules.
  version.json must never be cached (open tabs compare it with their build),
  index.html is always checked, and hashed assets are cached for good; the
  static host (Cloudflare Pages) gets the same rule for version.json.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { clientCacheControl } = require('../src/static-headers');

test('version.json is never cached; index.html is checked; assets are immutable', () => {
  const dist = path.join('/srv', 'client', 'dist');
  assert.equal(clientCacheControl(path.join(dist, 'version.json')), 'no-store');
  assert.equal(clientCacheControl(path.join(dist, 'index.html')), 'no-cache');
  assert.equal(clientCacheControl(path.join(dist, 'assets', 'main-abc.js')), 'public, max-age=31536000, immutable');
  assert.equal(clientCacheControl(path.join(dist, 'robots.txt')), null);
});

test('the server uses the rule, and the static host gets the same header for version.json', () => {
  const server = fs.readFileSync(path.join(__dirname, '..', 'src', 'server.js'), 'utf8');
  assert.match(server, /require\("\.\/static-headers"\)\.clientCacheControl\(filePath\)/);
  const pages = fs.readFileSync(path.join(__dirname, '..', 'client', 'pages-files.ts'), 'utf8');
  assert.match(pages, /'\/version\.json',\s*'  Cache-Control: no-store'/);
  const vite = fs.readFileSync(path.join(__dirname, '..', 'client', 'vite.config.ts'), 'utf8');
  assert.match(vite, /fileName: 'version\.json'/, 'the build writes version.json');
  assert.match(vite, /__BUILD_ID__: JSON\.stringify\(BUILD_ID\)/, 'and gives the app its build id');
});
