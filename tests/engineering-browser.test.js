'use strict';
/*
  The Browser model (phase P05, docs/engineering/ENGINES.md §2), one standard
  area at a time: URLs (RFC 3986), cookies (RFC 6265bis), and the
  web-platform-tests cookie subset.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const ROOT = path.join(__dirname, '..');
const CORE = path.join(ROOT, 'client', 'src', 'engineering', 'engines', 'browser', 'core');
const load = (f) => import(pathToFileURL(path.join(CORE, f)).href);

test('URLs: parse, resolve references (RFC 3986 §5.4 examples), origins and sites', async () => {
  const { parseUrl, resolveUrl, serializeUrl, originOf, sameOrigin, sameSite, registrableDomain } = await load('url.ts');
  const base = parseUrl('http://a/b/c/d;p?q');
  const cases = {
    'g': 'http://a/b/c/g', './g': 'http://a/b/c/g', 'g/': 'http://a/b/c/g/', '/g': 'http://a/g',
    '?y': 'http://a/b/c/d;p?y', 'g?y': 'http://a/b/c/g?y', '#s': 'http://a/b/c/d;p?q#s', 'g#s': 'http://a/b/c/g#s',
    ';x': 'http://a/b/c/;x', '': 'http://a/b/c/d;p?q', '.': 'http://a/b/c/', './': 'http://a/b/c/', '..': 'http://a/b/',
    '../': 'http://a/b/', '../g': 'http://a/b/g', '../..': 'http://a/', '../../g': 'http://a/g',
    '../../../g': 'http://a/g', '/./g': 'http://a/g', '/../g': 'http://a/g', 'g.': 'http://a/b/c/g.', '.g': 'http://a/b/c/.g',
    'g..': 'http://a/b/c/g..', '..g': 'http://a/b/c/..g', './../g': 'http://a/b/g', 'g/./h': 'http://a/b/c/g/h', 'g/../h': 'http://a/b/c/h',
  };
  for (const [ref, want] of Object.entries(cases)) assert.equal(serializeUrl(resolveUrl(ref, base)), want, `"${ref}"`);
  const u = parseUrl('HTTPS://Shop.Example:443/cart?x=1#top');
  assert.equal(u.host, 'shop.example');
  assert.equal(u.port, null, 'the default port is dropped');
  assert.equal(originOf(u), 'https://shop.example');
  assert.ok(sameOrigin(parseUrl('https://shop.example/a'), parseUrl('https://shop.example:443/b')));
  assert.ok(!sameOrigin(parseUrl('https://shop.example/'), parseUrl('http://shop.example/')));
  assert.equal(registrableDomain('www.shop.co.in'), 'shop.co.in');
  assert.equal(registrableDomain('co.in'), null, 'a public suffix has no registrable domain');
  assert.ok(sameSite(parseUrl('https://a.shop.example/'), parseUrl('https://b.shop.example/')));
  assert.ok(!sameSite(parseUrl('https://shop.example/'), parseUrl('http://shop.example/')), 'sites are schemeful');
  assert.throws(() => parseUrl('ftp://x/'));
});

test('cookies: dates, domains and paths follow RFC 6265bis', async () => {
  const { parseCookieDate, domainMatch, defaultPath, pathMatch } = await load('cookies.ts');
  assert.equal(parseCookieDate('Wed, 21 Oct 2037 07:28:00 GMT'), Date.UTC(2037, 9, 21, 7, 28, 0));
  assert.equal(parseCookieDate('21-Oct-37 07:28:00'), Date.UTC(2037, 9, 21, 7, 28, 0), 'two-digit years below 70 are 20xx');
  assert.equal(parseCookieDate('Thu, 01 Jan 70 00:00:00'), 0);
  assert.equal(parseCookieDate('Feb 30 2030 10:00:00'), null, 'a day the month does not have');
  assert.equal(parseCookieDate('not a date'), null);
  assert.ok(domainMatch('www.shop.example', 'shop.example'));
  assert.ok(!domainMatch('badshop.example', 'shop.example'));
  assert.equal(defaultPath('/account/orders'), '/account');
  assert.equal(defaultPath('/cart'), '/');
  assert.ok(pathMatch('/account/orders', '/account'));
  assert.ok(!pathMatch('/accounts', '/account'));
});

test('the cookie jar stores, refuses with a rule, and sends in order', async () => {
  const { cookieJar } = await load('cookies.ts');
  const { parseUrl } = await load('url.ts');
  const jar = cookieJar();
  const same = { now: 1_000_000, sameSite: true, topLevelNavigation: true, method: 'GET' };
  const https = parseUrl('https://shop.example/account/login');
  assert.equal(jar.store('sid=abc; Path=/; HttpOnly; Secure', https, same).stored, true);
  assert.equal(jar.store('theme=dark', https, same).cookie.path, '/account');
  assert.deepEqual(jar.store('x=1; Domain=example', https, same), { stored: false, name: 'x', rule: 'cookie-domain-public-suffix' });
  assert.deepEqual(jar.store('x=1; Domain=other.example', https, same), { stored: false, name: 'x', rule: 'cookie-domain-mismatch' });
  assert.deepEqual(jar.store('__Host-a=1; Secure; Path=/a', https, same), { stored: false, name: '__Host-a', rule: 'cookie-prefix-host' });
  assert.deepEqual(jar.store('sid=evil', parseUrl('http://shop.example/'), same), { stored: false, name: 'sid', rule: 'cookie-leave-secure-alone' });
  const got = jar.retrieve(parseUrl('https://shop.example/account/orders'), same);
  assert.equal(got.header, 'theme=dark; sid=abc', 'longer paths first');
  const plain = jar.retrieve(parseUrl('http://shop.example/account/x'), same);
  assert.equal(plain.header, 'theme=dark');
  assert.deepEqual(plain.left, [{ name: 'sid', rule: 'cookie-send-secure-https-only' }]);
  // cross-site: a cookie with no SameSite counts as Lax (by default), so a cross-site POST leaves it behind
  const post = jar.retrieve(parseUrl('https://shop.example/account/x'), { ...same, sameSite: false, method: 'POST' });
  assert.equal(post.header, null);
  assert.ok(post.left.some((l) => l.rule === 'cookie-send-samesite-lax-default'));
  // Max-Age=0 deletes
  jar.store('theme=; Max-Age=0; Path=/account', https, { ...same, now: 2_000_000 });
  assert.equal(jar.retrieve(parseUrl('https://shop.example/account/x'), { ...same, now: 2_000_001 }).header, 'sid=abc');
  // the creation time survives a replacement, so the order stays put
  jar.store('a=1; Path=/', https, { ...same, now: 3_000_000 });
  jar.store('sid=new; Path=/; Secure; HttpOnly', https, { ...same, now: 3_000_001 });
  assert.equal(jar.retrieve(https, { ...same, now: 3_000_002 }).header, 'sid=new; a=1');
});

test('web-platform-tests: every cookie case the model claims passes', async () => {
  const { runCookieSubset } = await import(pathToFileURL(path.join(ROOT, 'scripts', 'engineering', 'wpt', 'cookies.mjs')).href);
  const results = await runCookieSubset();
  const run = results.filter((r) => !r.skipped);
  assert.ok(run.length >= 200, `the subset has ${run.length} cases`);
  const failed = run.filter((r) => !r.ok).map((r) => `${r.file}: ${r.name} (expected ${JSON.stringify(r.expected)}, got ${JSON.stringify(r.got)})`);
  assert.deepEqual(failed, []);
  for (const r of results.filter((x) => x.reason)) assert.ok(r.reason.length > 40, 'a case the model does not claim says why');
});

test('HTTP cache tests: no required test fails against the model', { timeout: 600_000 }, async () => {
  const { runCacheTests, NOT_CLAIMED } = await import(pathToFileURL(path.join(ROOT, 'scripts', 'engineering', 'wpt', 'cache-tests.mjs')).href);
  const results = await runCacheTests();
  const failed = results.filter((r) => r.result === 'conformance test failed' && !NOT_CLAIMED[r.id]).map((r) => `${r.id}: ${JSON.stringify(r.detail)}`);
  assert.deepEqual(failed, []);
  assert.ok(results.filter((r) => r.result === 'passed').length >= 240, 'the cache passes the suite it claims');
});

test('calendar arithmetic matches Date for every day from 1600 to 2600, without using Date', async () => {
  const { daysFromCivil, civilFromDays, utcParts } = await load('time.ts');
  for (let day = daysFromCivil(1600, 1, 1); day <= daysFromCivil(2600, 12, 31); day += 1) {
    const d = new Date(day * 86400000);
    const c = civilFromDays(day);
    if (c.y !== d.getUTCFullYear() || c.m !== d.getUTCMonth() + 1 || c.d !== d.getUTCDate()) assert.fail(`day ${day}`);
  }
  const t = Date.UTC(2038, 0, 19, 3, 14, 8);
  assert.deepEqual(utcParts(t), { y: 2038, m: 1, d: 19, h: 3, mi: 14, s: 8, weekday: new Date(t).getUTCDay() });
});

test('HTTP dates: the three forms RFC 9110 accepts, and nothing else', async () => {
  const { parseHttpDate, httpDate } = await load('cache.ts');
  const t = Date.UTC(1994, 10, 6, 8, 49, 37);
  assert.equal(parseHttpDate('Sun, 06 Nov 1994 08:49:37 GMT'), t);
  assert.equal(parseHttpDate('Sunday, 06-Nov-94 08:49:37 GMT', Date.UTC(2026, 0, 1)), t);
  assert.equal(parseHttpDate('Sun Nov  6 08:49:37 1994'), t);
  assert.equal(httpDate(t), 'Sun, 06 Nov 1994 08:49:37 GMT');
  assert.equal(parseHttpDate('SUN, 06 Nov 1994 08:49:37 GMT'), null, 'HTTP-date is case-sensitive');
  assert.equal(parseHttpDate('Sun, 31 Feb 1994 08:49:37 GMT'), null);
});

test('redirects: method changes follow RFC 9110 §15.4; too many is an error', async () => {
  const { followRedirects } = await load('redirects.ts');
  const enc = new TextEncoder();
  const site = async (req) => {
    const u = new URL(req.url);
    if (u.pathname.startsWith('/r/')) {
      const [, , code, ...rest] = u.pathname.split('/');
      return { status: Number(code), headers: [['Location', '/' + rest.join('/')]], body: new Uint8Array() };
    }
    if (u.pathname === '/loop') return { status: 302, headers: [['Location', '/loop']], body: new Uint8Array() };
    return { status: 200, headers: [], body: enc.encode(`${req.method} ${u.pathname} ${req.body.length}`) };
  };
  const post = (path) => ({ method: 'POST', url: `https://shop.example${path}`, headers: [['Content-Type', 'application/x-www-form-urlencoded']], body: enc.encode('a=1') });
  const text = (r) => new TextDecoder().decode(r.response.body);
  assert.equal(text(await followRedirects(post('/r/303/done'), site)), 'GET /done 0');
  assert.equal(text(await followRedirects(post('/r/302/done'), site)), 'GET /done 0');
  assert.equal(text(await followRedirects(post('/r/301/done'), site)), 'GET /done 0');
  assert.equal(text(await followRedirects(post('/r/307/done'), site)), 'POST /done 3');
  assert.equal(text(await followRedirects(post('/r/308/done'), site)), 'POST /done 3');
  const r = await followRedirects(post('/r/303/done'), site);
  assert.deepEqual(r.hops.map((h) => [h.status, h.method, h.nextMethod, h.rule]), [[303, 'POST', 'GET', 'redirect-303-see-other']]);
  const loop = await followRedirects({ method: 'GET', url: 'https://shop.example/loop', headers: [], body: new Uint8Array() }, site);
  assert.equal(loop.ok, false);
  assert.equal(loop.error, 'too-many-redirects');
  assert.equal(loop.hops.length, 20);
});

// ---------------------------------------------------------------- the engine

const enc = new TextEncoder();
const dec = new TextDecoder();
/** a small shop: a cart page with a pay form, an orders list, a PRG variant, and an API on another origin */
function shopSites() {
  const orders = [];
  const html = (body, title = 'Shop') => `<!doctype html><title>${title}</title>${body}`;
  const reply = (status, headers, body) => ({ status, headers: [['Content-Type', 'text/html; charset=utf-8'], ...headers], body: enc.encode(body) });
  const shop = async (req) => {
    const u = new URL(req.url);
    const cookie = (req.headers.find(([n]) => n.toLowerCase() === 'cookie') || [])[1] || '';
    if (u.pathname === '/login') return reply(302, [['Location', '/cart'], ['Set-Cookie', 'sid=s1; Path=/; HttpOnly; Secure; SameSite=Lax']], '');
    if (u.pathname === '/cart')
      return reply(200, [['Cache-Control', 'no-store']], html(`<p>${cookie}</p><form id="pay" method="post" action="/pay"><input name="item" value="pen"><input type="number" name="qty" value="1"><button id="go">Pay</button></form><form id="pay-prg" method="post" action="/pay-prg"><input name="item" value="pen"><button>Pay</button></form><a id="orders" href="/orders">Orders</a>`, 'Cart'));
    if (u.pathname === '/pay' && req.method === 'POST') {
      orders.push(dec.decode(req.body));
      return reply(200, [], html(`<p>Paid. Orders: ${orders.length}</p>`, 'Paid'));
    }
    if (u.pathname === '/pay-prg' && req.method === 'POST') {
      orders.push(dec.decode(req.body));
      return reply(303, [['Location', '/orders']], '');
    }
    if (u.pathname === '/orders') return reply(200, [['Cache-Control', 'max-age=60']], html(`<ul>${orders.map((o) => `<li>${o}</li>`).join('')}</ul>`, 'Orders'));
    return reply(404, [], html('Not found'));
  };
  const api = async (req) => {
    const u = new URL(req.url);
    const origin = (req.headers.find(([n]) => n.toLowerCase() === 'origin') || [])[1];
    if (req.method === 'OPTIONS') return { status: 204, headers: [['Access-Control-Allow-Origin', 'https://shop.example'], ['Access-Control-Allow-Methods', 'PUT'], ['Access-Control-Allow-Headers', 'content-type'], ['Access-Control-Max-Age', '600']], body: new Uint8Array() };
    if (u.pathname === '/open') return { status: 200, headers: [['Content-Type', 'application/json'], ['Access-Control-Allow-Origin', '*'], ['X-Secret', '1']], body: enc.encode('{"ok":true}') };
    if (u.pathname === '/closed') return { status: 200, headers: [['Content-Type', 'application/json']], body: enc.encode('{"ok":true}') };
    return { status: 200, headers: [['Content-Type', 'application/json'], ['Access-Control-Allow-Origin', origin || '']], body: enc.encode(`{"method":"${req.method}"}`) };
  };
  return { sites: { 'shop.example': shop, 'api.example': api }, orders };
}
const kinds = (events) => events.map((e) => e.kind);

