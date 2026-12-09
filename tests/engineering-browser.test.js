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
