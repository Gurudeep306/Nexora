'use strict';
/*
  App preview and export (phase P31, docs/engineering/ENGINES.md §9): a fixture
  product (tests/fixtures/engineering/products/notes) runs in the preview path
  (its pages through the Browser model to its server in the Sandbox) and,
  exported as a folder, under plain Node; both answer the same requests the
  same way. The frame's isolation runs in real browsers in
  scripts/engineering/preview-browser.mjs.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');

const ROOT = path.join(__dirname, '..');
const ENG = path.join(ROOT, 'client', 'src', 'engineering');
const load = (p) => import(pathToFileURL(path.join(ENG, p)).href);
const PRODUCT = path.join(ROOT, 'tests', 'fixtures', 'engineering', 'products', 'notes');
const FRAMEWORK = fs.readFileSync(path.join(ENG, 'engines', 'sandbox', 'server.js'), 'utf8');

function readProject(dir) {
  const files = {};
  const walk = (d) => {
    for (const f of fs.readdirSync(d)) {
      const p = path.join(d, f);
      if (fs.statSync(p).isDirectory()) walk(p);
      else files[path.relative(dir, p).split(path.sep).join('/')] = fs.readFileSync(p, 'utf8');
    }
  };
  walk(dir);
  return { files };
}

/** the requests both sides answer, in order */
const SCRIPT = [
  { method: 'GET', path: '/api/notes' },
  { method: 'POST', path: '/api/notes', body: '{"text":"buy milk"}' },
  { method: 'POST', path: '/api/notes', body: '{"text":"  "}' },
  { method: 'POST', path: '/api/notes', body: '{"text":"call home"}' },
  { method: 'GET', path: '/api/notes' },
  { method: 'DELETE', path: '/api/notes/1' },
  { method: 'GET', path: '/api/notes' },
  { method: 'GET', path: '/nope' },
];

async function previewWorld() {
  const { previewHost, projectSite } = await load('engines/preview/bridge.ts');
  const { Sandbox } = await load('engines/sandbox/engine.ts');
  const { NexoraBrowser } = await load('engines/browser/core/browser.ts');
  const project = readProject(PRODUCT);
  const serverFiles = Object.fromEntries(Object.entries(project.files).filter(([p]) => !p.startsWith('public/')));
  const app = await Sandbox.app({ files: serverFiles, entry: 'server.js', seed: 1 }, { serverSource: FRAMEWORK });
  const browser = NexoraBrowser.create({ sites: { 'notes.example': projectSite(project, app.handler) }, seed: 1 });
  const host = previewHost({ browser, project, base: 'https://notes.example/' });
  return { host, browser, project, app };
}