test('the browser model: a POST, then reload asks before sending it again (RFC 9110 §9.2.1)', async () => {
  const { NexoraBrowser } = await load('browser.ts');
  const { sites, orders } = shopSites();
  const b = NexoraBrowser.create({ sites, seed: 1 });
  await b.navigate('https://shop.example/login');
  assert.equal(b.state().url, 'https://shop.example/cart');
  assert.equal(b.state().cookies[0].name, 'sid');
  const paid = await b.submit('#pay', { qty: '2' });
  const sent = paid.find((e) => e.kind === 'request.build');
  assert.equal(sent.data.method, 'POST');
  assert.equal(sent.data.body, 'item=pen&qty=2');
  assert.deepEqual(sent.data.cookies, ['sid']);
  assert.equal(orders.length, 1);
  const asked = await b.reload();
  assert.deepEqual(kinds(asked), ['reload.confirm']);
  assert.equal(asked[0].cause.rule, 'http-safe-methods');
  assert.equal(orders.length, 1, 'nothing is sent until the learner answers');
  await b.answer(true);
  assert.equal(orders.length, 2, 'resending repeats the order');
  await b.reload({ resend: false });
  assert.equal(orders.length, 2);
});

test('the browser model: Post/Redirect/Get leaves a GET entry, so reload is safe', async () => {
  const { NexoraBrowser } = await load('browser.ts');
  const { sites, orders } = shopSites();
  const b = NexoraBrowser.create({ sites, seed: 1 });
  await b.navigate('https://shop.example/login');
  const ev = await b.submit('#pay-prg');
  const hop = ev.find((e) => e.kind === 'redirect.follow');
  assert.deepEqual([hop.data.status, hop.data.method, hop.data.nextMethod, hop.cause.rule], [303, 'POST', 'GET', 'redirect-303-see-other']);
  assert.equal(b.state().history.at(-1).method, 'GET');
  const again = await b.reload();
  assert.ok(!kinds(again).includes('reload.confirm'));
  assert.equal(orders.length, 1);
  // a reload revalidates even a fresh cached page (Fetch cache mode "no-cache")
  assert.ok(kinds(again).includes('cache.revalidate') || kinds(again).includes('cache.miss'));
});

