'use strict';
/*
  The Engineering hub's own logic (phase P30; client/src/pages/engineering/hub):
  the live panel's hops from the browser's timings, the hub's one primary
  action, and every interface message the hub, module pages, interview
  practice and labs use, formatted with the values the pages pass (a missing
  value throws in the page, so it must throw here first).
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const ROOT = path.join(__dirname, '..');
const load = (f) => import(pathToFileURL(path.join(ROOT, 'client/src', f)).href);
const en = JSON.parse(fs.readFileSync(path.join(ROOT, 'client/src/engineering/i18n/en.json'), 'utf8'));

const TIMING = { url: 'https://nexoraguru.in/engineering', from: 'browser', protocol: 'h2', reused: false, dns: 18, connect: 21, tls: 22.4, wait: 60, download: 3.6, total: 125, bytes: 9000 };

test('the panel hops: DNS, a secure connection (TCP then TLS), HTTP, then the first paint', async () => {
  const { visitOf, httpName, tlsName } = await load('pages/engineering/hub/visit.ts');
  const v = visitOf(TIMING, { firstPaint: 180, responseEnd: 125, tlsVersion: 'tls1.3', what: 'page' });
  assert.deepEqual(v.hops.map((h) => h.id), ['you', 'dns', 'connect', 'http', 'drawn']);
  const [, dns, conn, http, drawn] = v.hops;
  assert.equal(dns.ms, 18);
  assert.deepEqual([conn.ms, conn.tcp, conn.tls, conn.version], [43.4, 21, 22.4, 'TLS 1.3']);
  assert.deepEqual([http.ms, http.version], [63.6, 'HTTP/2']);
  assert.equal(drawn.ms, 55);
  assert.equal(v.total, 180);
  // the app's direct request to the lab draws nothing: no paint hop
  const lab = visitOf({ ...TIMING, from: 'app' }, { tlsVersion: null, what: 'lab' });
  assert.deepEqual(lab.hops.map((h) => h.id), ['you', 'dns', 'connect', 'http']);
  assert.equal(lab.hops[2].version, undefined, 'an unknown TLS version is not guessed');
  assert.equal(lab.from, 'app');
  for (const [p, want] of [['h2', 'HTTP/2'], ['h3', 'HTTP/3'], ['http/1.1', 'HTTP/1.1'], ['', ''], ['spdy', '']]) assert.equal(httpName(p), want);
  for (const [v2, want] of [['tls1.3', 'TLS 1.3'], ['TLSv1.2', 'TLS 1.2'], ['', ''], ['ssl3', '']]) assert.equal(tlsName(v2), want);
});

test('the primary action: Follow your request once 00-01 is open; Continue for someone returning', async () => {
  const { primaryOf } = await load('pages/engineering/hub/primary.ts');
  const t = (id) => id;
  const row = (id, state, href) => ({ id, state, href });
  const stations = (rows) => [{ lessons: rows }];
  const l0001 = row('00-01', 'new', '/engineering/00-01-enter');
  const l0201 = row('02-01', 'new', '/engineering/02-01-refresh-warning');
  assert.deepEqual(primaryOf(t, { kind: 'start', lesson: l0201 }, stations([l0001, l0201])), { label: 'eng.ui.hub.follow', href: l0001.href });
  assert.deepEqual(primaryOf(t, { kind: 'start', lesson: l0201 }, stations([row('00-01', 'coming', null), l0201])), { label: 'eng.ui.hub.start', href: l0201.href });
  const going = row('02-01', 'going', l0201.href);
  assert.deepEqual(primaryOf(t, { kind: 'continue', lesson: going }, stations([l0001, going])), { label: 'eng.ui.hub.continue', href: going.href });
  assert.equal(primaryOf(t, { kind: 'caught-up', coming: 3 }, stations([])), null);
});

test('every message the pages use exists and formats with the values they pass', async () => {
  const { createT } = await load('engineering/i18n/t.ts');
  const { whatIf, SCENARIOS } = await load('engineering/engines/wire/core/whatif.ts');
  const missing = [];
  const t = createT({ lang: 'en', catalogs: { en }, onMissing: (id) => missing.push(id) });
  // every literal id in the hub's files
  const dir = path.join(ROOT, 'client/src/pages/engineering/hub');
  const ids = new Set();
  for (const f of fs.readdirSync(dir)) for (const m of fs.readFileSync(path.join(dir, f), 'utf8').matchAll(/'(eng\.(?:ui|rule)\.[a-z0-9.-]+)'/g)) ids.add(m[1]);
  for (const id of ids) assert.ok(en[id], `${id} is in en.json`);
  // the ids built from parts
  for (const h of ['you', 'dns', 'connect', 'http', 'drawn']) for (const k of ['name', 'line']) assert.ok(en[`eng.ui.hub.hop.${h}.${k}`], `hop ${h} ${k}`);
  for (const s of ['done', 'going', 'new', 'coming']) assert.ok(en[`eng.ui.module.state.${s}`]);
  for (const k of ['check', 'case']) assert.ok(en[`eng.ui.module.${k}`] && en[`eng.ui.module.${k}.sub`]);
  for (const k of ['map', 'studio', 'chaos']) assert.ok(en[`eng.ui.labs.${k}`] && en[`eng.ui.labs.${k}.sub`]);
  // with their values, as the pages pass them
  const a = { ...TIMING };
  for (const s of SCENARIOS) {
    const w = whatIf(s, { a, lookupMs: 210 });
    t(`eng.ui.hub.whatif.${s}`, w.assumptions);
    t(`eng.ui.hub.whatif.${s}.how`, w.assumptions);
    for (const r of w.rules) t(`eng.rule.${r}`);
    t('eng.ui.hub.whatif.pair', { a: 1, b: 2 });
  }
  const share = { ms: 10, total: 100 };
  t('eng.ui.hub.hop.dns.why', share);
  t('eng.ui.hub.hop.connect.why', { ...share, tcp: 4, tls: 6 });
  t('eng.ui.hub.hop.http.why', { ...share, wait: 8, download: 2 });
  t('eng.ui.hub.hop.drawn.why', share);
  t('eng.ui.hub.station.going', { done: 1, planned: 10 });
  t('eng.ui.hub.station.new', { published: 1 });
  t('eng.ui.hub.next.caught-up', { coming: 3 });
  t('eng.ui.hub.hello.lead', { bytes: 1608 });
  t('eng.ui.module.kicker', { n: 2 });
  t('eng.ui.module.lessons', { planned: 10 });
  t('eng.ui.interview.todo', { count: 3 });
  t('eng.ui.interview.again', { count: 1 });
  assert.deepEqual(missing, []);
});
