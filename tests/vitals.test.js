// Real-user speed (src/vitals.js, src/routes/vitals.js; docs/redesign/06 F15): route patterns hide
// names and ids, reports are validated, the 75th percentile is the nearest-rank one, a daily cap
// holds, nothing about the person is stored, and only staff read the summary.
process.env.NODE_ENV = 'test';
process.env.DB_PATH = ':memory:';

const test = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const { initDb, all } = require('../src/db');
const vitals = require('../src/vitals');
const { freePort } = require('./helpers/free-port');

test.before(() => initDb());

test('routes become patterns: no names, ids or tokens', () => {
  assert.equal(vitals.routeOf('/problems/1234?tab=x#y'), '/problems/:id');
  assert.equal(vitals.routeOf('/u/Asha_99'), '/u/:name');
  assert.equal(vitals.routeOf('/reset/abcDEF123xyz'), '/reset/:token');
  assert.equal(vitals.routeOf('/courses/dsa/arrays/two-pointers'), '/courses/dsa/arrays/two-pointers');
  assert.equal(vitals.routeOf('/gate/practice/5f3a9c2e1b'), '/gate/practice/:id');
  assert.equal(vitals.routeOf('/search/a%20b%20c'), '/search/:id');
  assert.equal(vitals.routeOf('/'), '/');
  assert.equal(vitals.routeOf('https://evil.test/x'), null);
  assert.equal(vitals.routeOf(42), null);
});

test('reports are validated: known metrics in range, targets only for INP and only selector-like', () => {
  assert.equal(vitals.parseReport(null), null);
  assert.equal(vitals.parseReport({ route: '/', device: 'tv', metrics: [{ name: 'LCP', value: 1 }] }), null);
  const rows = vitals.parseReport({
    route: '/home',
    device: 'mobile',
    metrics: [
      { name: 'LCP', value: 1834.567, target: 'img.hero' },
      { name: 'INP', value: 96, target: 'button.ed-primary' },
      { name: 'CLS', value: 0.012 },
      { name: 'INP', value: 50, target: '<script>alert(1)</script>' },
      { name: 'FID', value: 10 },
      { name: 'LCP', value: -1 },
      { name: 'CLS', value: 99 },
      { name: 'TTFB', value: 'fast' },
    ],
  });
  assert.deepEqual(rows, [
    { route: '/home', device: 'mobile', metric: 'LCP', value: 1834.567, target: null },
    { route: '/home', device: 'mobile', metric: 'INP', value: 96, target: 'button.ed-primary' },
    { route: '/home', device: 'mobile', metric: 'CLS', value: 0.012, target: null },
    { route: '/home', device: 'mobile', metric: 'INP', value: 50, target: null },
  ]);
  const many = vitals.parseReport({ route: '/', device: 'desktop', metrics: Array.from({ length: 50 }, () => ({ name: 'LCP', value: 1 })) });
  assert.equal(many.length, 10, 'at most 10 measures per report');
});

test('p75 is the nearest-rank 75th percentile', () => {
  assert.equal(vitals.p75([]), null);
  assert.equal(vitals.p75([7]), 7);
  assert.equal(vitals.p75([1, 2, 3, 4]), 3);
  assert.equal(vitals.p75([4, 1, 3, 2, 5]), 4);
  assert.equal(vitals.p75(Array.from({ length: 100 }, (_, i) => i + 1)), 75);
  assert.equal(vitals.ratingOf('INP', 200), 'good');
  assert.equal(vitals.ratingOf('INP', 201), 'needs-improvement');
  assert.equal(vitals.ratingOf('CLS', 0.3), 'poor');
});