test('the browser model: history, the cache and time', async () => {
  const { NexoraBrowser } = await load('browser.ts');
  const { sites } = shopSites();
  const b = NexoraBrowser.create({ sites, seed: 1 });
  await b.navigate('https://shop.example/login');
  await b.click('#orders');
  const second = await b.navigate('https://shop.example/orders');
  assert.ok(kinds(second).includes('cache.hit'), 'fresh for 60 s: no request');
  assert.ok(!kinds(second).includes('http.send'));
  await b.wait(61_000);
  const stale = await b.navigate('https://shop.example/orders');
  assert.ok(kinds(stale).includes('http.send'));
  const back = await b.back();
  assert.deepEqual(kinds(back), ['history.traverse']);
  assert.equal(b.state().index, 2);
});

test('the browser model: CORS allows, blocks and preflights with the reason', async () => {
  const { NexoraBrowser } = await load('browser.ts');
  const { sites } = shopSites();
  const b = NexoraBrowser.create({ sites, seed: 1 });
  await b.navigate('https://shop.example/cart');
  const open = await b.fetch('https://api.example/open');
  const done = open.find((e) => e.kind === 'fetch.done');
  assert.equal(done.data.ok, true);
  assert.ok(!done.data.headers.some(([n]) => n.toLowerCase() === 'x-secret'), 'unexposed headers stay hidden');
  const closed = await b.fetch('https://api.example/closed');
  assert.equal(closed.find((e) => e.kind === 'cors.block').cause.rule, 'cors-no-allow-origin');
  const put = await b.fetch('https://api.example/item', { method: 'PUT', headers: [['Content-Type', 'application/json']], body: '{}' });
  const pre = put.find((e) => e.kind === 'cors.preflight');
  assert.equal(pre.data.ok, true);
  assert.equal(pre.data.cached, false);
  assert.equal(put.find((e) => e.kind === 'fetch.done').data.body, '{"method":"PUT"}');
  const again = await b.fetch('https://api.example/item', { method: 'PUT', headers: [['Content-Type', 'application/json']], body: '{}' });
  assert.equal(again.find((e) => e.kind === 'cors.preflight').data.cached, true, 'max-age 600 remembers the preflight');
  const del = await b.fetch('https://api.example/item', { method: 'DELETE' });
  assert.equal(del.find((e) => e.kind === 'cors.block').cause.rule, 'cors-preflight-method-not-allowed');
});

