/*
  Page speed (docs/ops/SPEED.md): compressed copies of the build's files, the
  list of files and first calls sent with index.html, and the Jobs index that
  answers without sorting. A mistake here shows as a slow or broken first page.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const zlib = require('node:zlib');
const http = require('node:http');
const express = require('express');
const { createAssets, takesBrotli } = require('../src/static-assets');
const { createRoutePreload, firstCalls } = require('../src/route-preload');

const ROOT = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');

function dist(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nx-dist-'));
  fs.mkdirSync(path.join(dir, 'assets'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

/** GET without the automatic decompression fetch() does. */
const get = (port, url, headers = {}) =>
  new Promise((resolve, reject) => {
    http
      .get({ port, path: url, headers }, (res) => {
        const parts = [];
        res.on('data', (d) => parts.push(d));
        res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(parts) }));
      })
      .on('error', reject);
  });

test('Brotli is used only by browsers that take it', () => {
  for (const yes of ['br', 'gzip, deflate, br, zstd', 'gzip, br;q=0.5']) assert.equal(takesBrotli(yes), true, yes);
  for (const no of ['', undefined, 'gzip, deflate', 'br;q=0', 'gzip, br; q=0.0', 'brown']) assert.equal(takesBrotli(no), false, String(no));
});

test('a built file goes out in its compressed copy, and plainly when there is none', async (t) => {
  const dir = dist(t);
  const code = 'export const a = 1;\n'.repeat(200);
  fs.writeFileSync(path.join(dir, 'assets', 'page-abc.js'), code);
  fs.writeFileSync(path.join(dir, 'assets', 'page-abc.js.br'), zlib.brotliCompressSync(code));
  fs.writeFileSync(path.join(dir, 'assets', 'plain-abc.css'), 'a{color:red}');
  const app = express();
  app.use('/assets', createAssets(dir));
  app.use((req, res) => res.status(404).end('none'));
  const server = app.listen(0);
  t.after(() => server.close());
  const { port } = server.address();

  const br = await get(port, '/assets/page-abc.js', { 'accept-encoding': 'gzip, br' });
  assert.equal(br.status, 200);
  assert.equal(br.headers['content-encoding'], 'br');
  assert.match(br.headers['content-type'], /javascript/);
  assert.match(br.headers['cache-control'], /immutable/);
  assert.match(br.headers.vary, /Accept-Encoding/i);
  assert.equal(zlib.brotliDecompressSync(br.body).toString(), code);

  const raw = await get(port, '/assets/page-abc.js');
  assert.equal(raw.headers['content-encoding'], undefined);
  assert.equal(raw.body.toString(), code);
  assert.match(raw.headers.vary, /Accept-Encoding/i);

  const none = await get(port, '/assets/plain-abc.css', { 'accept-encoding': 'br' });
  assert.equal(none.headers['content-encoding'], undefined);
  assert.equal(none.body.toString(), 'a{color:red}');
  assert.equal((await get(port, '/assets/missing.js', { 'accept-encoding': 'br' })).status, 404);
  assert.equal((await get(port, '/assets/..%2f..%2fpackage.json', { 'accept-encoding': 'br' })).status, 404);
});

test('index.html names the page\'s files and starts its first calls', (t) => {
  const dir = dist(t);
  fs.writeFileSync(
    path.join(dir, 'route-preload.json'),
    JSON.stringify([
      { path: '^/jobs$', member: ['assets/shell.js', 'assets/feed.js', 'assets/feed.css'], guest: ['assets/feed.js'] },
      { path: '^/hub$', member: ['assets/hub.js'], guest: null },
    ]),
  );
  const pre = createRoutePreload(dir);
  assert.deepEqual(pre.filesFor('/jobs/', false), ['assets/feed.js']);
  assert.deepEqual(pre.filesFor('/hub', false), [], 'a page that needs an account loads nothing for a visitor');
  assert.deepEqual(pre.filesFor('/nowhere', true), []);

  const html = '<!doctype html><html><head><link rel="stylesheet" href="/a.css"></head><body></body></html>';
  const out = pre.inject(html, { pathname: '/jobs', user: '</script><b>$&' });
  assert.ok(out.indexOf('__nxBoot') < out.indexOf('stylesheet'), 'the calls come before the styles, which would hold them up');
  assert.equal(out.match(/<\/script>/g).length, 1, 'a name cannot close the script');
  assert.match(out, /<link rel="modulepreload" crossorigin href="\/assets\/shell\.js">/);
  assert.match(out, /<link rel="preload" as="style" crossorigin href="\/assets\/feed\.css">/);

  const older = createRoutePreload(path.join(dir, 'assets')).inject(html, { pathname: '/jobs' });
  assert.doesNotMatch(older, /modulepreload/, 'a build without the list still opens');
});

test('first calls: only for the plain view of the page, and a member\'s own only when signed in', () => {
  assert.ok(firstCalls('/jobs', '', null).includes('/api/jobs/openings?limit=30&offset=0'));
  assert.ok(!firstCalls('/jobs', 'q=java', null).some((u) => u.startsWith('/api/jobs/openings')), 'a filtered list is a different question');
  assert.ok(firstCalls('/jobs/300-software-engineer', '', null).includes('/api/jobs/openings/300'));
  assert.ok(!firstCalls('/hub', '', null).some((u) => u.includes('username')));
  assert.ok(firstCalls('/hub', '', 'a b').includes('/api/stats?username=a%20b'));
});

test('every page module in the build\'s list exists', () => {
  const modules = [...read('client/route-preload.ts').matchAll(/'((?:pages|components|learn)\/[^']+\.tsx)'/g)].map((m) => m[1]);
  assert.ok(modules.length > 40);
  for (const m of modules) assert.ok(fs.existsSync(path.join(ROOT, 'client', 'src', m)), m);
});

test('the rupee sign comes from its own small file, after Inter', () => {
  const main = read('client/src/main.tsx');
  assert.ok(main.indexOf('ink-rupee.css') > main.lastIndexOf('fontsource-variable/inter'), 'the last face for a character wins');
  assert.ok(fs.statSync(path.join(ROOT, 'client/src/assets/fonts/inter-rupee.woff2')).size < 4000);
});

test('the deploy compresses the build', () => {
  assert.match(read('.github/workflows/deploy-api.yml'), /scripts\/site\/precompress\.mjs client\/dist/);
});