test('the summary gives p75 per route and device, the site overall and the slowest targets', async () => {
  const now = Date.UTC(2026, 11, 17, 12);
  const add = (route, device, metric, values, target) =>
    vitals.store(values.map((value) => ({ route, device, metric, value, target: target ?? null })), now);
  await add('/home', 'mobile', 'INP', [80, 120, 240, 600], 'button.go');
  await add('/home', 'mobile', 'LCP', [1200, 1500, 2600, 4100]);
  await add('/home', 'desktop', 'INP', [40, 60]);
  await add('/solve/:id', 'desktop', 'INP', [300, 320, 900], 'div.cm-content');
  await vitals.store([{ route: '/old', device: 'mobile', metric: 'INP', value: 5000, target: 'a' }], now - 20 * 86400000);
  const s = await vitals.summary({ days: 7, now });
  assert.equal(s.rows, 13, 'only the last 7 days');
  const home = s.routes.find((r) => r.route === '/home' && r.device === 'mobile');
  assert.deepEqual(home.INP, { p75: 240, n: 4, rating: 'needs-improvement' });
  assert.deepEqual(home.LCP, { p75: 2600, n: 4, rating: 'needs-improvement' });
  assert.equal(home.CLS.p75, null);
  assert.equal(s.routes[0].route, '/solve/:id', 'slowest INP first');
  assert.equal(s.site.desktop.INP.p75, 320);
  assert.deepEqual(s.slowest[0], { route: '/solve/:id', target: 'div.cm-content', p75: 900, n: 3 }, 'nearest rank: the 3rd of 3');
  assert.ok(!s.slowest.some((x) => x.route === '/old'));
  const cols = (await all('PRAGMA table_info(vitals)')).map((c) => c.name);
  assert.deepEqual(cols.filter((c) => /user|session|ip|sid/i.test(c)), [], 'nothing identifies the person');
});

test('the daily cap stops a flood', async () => {
  // A fixed day long past: the file's other tests report "today", and a full cap on
  // the real date would drop their rows (this test once used 2026-12-20 and failed on it).
  const day = Date.UTC(2020, 0, 15, 9);
  const orig = vitals.DAILY_CAP;
  assert.ok(orig >= 10000);
  // Fill to just under the cap with one statement, then see only the room left is used.
  const { run } = require('../src/db');
  await run(
    `WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < ?)
     INSERT INTO vitals(day, at, route, metric, value, device) SELECT '2020-01-15', ?, '/x', 'LCP', 1, 'mobile' FROM n`,
    [orig - 2, day],
  );
  const rows = Array.from({ length: 5 }, () => ({ route: '/x', device: 'mobile', metric: 'LCP', value: 1, target: null }));
  assert.equal(await vitals.store(rows, day), 2);
  assert.equal(await vitals.store(rows, day), 0);
});

test('the API: anyone may report (beacons send text/plain); only staff read; non-staff see no admin API', async () => {
  const P = require('../src/authz/permissions');
  const orig = P.requirePerm;
  const app = express();
  // Stand-in sign-in for this in-process test: a header names who is asking.
  P.requirePerm = (perm) => (req, res, next) =>
    req.get('x-test-staff') === '1' ? next() : res.status(req.get('x-test-user') ? 403 : 401).json({ ok: false, perm });
  const { createVitalsRouter } = require('../src/routes/vitals');
  app.use(createVitalsRouter());
  P.requirePerm = orig;
  const port = await freePort();
  const server = app.listen(port);
  const base = `http://127.0.0.1:${port}`;
  try {
    const good = JSON.stringify({ route: '/courses', device: 'desktop', metrics: [{ name: 'LCP', value: 900 }] });
    const beacon = await fetch(`${base}/api/vitals`, { method: 'POST', body: good, headers: { 'Content-Type': 'text/plain;charset=UTF-8' } });
    assert.equal(beacon.status, 204);
    const bad = await fetch(`${base}/api/vitals`, { method: 'POST', body: '{"route":"/","device":"x"}', headers: { 'Content-Type': 'application/json' } });
    assert.equal(bad.status, 400);
    const big = await fetch(`${base}/api/vitals`, { method: 'POST', body: 'x'.repeat(10_000), headers: { 'Content-Type': 'application/json' } });
    assert.equal(big.status, 413);
    assert.equal((await fetch(`${base}/api/admin/vitals`)).status, 401);
    assert.equal((await fetch(`${base}/api/admin/vitals`, { headers: { 'x-test-user': '1' } })).status, 403);
    const s = await fetch(`${base}/api/admin/vitals?days=30`, { headers: { 'x-test-staff': '1' } });
    assert.equal(s.status, 200);
    const j = await s.json();
    assert.ok(j.routes.some((r) => r.route === '/courses'));
  } finally {
    server.close();
  }
});

test('admin sections: the vitals API belongs to the Overview section (analytics)', () => {
  const { sectionForPath } = require('../src/authz/sections');
  assert.equal(sectionForPath('/api/admin/vitals').id, 'overview');
});