test('the browser model: every event is registered, and the same record replays to identical events', async () => {
  const { nexoraBrowser, BROWSER_VERSION } = await load('browser.ts');
  const { canonical } = await import(pathToFileURL(path.join(ROOT, 'client/src/engineering/engines/core/canonical.ts')).href);
  const record = {
    engine: 'browser', engineVersion: BROWSER_VERSION, seed: 7, inputs: {}, knobs: {},
    actions: [
      { type: 'navigate', url: 'https://shop.example/login' },
      { type: 'submit', selector: '#pay', values: { qty: '3' } },
      { type: 'reload' }, { type: 'answer', resend: true },
      { type: 'click', selector: '#orders' }, { type: 'back' }, { type: 'wait', ms: 5000 },
      { type: 'fetch', url: 'https://api.example/item', method: 'PUT', headers: [['Content-Type', 'application/json']] },
      { type: 'raw', url: 'https://shop.example/', text: 'GET /orders HTTP/1.1\r\nHost: shop.example\r\n\r\nGET /' },
      { type: 'raw', url: 'https://shop.example/', text: 'GET /orders HTTP/1.1\r\n\r\n' },
    ],
  };
  const a = nexoraBrowser({ sites: shopSites().sites });
  await a.start(record);
  const b = nexoraBrowser({ sites: shopSites().sites });
  const replayed = await b.replay(record);
  assert.equal(canonical(replayed), canonical(a.events()));
  assert.ok(a.events().length > 30);
});