test('the preview: the page opens in a frame document with the CSP and the bridge first, and its own script and style inlined', async () => {
  const { host } = await previewWorld();
  const doc = await host.open('/');
  const head = doc.slice(0, doc.indexOf('<title>'));
  assert.match(head, /http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline';[^"]*connect-src 'none'/);
  assert.match(head, /window\.fetch = async/, 'the bridge runs before anything of the page');
  assert.match(doc, /<style>body \{ font-family/);
  assert.match(doc, /<script>\/\/ The page's code: it talks to the server with fetch\./);
  assert.doesNotMatch(doc, /src="app\.js"|href="style\.css"/);
});

test('the preview: fetch, links and forms from the frame go through the Browser model to the Sandbox', async () => {
  const { host, browser } = await previewWorld();
  await host.open('/');
  const post = await host.handle({ type: 'nexora-fetch', id: 1, url: 'https://notes.example/api/notes', method: 'POST', headers: [['content-type', 'application/json']], body: '{"text":"hi"}', credentials: 'same-origin' });
  assert.deepEqual([post.reply.id, post.reply.status, JSON.parse(post.reply.body)], [1, 201, { text: 'hi', id: '1' }]);
  const kinds = browser.events().map((e) => e.kind);
  for (const k of ['fetch.start', 'request.build', 'http.send', 'http.receive', 'fetch.done']) assert.ok(kinds.includes(k), k);
  // a link to another page of the product: a new frame document
  const nav = await host.handle({ type: 'nexora-navigate', url: 'https://notes.example/about' });
  assert.match(nav.document, /A notes app\./);
  // a link elsewhere is ignored: the preview stays on the product
  assert.deepEqual(await host.handle({ type: 'nexora-navigate', url: 'https://elsewhere.example/' }), {});
  // a fetch to another origin fails as a real fetch would (no site there, and no CORS)
  const away = await host.handle({ type: 'nexora-fetch', id: 2, url: 'https://elsewhere.example/x', method: 'GET', headers: [], body: '', credentials: 'same-origin' });
  assert.equal(away.reply.status, 0);
});

test('the host accepts only well-formed messages', async () => {
  const { isFrameMessage } = await load('engines/preview/bridge.ts');
  assert.equal(isFrameMessage({ type: 'nexora-fetch', id: 1, url: 'https://a/', method: 'GET', headers: [['a', 'b']], body: '' }), true);
  for (const bad of [null, 'x', { type: 'other' }, { type: 'nexora-fetch', id: 'one', url: 'u', method: 'GET', headers: [], body: '' }, { type: 'nexora-fetch', id: 1, url: 'u', method: 'GET', headers: [[1, 2]], body: '' }, { type: 'nexora-submit', index: 0 }])
    assert.equal(isFrameMessage(bad), false, JSON.stringify(bad));
});

test('export: the same product, exported as a folder, answers every request as the preview does, and its own tests pass', { timeout: 120_000 }, async () => {
  const { exportProject, zip, storesOf, crc32 } = await load('export/export.ts');
  const { host } = await previewWorld();
  await host.open('/');
  const project = readProject(PRODUCT);
  const files = exportProject(project, { name: 'My Notes', date: '2026-12-09', frameworkSource: FRAMEWORK });
  for (const f of ['main.js', 'nexora-server.js', 'server.js', 'public/index.html', 'public/app.js', 'schema.json', 'package.json', 'README.md', 'tests/smoke.test.js']) assert.ok(f in files, f);
  assert.match(files['server.js'], /from '\.\/nexora-server\.js'/);
  assert.deepEqual(JSON.parse(files['schema.json']), { stores: [{ name: 'notes', key: 'id' }] });
  assert.deepEqual(storesOf(project.files), ['notes']);
  assert.equal(JSON.parse(files['package.json']).name, 'my-notes');
  assert.match(files['README.md'], /^# My Notes\n\nExported from How Software Works \(NexoraGuru\) on 2026-12-09\./);

  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-export-'));
  for (const [p, src] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, p)), { recursive: true });
    fs.writeFileSync(path.join(dir, p), src);
  }
  const { createServer } = await import(pathToFileURL(path.join(dir, 'main.js')).href);
  const server = createServer();
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    let id = 10;
    for (const step of SCRIPT) {
      const headers = step.body ? [['content-type', 'application/json']] : [];
      const a = (await host.handle({ type: 'nexora-fetch', id: ++id, url: `https://notes.example${step.path}`, method: step.method, headers, body: step.body ?? '', credentials: 'same-origin' })).reply;
      const res = await fetch(base + step.path, { method: step.method, headers: Object.fromEntries(headers), body: step.body });
      const b = { status: res.status, body: await res.text(), type: res.headers.get('content-type') };
      assert.equal(a.status, b.status, `${step.method} ${step.path}: status`);
      assert.equal(a.body, b.body, `${step.method} ${step.path}: body`);
      assert.equal(a.headers.find(([n]) => n.toLowerCase() === 'content-type')?.[1] ?? null, b.type, `${step.method} ${step.path}: content type`);
    }
    // the page itself, served by both
    const page = await fetch(`${base}/`);
    assert.equal(await page.text(), project.files['public/index.html']);
  } finally {
    server.close();
  }
  // the exported folder's own tests
  execFileSync(process.execPath, ['--test', 'tests/'], { cwd: dir, stdio: 'pipe' });

  // the ZIP: a known CRC-32, and an archive a standard tool reads back byte for byte
  assert.equal(crc32(new TextEncoder().encode('123456789')), 0xcbf43926);
  const archive = zip(files, 'my-notes');
  const zipPath = path.join(dir, 'export.zip');
  fs.writeFileSync(zipPath, archive);
  const listed = execFileSync('python3', ['-c', 'import sys, zipfile, json; z = zipfile.ZipFile(sys.argv[1]); assert z.testzip() is None; print(json.dumps({n: z.read(n).decode() for n in z.namelist()}))', zipPath], { encoding: 'utf8' });
  const back = JSON.parse(listed);
  assert.deepEqual(Object.keys(back).sort(), Object.keys(files).map((f) => `my-notes/${f}`).sort());
  for (const [f, src] of Object.entries(files)) assert.equal(back[`my-notes/${f}`], src, f);
});

test('the export template file is up to date with scripts/engineering/export-template/files/', async () => {
  const { templateSource, OUT } = await import(pathToFileURL(path.join(ROOT, 'scripts', 'engineering', 'export-template', 'build.mjs')).href);
  assert.equal(fs.readFileSync(OUT, 'utf8'), templateSource(), 'run node scripts/engineering/export-template/build.mjs');
});
