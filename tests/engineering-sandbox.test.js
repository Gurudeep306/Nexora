'use strict';
/*
  The Sandbox (phase P04, docs/engineering/ENGINES.md §1): the course's server
  framework nexora:server (CONTRACTS.md C4), run in jsrun with every step
  recorded and answering as a SiteHandler (C3).

  The fixture apps (tests/fixtures/engineering/apps) run twice: in the
  Sandbox, and with the same framework file directly in Node. Every response
  must be the same, byte for byte, so the Sandbox never teaches something
  Node would not do.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const ROOT = path.join(__dirname, '..');
const SANDBOX = path.join(ROOT, 'client', 'src', 'engineering', 'engines', 'sandbox');
const APPS = path.join(ROOT, 'tests', 'fixtures', 'engineering', 'apps');
const serverSource = fs.readFileSync(path.join(SANDBOX, 'server.js'), 'utf8');
const engine = () => import(pathToFileURL(path.join(SANDBOX, 'engine.ts')).href);

const appFiles = (name) => Object.fromEntries(fs.readdirSync(path.join(APPS, name)).filter((f) => f.endsWith('.js')).map((f) => [f, fs.readFileSync(path.join(APPS, name, f), 'utf8')]));
const requests = (name) => JSON.parse(fs.readFileSync(path.join(APPS, name, 'requests.json'), 'utf8'));
const toHttp = (r) => ({ method: r.method, url: r.url, headers: r.headers, body: new TextEncoder().encode(r.body) });

async function sandboxApp(files, opts = {}) {
  const { Sandbox } = await engine();
  return Sandbox.app({ files, entry: 'server.js', ...opts }, { serverSource });
}

/** The same app in plain Node: the framework file imported directly, the app's import of nexora:server pointed at it. */
async function nodeApp(files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-node-app-'));
  fs.writeFileSync(path.join(dir, 'package.json'), '{ "type": "module" }');
  fs.writeFileSync(path.join(dir, 'nexora-server.js'), serverSource);
  for (const [name, src] of Object.entries(files)) fs.writeFileSync(path.join(dir, name), src.replace(/(['"])nexora:server\1/g, "'./nexora-server.js'"));
  await import(pathToFileURL(path.join(dir, 'server.js')).href);
  const framework = await import(pathToFileURL(path.join(dir, 'nexora-server.js')).href);
  return {
    async handler(req) {
      const out = await framework.__dispatch({ method: req.method, url: req.url, headers: req.headers, body: Buffer.from(req.body).toString('base64') });
      return { status: out.status, headers: out.headers, body: new Uint8Array(Buffer.from(out.body, 'base64')) };
    },
  };
}

test('every fixture app answers the same in the Sandbox and in Node, byte for byte', async () => {
  const apps = fs.readdirSync(APPS).filter((d) => fs.existsSync(path.join(APPS, d, 'requests.json')));
  assert.ok(apps.length >= 4);
  for (const name of apps) {
    const sb = await sandboxApp(appFiles(name));
    const nd = await nodeApp(appFiles(name));
    for (const r of requests(name)) {
      const a = await sb.handler(toHttp(r));
      const b = await nd.handler(toHttp(r));
      const label = `${name}: ${r.method} ${r.url}`;
      assert.equal(a.status, b.status, `${label}: status`);
      assert.deepEqual(a.headers, b.headers, `${label}: headers`);
      assert.deepEqual([...a.body], [...b.body], `${label}: body bytes`);
    }
    sb.stop();
  }
});

test('the shop: routes, a form post, Post/Redirect/Get and the store', async () => {
  const sb = await sandboxApp(appFiles('shop'));
  const say = async (r) => {
    const res = await sb.handler(toHttp(r));
    return { status: res.status, headers: Object.fromEntries(res.headers), text: new TextDecoder().decode(res.body) };
  };
  const post = await say({ method: 'POST', url: 'https://shop.example/orders', headers: [['Content-Type', 'application/x-www-form-urlencoded']], body: 'item=pen&price=20' });
  assert.equal(post.status, 303);
  assert.equal(post.headers.Location, '/orders/1');
  const second = await say({ method: 'POST', url: 'https://shop.example/orders', headers: [['Content-Type', 'application/x-www-form-urlencoded']], body: 'item=lamp&price=799' });
  assert.equal(second.headers.Location, '/orders/2', 'ids count up: 1, 2, …');
  const got = await say({ method: 'GET', url: 'https://shop.example/orders/2', headers: [], body: '' });
  assert.equal(got.text, '<h1>Order 2</h1><p>lamp for 799</p>');
  assert.equal(got.headers['Content-Length'], String(Buffer.byteLength(got.text)));
  sb.stop();
});

test('events follow one request from arrival to answer, each pointing at its cause', async () => {
  const sb = await sandboxApp(appFiles('middleware'));
  await sb.handler(toHttp({ method: 'GET', url: '/account', headers: [['Cookie', 'session=abc%20123']], body: '' }));
  const ev = sb.events().filter((e) => e.action === 1);
  const kinds = ev.filter((e) => ['http.request', 'mw.enter', 'mw.exit', 'route.match', 'handler.enter', 'http.response'].includes(e.kind)).map((e) => `${e.kind}${e.data.name ? ':' + e.data.name : ''}`);
  assert.deepEqual(kinds, ['http.request', 'mw.enter:logRequests', 'mw.exit:logRequests', 'route.match', 'mw.enter:requireLogin', 'mw.exit:requireLogin', 'handler.enter:(anonymous)', 'http.response']);
  const request = ev.find((e) => e.kind === 'http.request');
  const response = ev.find((e) => e.kind === 'http.response');
  assert.equal(response.cause.event, request.seq, 'the response points back at its request');
  assert.equal(ev.find((e) => e.kind === 'handler.enter').cause.event, ev.find((e) => e.kind === 'route.match').seq);
  assert.equal(response.data.status, 200);
  assert.ok(ev.some((e) => e.kind === 'code.line' && e.at.file === 'server.js'), "the handler's own lines are recorded too");
  sb.stop();
});

test('errors: a thrown error, next(err), an error handler, and a bad JSON body', async () => {
  const sb = await sandboxApp(appFiles('middleware'));
  const boom = await sb.handler(toHttp({ method: 'GET', url: '/boom', headers: [], body: '' }));
  assert.equal(boom.status, 500);
  assert.equal(new TextDecoder().decode(boom.body), 'error: the handler broke');
  const thrown = sb.events().find((e) => e.kind === 'error.thrown');
  assert.deepEqual([thrown.data.name, thrown.data.message], ['TypeError', 'the handler broke']);
  assert.equal(sb.events().find((e) => e.kind === 'error.handled').data.name, 'onError');
  const denied = await sb.handler(toHttp({ method: 'GET', url: '/account', headers: [], body: '' }));
  assert.equal(denied.status, 401);
  sb.stop();
  const api = await sandboxApp(appFiles('api'));
  const bad = await api.handler(toHttp({ method: 'POST', url: '/notes', headers: [['Content-Type', 'application/json']], body: '{oops' }));
  assert.equal(bad.status, 400);
  api.stop();
});

test('anything outside the supported surface fails with a message naming what is supported', async () => {
  const sb = await sandboxApp(appFiles('middleware'));
  await sb.handler(toHttp({ method: 'GET', url: '/unsupported', headers: [], body: '' }));
  const err = sb.events().find((e) => e.kind === 'error.thrown');
  assert.match(err.data.message, /res\.sendFile is not supported by the course's server/);
  assert.match(err.data.message, /status, header, cookie, send, json, redirect/);
  sb.stop();
});

test('no network: a handler cannot reach other sites or the machine', async () => {
  const files = { 'server.js': "import { server } from 'nexora:server'\nconst app = server()\napp.get('/', async (req, res) => { const r = await fetch('https://example.com'); res.send(await r.text()) })\napp.get('/fs', (req, res) => res.send(String(require('fs'))))\nexport default app\n" };
  const sb = await sandboxApp(files);
  for (const url of ['/', '/fs']) {
    const res = await sb.handler(toHttp({ method: 'GET', url, headers: [], body: '' }));
    assert.equal(res.status, 500);
  }
  const errors = sb.events().filter((e) => e.kind === 'error.thrown').map((e) => e.data.name);
  assert.deepEqual(errors, ['ReferenceError', 'ReferenceError']);
  sb.stop();
});

test('a runaway handler is stopped at the step limit and the request gets 503; other requests had their own budget', async () => {
  const files = { 'server.js': "import { server } from 'nexora:server'\nconst app = server()\napp.get('/ok', (req, res) => { let s = 0; for (let i = 0; i < 300; i++) s += i; res.send(String(s)) })\napp.get('/spin', (req, res) => { for (;;) {} })\nexport default app\n" };
  const sb = await sandboxApp(files, { maxSteps: 2000 });
  // 20 requests of ~600 steps each: far more than 2,000 in all, but each request has its own budget.
  for (let i = 0; i < 20; i++) assert.equal((await sb.handler(toHttp({ method: 'GET', url: '/ok', headers: [], body: '' }))).status, 200);
  const spin = await sb.handler(toHttp({ method: 'GET', url: '/spin', headers: [], body: '' }));
  assert.equal(spin.status, 503);
  assert.equal(sb.events().find((e) => e.kind === 'limit.hit').data.limit, 'steps');
  sb.stop();
});

test("the learner's edit restarts the server with the new file", async () => {
  const files = appFiles('shop');
  const sb = await sandboxApp(files);
  await sb.handler(toHttp({ method: 'POST', url: '/orders', headers: [['Content-Type', 'application/x-www-form-urlencoded']], body: 'item=pen&price=20' }));
  await sb.setFile('pages.js', files['pages.js'].replace('<h1>Cart</h1>', '<h1>Your cart</h1>'));
  const cart = await sb.handler(toHttp({ method: 'GET', url: '/cart', headers: [], body: '' }));
  assert.match(new TextDecoder().decode(cart.body), /Your cart/);
  const order = await sb.handler(toHttp({ method: 'GET', url: '/orders/1', headers: [], body: '' }));
  assert.equal(order.status, 404, 'a restart starts with empty stores, as a real server restart does');
  sb.stop();
});

test('the store: ids in order, copies not references, update, remove and keyed rows', async () => {
  const files = { 'server.js': "import { server, store } from 'nexora:server'\nconst app = server()\nconst s = store('t')\napp.get('/', (req, res) => {\n  const a = s.insert({ n: 1 }); a.n = 99\n  s.insert({ n: 2 })\n  s.update('1', { n: 10, id: 'x' })\n  s.remove('2')\n  s.set('key-1', { at: 'here' })\n  res.json({ list: s.list(), one: s.get('1'), missing: s.get('2') ?? null, same: store('t') === s })\n})\nexport default app\n" };
  const sb = await sandboxApp(files);
  const res = await sb.handler(toHttp({ method: 'GET', url: '/', headers: [], body: '' }));
  assert.deepEqual(JSON.parse(new TextDecoder().decode(res.body)), { list: [{ n: 10, id: '1' }, { at: 'here' }], one: { n: 10, id: '1' }, missing: null, same: true });
  const db = sb.events().filter((e) => e.kind.startsWith('db.')).map((e) => e.kind);
  assert.deepEqual(db, ['db.insert', 'db.insert', 'db.update', 'db.remove', 'db.set', 'db.list', 'db.get', 'db.get']);
  sb.stop();
});

test("the framework's own UTF-8 decoding matches the WHATWG Encoding Standard (TextDecoder)", async () => {
  const fw = await import(pathToFileURL(path.join(SANDBOX, 'server.js')).href);
  const td = new TextDecoder();
  const pool = [0x00, 0x41, 0x7f, 0x80, 0xbf, 0xc0, 0xc2, 0xdf, 0xe0, 0xed, 0xef, 0xf0, 0xf4, 0xf5, 0xff, 0x9f, 0xa0];
  for (const a of pool) for (const b of pool) for (const c of pool) {
    const u = new Uint8Array([a, b, c]);
    assert.equal(fw.utf8Decode(u), td.decode(u), `bytes ${[a, b, c].map((x) => x.toString(16))}`);
  }
  for (const s of ['₹499 — गुरु 😀', 'a\ud800b', '']) assert.deepEqual([...fw.utf8Encode(s)], [...new TextEncoder().encode(s)]);
  assert.deepEqual(fw.parseForm('a=1&b=x+y&a=2&c=%E2%82%B9&d'), { a: '1', b: 'x y', c: '₹', d: '' });
  assert.deepEqual(fw.parseCookies('a=1; b="two"; c=%20x'), { a: '1', b: 'two', c: ' x' });
  assert.deepEqual(fw.splitUrl('https://shop.example/orders/1?x=2#top'), { path: '/orders/1', search: 'x=2' });
});

test('a Sandbox run replays to identical events', async () => {
  const { jsrun } = await import(pathToFileURL(path.join(ROOT, 'client', 'src', 'engineering', 'engines', 'jsrun', 'host.ts')).href);
  const { canonical } = await import(pathToFileURL(path.join(ROOT, 'client', 'src', 'engineering', 'engines', 'core', 'canonical.ts')).href);
  const sb = await sandboxApp(appFiles('api'));
  const reqs = requests('api');
  for (const r of reqs) await sb.handler(toHttp(r));
  const rec = { ...sb.record(), engine: 'jsrun', actions: reqs.map((r) => ({ type: 'call', module: 'nexora:server', export: '__dispatch', args: [{ method: r.method, url: r.url, headers: r.headers, body: Buffer.from(r.body).toString('base64') }] })) };
  const again = await jsrun().replay(rec);
  assert.equal(canonical(again), canonical(sb.events()));
  sb.stop();
});

test('through the Worker runner the Sandbox gives the same responses and events as run directly', async () => {
  const { Sandbox, workerRunner } = await engine();
  const { serveJsRun } = await import(pathToFileURL(path.join(ROOT, 'client', 'src', 'engineering', 'engines', 'jsrun', 'worker-main.ts')).href);
  const { canonical } = await import(pathToFileURL(path.join(ROOT, 'client', 'src', 'engineering', 'engines', 'core', 'canonical.ts')).href);
  const fakeWorker = () => {
    const w = { onmessage: null, terminated: false, terminate() { this.terminated = true; } };
    const handle = serveJsRun({ post: (m) => setImmediate(() => !w.terminated && w.onmessage?.({ data: structuredClone(m) })) });
    let chain = Promise.resolve();
    w.postMessage = (m) => { chain = chain.then(() => handle(structuredClone(m))); };
    return w;
  };
  const viaWorker = await Sandbox.app({ files: appFiles('api'), entry: 'server.js' }, { serverSource, runner: () => workerRunner(fakeWorker) });
  const direct = await sandboxApp(appFiles('api'));
  for (const r of requests('api')) {
    const a = await viaWorker.handler(toHttp(r));
    const b = await direct.handler(toHttp(r));
    assert.deepEqual([a.status, a.headers, [...a.body]], [b.status, b.headers, [...b.body]], `${r.method} ${r.url}`);
  }
  assert.equal(canonical(viaWorker.events()), canonical(direct.events()));
  viaWorker.stop();
  direct.stop();
});