test('the page: links and forms are found, and the three form encodings follow the HTML and URL standards', async () => {
  const { readPage, entryList, urlencoded, textPlain, multipart } = await load('html.ts');
  const page = readPage(`<title>T &amp; C</title><!-- <a href="/hidden">x</a> -->
    <a id="home" href="/">Home</a><a href='/b?x=1&amp;y=2'>B</a>
    <form id="f" method="POST" action="/send" enctype="multipart/form-data">
      <input name="q" value="a b&c~*">
      <input type="checkbox" name="c" checked><input type="checkbox" name="d">
      <input type="radio" name="r" value="1"><input type="radio" name="r" value="2" checked>
      <select name="s"><option>one</option><option value="2" selected>two</option></select>
      <textarea name="t">
line1
line2</textarea>
      <input name="off" value="x" disabled>
      <button name="go" value="yes">Send</button><button type="reset" name="no">No</button>
    </form>
    <form><input name="outside2"></form>`);
  assert.equal(page.title, 'T & C');
  assert.deepEqual(page.links.map((l) => l.href), ['/', '/b?x=1&y=2']);
  assert.equal(page.forms.length, 2);
  const f = page.forms[0];
  assert.deepEqual([f.method, f.enctype, f.action], ['POST', 'multipart/form-data', '/send']);
  const go = f.controls.find((c) => c.name === 'go');
  const entries = entryList(f, {}, go);
  assert.deepEqual(entries.map((e) => [e.name, e.value]), [['q', 'a b&c~*'], ['c', 'on'], ['r', '2'], ['s', '2'], ['t', 'line1\nline2'], ['go', 'yes']]);
  assert.equal(urlencoded(entries), 'q=a+b%26c%7E*&c=on&r=2&s=2&t=line1%0D%0Aline2&go=yes');
  assert.equal(textPlain([{ name: 'a', value: 'x\ny' }]), 'a=x\r\ny\r\n');
  const body = new TextDecoder().decode(multipart([{ name: 'n"m', value: 'v' }], 'B'));
  assert.equal(body, '--B\r\nContent-Disposition: form-data; name="n%22m"\r\n\r\nv\r\n--B--\r\n');
  assert.deepEqual(entryList(f, { q: 'new', c: false, r: '1' }).map((e) => [e.name, e.value]).slice(0, 2), [['q', 'new'], ['r', '1']]);
});

