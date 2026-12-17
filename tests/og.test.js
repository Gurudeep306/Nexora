// Open Graph cards (docs/redesign/06 A5; src/og/*, src/routes/og.js): every kind from real content
// or fixtures, 1200×630 PNGs, unknown ids and private pages get the default, a GATE question's card
// never carries its answer, and the page tags are filled in (escaped) only for public pages.
const os = require('node:os');
const fs = require('node:fs');
const path = require('node:path');
const OG_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-og-'));
process.env.OG_DIR = OG_DIR;

const test = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const { cardFor, publicPage, DEFAULT } = require('../src/og/lookup');
const { renderCard } = require('../src/og/card');
const { createOgRouter, pageMeta, resolve } = require('../src/routes/og');
const { freePort } = require('./helpers/free-port');
const gate = require('../src/routes/gate');

test.after(() => fs.rmSync(OG_DIR, { recursive: true, force: true }));

// A tiny database stand-in: one problem and two members.
const DB = {
  problems: { 7: { id: 7, platform: 'codeforces', title: 'Watermelon', rating: 800 } },
  users: { asha: { username: 'asha', display_name: 'Asha <Rao> & "co"' }, 'deleted-member': { username: 'deleted-member', display_name: 'Deleted member' } },
};
const get = async (sql, args) => {
  if (/FROM problems/.test(sql)) return DB.problems[args[0]] || null;
  if (/FROM users/.test(sql)) return DB.users[String(args[0]).toLowerCase()] || null;
  return null;
};
const OPEN = { owner_username: 'boss', private_mode: { enabled: false }, site_parts: {}, feature_flags: {} };

const pngSize = (b) => ({ sig: b.subarray(1, 4).toString(), w: b.readUInt32BE(16), h: b.readUInt32BE(20) });

const bank = gate.loadGateBank();
const nat = bank.questions.find((q) => q.type === 'NAT' && q.answer != null && String(q.answer).length >= 2);
const paper = bank.papers[0];

const PAGES = [
  ['subject', '/courses/dsa', {}],
  ['lesson', '/courses/dl/place-value', {}],
  ['lesson', '/courses/dsa/arrays/3', {}],
  ['gate-question', '/gate/practice', { ids: nat.id }],
  ['gate-paper', `/gate/cbt/${paper.id}`, {}],
  ['problem', '/solve/7', {}],
  ['profile', '/u/asha', {}],
  ['live', '/live/QX7P', {}],
];

test('every kind is looked up from real content or the database', async () => {
  for (const [kind, p, q] of PAGES) {
    const c = await cardFor(p, q, { get });
    assert.equal(c.kind, kind, p);
    assert.ok(c.title && c.description, p);
  }
  const lesson = await cardFor('/courses/dl/place-value', {}, { get });
  assert.equal(lesson.title, 'Place value and changing bases');
  assert.match(lesson.crumb, /^Courses \/ DL \/ /);
  const prob = await cardFor('/solve/7', {}, { get });
  assert.equal(prob.crumb, 'Problems · Codeforces · 800');
  const live = await cardFor('/live/QX7P', {}, { get });
  assert.equal(live.title, 'Join a live room on NexoraGuru', 'never the room or who is in it');
});

test('unknown ids, the deleted-member account and odd addresses give the default', async () => {
  for (const [p, q] of [
    ['/courses/nope', {}],
    ['/courses/dl/nope', {}],
    ['/gate/practice', { ids: 'cse-1900-1' }],
    ['/gate/practice', { ids: `${nat.id},${nat.id}` }],
    ['/gate/cbt/nope', {}],
    ['/solve/999', {}],
    ['/solve/abc', {}],
    ['/u/nobody', {}],
    ['/u/deleted-member', {}],
    ['/courses/%E0%A4%A', {}],
    ['/somewhere/else', {}],
  ]) {
    assert.equal((await cardFor(p, q, { get })).kind, 'default', p);
  }
});

test("a GATE question's card never carries the answer or the question", async () => {
  for (const q of bank.questions.filter((x) => x.answer != null).slice(0, 400)) {
    const c = await cardFor('/gate/practice', { ids: q.id }, { get });
    const text = `${c.crumb} ${c.title} ${c.description}`;
    assert.equal(c.kind, 'gate-question');
    assert.doesNotMatch(text, /answer|key\b/i, q.id);
    if (String(q.answer).length >= 3) assert.ok(!c.title.includes(String(q.answer)), `${q.id} title holds the answer`);
    const stem = String(q.text || '').replace(/\s+/g, ' ').trim().slice(0, 40);
    if (stem.length >= 20) assert.ok(!text.includes(stem), `${q.id} shows the question`);
    for (const o of q.options || []) {
      const t = String(o.text ?? o).trim();
      if (t.length >= 6) assert.ok(!c.title.includes(t), `${q.id} shows an option`);
    }
  }
});

