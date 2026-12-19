'use strict';
/*
  The lab server base (phase P05; docs/engineering/RISKS.md R13): the course's
  apps under /lab/<app>/, each visitor's data apart, in memory, for one hour,
  with caps and rate limits; the lab's cookies scoped to /lab with their own
  names; the site's sign-in cookie never passed on; /lab passes private mode.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const express = require('express');
const { freePort } = require('./helpers/free-port');
const { createLab, rewriteResponse } = require('../src/engineering/lab');
const { isPublicPath } = require('../src/authz/access');

async function serve(options = {}) {
  const app = express();
  const lab = createLab(options);
  app.use('/lab', lab);
  await lab.ready;
  const port = await freePort();
  const server = await new Promise((resolve) => {
    const s = app.listen(port, '127.0.0.1', () => resolve(s));
  });
  const base = `http://127.0.0.1:${port}`;
  return { base, lab, close: () => new Promise((r) => server.close(r)) };
}

/** a tiny cookie-keeping client */
function client(base) {
  const jar = new Map();
  return async (pathname, init = {}) => {
    const cookie = [...jar].map(([n, v]) => `${n}=${v}`).join('; ');
    const res = await fetch(base + pathname, { redirect: 'manual', ...init, headers: { ...(cookie ? { cookie } : {}), ...(init.headers || {}) } });
    for (const line of res.headers.getSetCookie()) {
      const [nv] = line.split(';');
      const i = nv.indexOf('=');
      jar.set(nv.slice(0, i), nv.slice(i + 1));
    }
    return { res, text: await res.text(), jar };
  };
}

const form = { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: 'item=book&price=499' };

test('each visitor has their own orders, kept by a lab-only cookie scoped to /lab', async () => {
  const { base, close } = await serve();
  try {
    const a = client(base);
    const b = client(base);
    const first = await a('/lab/shop/cart');
    const set = first.res.headers.getSetCookie();
    assert.equal(set.length, 1);
    assert.match(set[0], /^nx_lab=[a-f0-9]{32}; Path=\/lab; Max-Age=3600; HttpOnly; SameSite=Lax$/);
    assert.match(first.text, /action="\/lab\/shop\/pay"/, 'absolute paths in the page point inside the lab');
    await a('/lab/shop/pay', form);
    const twice = await a('/lab/shop/pay', form);
    assert.match(twice.text, /Orders so far: 2\./);
    await b('/lab/shop/cart');
    const other = await b('/lab/shop/pay', form);
    assert.match(other.text, /Orders so far: 1\./, 'another visitor starts with no orders');
    const prg = await a('/lab/shop/pay-prg', form);
    assert.equal(prg.res.status, 303);
    assert.equal(prg.res.headers.get('location'), '/lab/shop/orders/3');
  } finally {
    await close();
  }
});

test("the site's sign-in cookie never reaches an app; an app's cookies get the lab's names and paths", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lab-apps-'));
  fs.mkdirSync(path.join(dir, 'echo'));
  fs.writeFileSync(path.join(dir, 'echo', 'server.js'), `import { server } from 'nexora:server'
const app = server()
app.get('/set', (req, res) => res.cookie('sid', 'x', { path: '/', httpOnly: true }).cookie('pref', 'y', { path: '/account', domain: 'evil.example' }).send('ok'))
app.get('/echo', (req, res) => res.json({ cookie: req.header('cookie') ?? null }))
export default app
`);
  const { base, close } = await serve({ appsDir: dir });
  try {
    const c = client(base);
    const set = await c('/lab/echo/set');
    const lines = set.res.headers.getSetCookie().filter((l) => !l.startsWith('nx_lab='));
    assert.deepEqual(lines, ['lab_echo_sid=x; Path=/lab/echo/; HttpOnly', 'lab_echo_pref=y; Path=/lab/echo/account']);
    const echo = await c('/lab/echo/echo', { headers: { cookie: 'nx.sid=SECRET; theme=dark; lab_echo_sid=x; lab_other_z=1' } });
    assert.deepEqual(JSON.parse(echo.text), { cookie: 'sid=x' });
  } finally {
    await close();
  }
});