test('a lost answer (fetch with lose): the site did its work, the page sees a network error, and a retry is a new request (RFC 9110 §9.2.2)', async () => {
  const { nexoraBrowser } = await load('browser.ts');
  const { sites, orders } = shopSites();
  const b = nexoraBrowser({ sites });
  const post = { type: 'fetch', url: '/pay', method: 'POST', headers: [['Content-Type', 'application/x-www-form-urlencoded']], body: 'item=pen' };
  await b.start({ engine: 'browser', engineVersion: '1.2.0', seed: 1, inputs: {}, knobs: {}, actions: [{ type: 'navigate', url: 'https://shop.example/cart' }, { ...post, lose: true }, post] });
  const ev = b.events();
  // the site saw both, and stored both: losing the answer does not undo the work
  assert.equal(orders.length, 2);
  const lost = ev.filter((e) => e.kind === 'http.lost');
  assert.equal(lost.length, 1);
  assert.deepEqual([lost[0].data.method, lost[0].data.status, lost[0].cause.rule], ['POST', 200, 'http-idempotent-methods']);
  // the lost answer never arrives: no http.receive for it, and page code gets a network error, not a status
  const sends = ev.filter((e) => e.kind === 'http.send' && e.data.method === 'POST');
  assert.equal(sends.length, 2);
  const between = ev.filter((e) => e.seq > sends[0].seq && e.seq < sends[1].seq).map((e) => e.kind);
  assert.ok(!between.includes('http.receive'));
  assert.ok(between.includes('fetch.fail') && !between.includes('fetch.done'));
  // the retry is an ordinary request, answered as usual; the next fetch loses nothing
  assert.equal(ev.filter((e) => e.kind === 'fetch.done').length, 1);
  b.stop();
});