test('cards render as 1200×630 PNGs, one per kind', async () => {
  for (const [, p, q] of PAGES.slice(0, 3).concat([PAGES[3], PAGES[6]])) {
    const png = await renderCard(await cardFor(p, q, { get }));
    assert.deepEqual(pngSize(png), { sig: 'PNG', w: 1200, h: 630 });
  }
  const def = await renderCard(DEFAULT);
  assert.deepEqual(pngSize(def), { sig: 'PNG', w: 1200, h: 630 });
});

test('private mode and closed parts of the site map give the default', async () => {
  assert.equal(publicPage('/courses/dsa', OPEN), true);
  const privateSite = { ...OPEN, private_mode: { enabled: true, message: '' } };
  assert.equal(publicPage('/courses/dsa', privateSite), false);
  const gateHidden = { ...OPEN, site_parts: { gate: 'staff' } };
  assert.equal(publicPage('/gate/practice', gateHidden), false);
  assert.equal(publicPage('/courses/dsa', gateHidden), true);
  const r1 = await resolve('gate-question', nat.id, { get, getSettings: async () => gateHidden });
  assert.equal(r1.kind, 'default');
  const r2 = await resolve('subject', 'dsa', { get, getSettings: async () => privateSite });
  assert.equal(r2.kind, 'default');
  const r3 = await resolve('lesson', 'dsa', { get, getSettings: async () => OPEN });
  assert.equal(r3.kind, 'default', 'a kind and id must name exactly that card');
  const r4 = await resolve('subject', 'dsa', { get, getSettings: async () => OPEN });
  assert.equal(r4.kind, 'subject');
});

test('page tags: filled in and escaped for a public page, untouched otherwise', async () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'client', 'index.html'), 'utf8');
  const base = 'https://example.test';
  const out = await pageMeta(html, { pathname: '/u/asha', query: {}, base, get, getSettings: async () => OPEN });
  assert.ok(out);
  assert.match(out, /<meta property="og:image" content="https:\/\/example\.test\/api\/og\/profile\/asha\.png"/);
  assert.match(out, /<meta property="og:title" content="Asha &lt;Rao&gt; &amp; &quot;co&quot; — NexoraGuru"/);
  assert.match(out, /<meta name="twitter:image" content="https:\/\/example\.test\/api\/og\/profile\/asha\.png"/);
  assert.match(out, /<meta property="og:url" content="https:\/\/example\.test\/u\/asha"/);
  assert.equal((out.match(/<meta /g) || []).length, (html.match(/<meta /g) || []).length, 'no tags added or lost');
  const les = await pageMeta(html, { pathname: '/courses/dl/place-value', query: {}, base, get, getSettings: async () => OPEN });
  assert.match(les, /og:image" content="https:\/\/example\.test\/api\/og\/lesson\/dl~place-value\.png"/);
  const q = await pageMeta(html, { pathname: '/gate/practice', query: { ids: nat.id }, base, get, getSettings: async () => OPEN });
  assert.match(q, new RegExp(`og:url" content="https://example\\.test/gate/practice\\?ids=${nat.id}"`));
  assert.equal(await pageMeta(html, { pathname: '/nope', query: {}, base, get, getSettings: async () => OPEN }), null);
  assert.equal(await pageMeta(html, { pathname: '/u/asha', query: {}, base, get, getSettings: async () => ({ ...OPEN, private_mode: { enabled: true } }) }), null);
});

test('the image route draws, caches on disk and never takes text from the request', async () => {
  const app = express();
  app.use(createOgRouter({ get, getSettings: async () => OPEN }));
  const port = await freePort();
  const server = app.listen(port);
  const base = `http://127.0.0.1:${port}`;
  try {
    const r = await fetch(`${base}/api/og/problem/7.png`);
    assert.equal(r.status, 200);
    assert.equal(r.headers.get('content-type'), 'image/png');
    assert.equal(r.headers.get('cache-control'), 'public, max-age=86400');
    assert.deepEqual(pngSize(Buffer.from(await r.arrayBuffer())), { sig: 'PNG', w: 1200, h: 630 });
    assert.equal(fs.readdirSync(OG_DIR).filter((f) => f.endsWith('.png')).length, 1, 'kept on disk');
    await fetch(`${base}/api/og/problem/7.png?title=Hacked`);
    assert.equal(fs.readdirSync(OG_DIR).filter((f) => f.endsWith('.png')).length, 1, 'the query string changes nothing');
    const lesson = await fetch(`${base}/api/og/lesson/dl~place-value.png`);
    assert.equal(lesson.status, 200);
    assert.equal(fs.readdirSync(OG_DIR).filter((f) => f.endsWith('.png')).length, 2, 'the lesson drew its own card');
    const bogus = await fetch(`${base}/api/og/whatever/x.png`);
    assert.equal(bogus.status, 200, 'an unknown kind is the default card');
  } finally {
    server.close();
  }
});