test('visitors expire after an hour, the oldest go first at the cap, stores are capped', async () => {
  let t = 1_000_000;
  const { base, lab, close } = await serve({ now: () => t, maxVisitors: 3, rowsPerStore: 2 });
  try {
    const a = client(base);
    await a('/lab/shop/cart');
    for (let i = 0; i < 4; i++) await a('/lab/shop/pay', form);
    const list = await a('/lab/shop/orders');
    assert.match(list.text, /Orders so far: 2\./, 'only the newest rows are kept');
    assert.match(list.text, /<li>3: book<\/li><li>4: book<\/li>/);
    for (let i = 0; i < 3; i++) await client(base)('/lab/shop/cart');
    assert.equal(lab.visitors.size, 3);
    const again = await a('/lab/shop/orders');
    assert.ok(again.res.headers.getSetCookie().some((l) => l.startsWith('nx_lab=')), 'the oldest visitor was dropped and starts again');
    t += 60 * 60 * 1000;
    await client(base)('/lab/shop/cart');
    assert.equal(lab.visitors.size, 1, 'an hour later, everyone before has gone');
  } finally {
    await close();
  }
});

test('the lab is rate limited per address, and answers no unknown app', async () => {
  const { base, close } = await serve({ rate: { windowMs: 60_000, max: 3 } });
  try {
    const statuses = [];
    for (let i = 0; i < 5; i++) statuses.push((await fetch(`${base}/lab/shop/cart`)).status);
    assert.deepEqual(statuses, [200, 200, 200, 429, 429]);
  } finally {
    await close();
  }
  const other = await serve();
  try {
    assert.equal((await fetch(`${other.base}/lab/nothing/`)).status, 404);
  } finally {
    await other.close();
  }
});

test('/lab passes private mode, and only /lab', () => {
  for (const p of ['/lab', '/lab/', '/lab/shop/cart']) assert.equal(isPublicPath(p), true, p);
  for (const p of ['/labs', '/lab-x', '/learn/lab', '/api/lab']) assert.equal(isPublicPath(p), false, p);
});

test('rewriting keeps outside links and protocol-relative paths as they are', () => {
  const html = '<a href="/a">x</a><a href="//cdn.example/x">y</a><a href="https://e.example/">z</a><form action=\'/f\'>';
  const out = rewriteResponse({ status: 302, headers: [['Location', '//other.example/'], ['Content-Type', 'text/html'], ['Content-Length', String(html.length)]], body: Buffer.from(html) }, '/lab/shop', 'lab_shop_');
  assert.equal(out.headers[0][1], '//other.example/');
  assert.equal(out.body.toString(), '<a href="/lab/shop/a">x</a><a href="//cdn.example/x">y</a><a href="https://e.example/">z</a><form action=\'/lab/shop/f\'>');
  assert.equal(out.headers[2][1], String(out.body.length));
});

test('every lab link on the Labs page opens an address its app serves', () => {
  // The Labs page once linked to /lab/checkout/, which the shop doesn't serve (it has /cart and /orders): a 404.
  const fs = require('node:fs');
  const path = require('node:path');
  const root = path.join(__dirname, '..');
  const page = fs.readFileSync(path.join(root, 'client/src/pages/engineering/hub/LabsPage.tsx'), 'utf8');
  const links = [...page.matchAll(/href="\/lab\/([a-z0-9-]+)(\/[^"]*)"/g)].filter((m) => m[1] !== 'net');
  assert.ok(links.length >= 1, 'the Labs page links to a lab app');
  for (const [, app, where] of links) {
    const server = fs.readFileSync(path.join(root, 'content/engineering/lab-apps', app, 'server.js'), 'utf8');
    const served = [...server.matchAll(/app\.get\('([^']+)'/g)].map((m) => m[1]);
    assert.ok(served.includes(where), `/lab/${app}${where} is served (the app serves ${served.join(', ')})`);
  }
});