test('HTTP/1.1 requests are read as RFC 9112 says, and broken ones get the right refusal', async () => {
  const { parseRequest } = await load('h1.ts');
  const ok = parseRequest('POST /pay HTTP/1.1\r\nHost: shop.example\r\nContent-Type: application/x-www-form-urlencoded\r\nContent-Length: 6\r\n\r\nqty=2&');
  assert.equal(ok.ok, true);
  assert.equal(ok.request.method, 'POST');
  assert.equal(dec.decode(ok.request.body), 'qty=2&');
  const bare = parseRequest('GET / HTTP/1.1\nHost: a\n\n');
  assert.equal(bare.ok, true, 'a bare LF is accepted (§2.2)');
  const chunked = parseRequest('POST / HTTP/1.1\r\nHost: a\r\nTransfer-Encoding: chunked\r\n\r\n3\r\nabc\r\n2\r\nde\r\n0\r\n\r\n');
  assert.equal(dec.decode(chunked.request.body), 'abcde');
  // Content-Length counts bytes, not characters: "₹" is three bytes in UTF-8
  const rupee = parseRequest('POST / HTTP/1.1\r\nHost: a\r\nContent-Length: 1\r\n\r\n₹');
  assert.equal(rupee.ok, true);
  assert.equal(rupee.request.body.length, 1);
  assert.ok(rupee.request.extra.length > 0, 'the rest of the character is left over');
  const refused = {
    'GET /\r\nHost: a\r\n\r\n': [400, 'h1-request-line'],
    'GET / HTTP/2.0\r\nHost: a\r\n\r\n': [505, 'h1-version'],
    'GET / HTTP/1.1\r\nHost : a\r\n\r\n': [400, 'h1-field-line'],
    'GET / HTTP/1.1\r\nAccept: x\r\n\r\n': [400, 'h1-host'],
    'GET / HTTP/1.1\r\nHost: a\r\nHost: b\r\n\r\n': [400, 'h1-host'],
    'POST / HTTP/1.1\r\nHost: a\r\nContent-Length: ten\r\n\r\n': [400, 'h1-length'],
    // chunked must come last, or the length cannot be known (§6.3 rule 4)
    'POST / HTTP/1.1\r\nHost: a\r\nTransfer-Encoding: gzip\r\n\r\n': [400, 'h1-length'],
    // a coding the server does not know (§6.1)
    'POST / HTTP/1.1\r\nHost: a\r\nTransfer-Encoding: gzip, chunked\r\n\r\n0\r\n\r\n': [501, 'h1-transfer-coding'],
    'POST / HTTP/1.1\r\nHost: a\r\nContent-Length: 20\r\n\r\nshort': [408, 'h1-incomplete'],
  };
  for (const [text, [status, rule]] of Object.entries(refused)) {
    const r = parseRequest(text);
    assert.equal(r.ok, false, JSON.stringify(text));
    assert.deepEqual([r.status, r.rule], [status, rule], JSON.stringify(text));
  }
});

test('the browser model: a request typed by hand is sent exactly as written (raw)', async () => {
  const { NexoraBrowser } = await load('browser.ts');
  const { sites, orders } = shopSites();
  const b = NexoraBrowser.create({ sites, seed: 1 });
  const ev = await b.raw('https://shop.example/', 'POST /pay HTTP/1.1\r\nHost: shop.example\r\nContent-Length: 6\r\n\r\nqty=2&');
  const send = ev.find((e) => e.kind === 'http.send');
  assert.deepEqual(send.data.headers, [['Host', 'shop.example'], ['Content-Length', '6']], 'nothing is added: no User-Agent, no cookies');
  assert.equal(send.data.start, 'POST /pay HTTP/1.1');
  assert.deepEqual(orders, ['qty=2&']);
  assert.equal(ev.find((e) => e.kind === 'http.receive').data.status, 200);
  assert.equal(b.state().history.length, 0, 'the page and history stay as they were');
  const broken = await b.raw('https://shop.example/', 'POST /pay HTTP/1.1\r\nContent-Length: 6\r\n\r\nqty=2&');
  assert.equal(broken.find((e) => e.kind === 'http.reject').cause.rule, 'h1-host');
  assert.equal(broken.find((e) => e.kind === 'http.receive').data.status, 400);
  assert.equal(orders.length, 1, 'a refused message never reaches the shop');
  const extra = await b.raw('https://shop.example/', 'GET /orders HTTP/1.1\r\nHost: shop.example\r\nContent-Length: 0\r\n\r\nhello');
  assert.equal(extra.find((e) => e.kind === 'http.extra').data.bytes, 5);
});
