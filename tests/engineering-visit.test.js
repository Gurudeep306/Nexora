'use strict';
/*
  A visit, hop by hop, and the lab's lookup, on the stage (lane A's ask 4,
  lesson 00-01; RISKS.md R52): client/src/engineering/engines/wire/core/visit.ts
  turns a measured request into net.hop events and works out the Model replay
  by the protocols' rules; the resolver's dns.* events become story steps; and
  the Wire view draws both, checked like every view (nothing overlaps at rest
  or mid-move, landmarks stay put, labels never sit on each other) at 880 and
  330 px in English and the pseudo-language.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const H = require('./helpers/motion-check.js');
const { fakeWorld } = require('./helpers/fake-dns');
const { resolve } = require('../src/engineering/lab-net');

const ROOT = path.join(__dirname, '..');
const src = (rel) => import(pathToFileURL(path.join(ROOT, 'client', 'src', rel)).href);
const catalogs = {
  en: JSON.parse(fs.readFileSync(path.join(ROOT, 'client/src/engineering/i18n/en.json'), 'utf8')),
  pseudo: JSON.parse(fs.readFileSync(path.join(ROOT, 'client/src/engineering/i18n/pseudo.json'), 'utf8')),
};

async function load() {
  const [L, C, R, T, V, W, K] = await Promise.all([
    src('motion/layout.ts'),
    src('motion/choreo.ts'),
    src('motion/route.ts'),
    src('engineering/i18n/t.ts'),
    src('engineering/engines/wire/core/visit.ts'),
    src('engineering/views/wire/wire.ts'),
    src('engineering/engines/kinds.ts'),
  ]);
  return { mods: { L, C, R }, t: (lang) => T.createT({ lang, catalogs }), V, W, K };
}

const MEASURED = { url: 'https://nexoraguru.in/engineering', from: 'browser', protocol: 'h2', reused: false, dns: 18, connect: 21, tls: 22.4, wait: 60, download: 3.6, total: 125, bytes: 9000 };

/** A lookup from a fake world of name servers (the resolver's real events). */
async function lookupEvents() {
  const world = {
    servers: {
      '5.0.0.1': { zones: { '.': [{ type: 'NS', name: 'in', data: 'ns1.registry.in' }, { type: 'A', name: 'ns1.registry.in', data: '5.0.1.1' }] } },
      '5.0.1.1': { zones: { in: [{ type: 'NS', name: 'nexoraguru.in', data: 'ns1.nexoraguru.in' }, { type: 'A', name: 'ns1.nexoraguru.in', data: '5.0.2.1' }] } },
      '5.0.2.1': { truncateUdp: true, zones: { 'nexoraguru.in': [{ type: 'SOA', name: 'nexoraguru.in', data: { mname: 'ns1.nexoraguru.in', rname: 'a.nexoraguru.in', serial: 1 } }, { type: 'A', name: 'nexoraguru.in', data: '20.0.0.10' }] } },
    },
  };
  const events = [];
  await resolve('nexoraguru.in', 'A', { transport: fakeWorld(world).transport, roots: [{ name: 'a.root.test', ip: '5.0.0.1' }], rand: () => 0.999999, emit: (e) => events.push(e) });
  return events;
}

test('a measured visit becomes one registered net.hop event per hop, in order, with a running clock', async () => {
  const { V, K } = await load();
  const ev = V.visitEvents(MEASURED, 'nexoraguru.in', 55);
  assert.deepEqual(ev.map((e) => e.data.hop), ['dns', 'connect', 'tls', 'wait', 'download', 'paint']);
  assert.deepEqual(ev.map((e) => e.data.ms), [18, 21, 22.4, 60, 3.6, 55]);
  assert.deepEqual(ev.map((e) => e.seq), [0, 1, 2, 3, 4, 5]);
  assert.equal(ev.at(-1).t, Math.round((18 + 21 + 22.4 + 60 + 3.6 + 55) * 1000));
  for (const e of ev) assert.deepEqual(K.checkEventData(K.KINDS, e.kind, e.data), []);
  // a reused connection and a known address keep their hops, marked kept, with 0 ms
  const again = V.visitEvents({ ...MEASURED, reused: true, dns: 0, connect: 0, tls: 0 }, 'nexoraguru.in');
  assert.deepEqual(again.map((e) => [e.data.hop, e.data.kept]), [['dns', true], ['connect', true], ['tls', true], ['wait', false], ['download', false]]);
  assert.deepEqual(V.oneStepEach(again).map((s) => [s.from, s.to]), [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4]]);
});

test('the Model replay follows the protocols: one round trip each for TCP, TLS 1.3 and the request, TLS 1.2 two', async () => {
  const { V } = await load();
  const fresh = V.modelTiming({ rttMs: 100, serverMs: 30, bytes: 10000, dnsMs: 20 });
  assert.deepEqual([fresh.dns, fresh.connect, fresh.tls, fresh.wait, fresh.download, fresh.total], [20, 100, 100, 130, 0, 350]);
  assert.equal(fresh.from, 'model');
  assert.equal(V.modelTiming({ rttMs: 100, serverMs: 30, bytes: 10000, dnsMs: 20, tls: '1.2' }).tls, 200);
  const again = V.modelTiming({ rttMs: 100, serverMs: 30, bytes: 10000, reused: true, cachedDns: true });
  assert.deepEqual([again.dns, again.connect, again.tls, again.total], [0, 0, 0, 130]);
  // a 100 KB answer needs two more round trips as TCP's window grows
  assert.equal(V.modelTiming({ rttMs: 100, serverMs: 0, bytes: 100000, cachedDns: true }).download, 200);
  // the same numbers always give the same visit
  assert.deepEqual(V.modelTiming(), V.modelTiming());
});

test('a lookup becomes one step per question and its answer; a cut-short UDP answer and its TCP retry are one step', async () => {
  const { V } = await load();
  const events = await lookupEvents();
  const steps = V.dnsSteps(events);
  const kindsOf = (s) => events.filter((e) => e.seq >= s.from && e.seq <= s.to).map((e) => e.kind + (e.data.outcome ? `:${e.data.outcome}` : '') + (e.data.proto ? `:${e.data.proto}` : ''));
  assert.deepEqual(steps.map(kindsOf), [
    ['dns.query:udp', 'dns.answer:referral:udp'],
    ['dns.query:udp', 'dns.answer:referral:udp'],
    ['dns.query:udp', 'dns.answer:truncated:udp', 'dns.query:tcp', 'dns.answer:answer:tcp'],
    ['dns.done:answer'],
  ]);
});

test('the Wire draws a visit (browser, resolver, site) and a lookup (our lab and each name server)', async () => {
  const { V, W, t } = await load();
  const visit = W.wireMessages(V.visitEvents(MEASURED, 'nexoraguru.in', 55), t('en'));
  assert.deepEqual(visit.actors.map((a) => visit.names[a]), ['Browser', 'DNS resolver', 'nexoraguru.in']);
  assert.deepEqual(visit.msgs.map((m) => [visit.names[m.from], visit.names[m.to], m.text]), [
    ['Browser', 'DNS resolver', 'Where is it? · 18 ms'],
    ['Browser', 'nexoraguru.in', 'TCP handshake · 21 ms'],
    ['Browser', 'nexoraguru.in', 'TLS handshake · 22.4 ms'],
    ['Browser', 'nexoraguru.in', 'Request, then the first byte · 60 ms'],
    ['nexoraguru.in', 'Browser', 'The rest of the answer · 3.6 ms'],
  ]);
  // kept hops send nothing, so nothing is drawn for them; their lines say why
  const again = V.visitEvents({ ...MEASURED, reused: true, dns: 0, connect: 0, tls: 0 }, 'nexoraguru.in');
  assert.equal(W.wireMessages(again, t('en')).msgs.length, 2);
  assert.match(W.stepList(again, V.oneStepEach(again), 0, t('en'))[0].text, /already known/);
  const events = await lookupEvents();
  const look = W.wireMessages(events, t('en'));
  assert.deepEqual(look.actors.map((a) => look.names[a]), ['Our lab', 'a.root.test', 'ns1.registry.in', 'ns1.nexoraguru.in']);
  assert.equal(look.msgs[1].text.split(' · ')[0], 'Ask the in servers');
});

function check(mods, frames, name) {
  const problems = [];
  for (const w of [880, 330]) {
    const lays = H.layOut(mods, frames, w, { wrap: true, foresight: true });
    problems.push(...H.rest(mods, frames, w, name, { lays }), ...H.midframes(mods, frames, w, name, { lays }), ...H.stability(mods, frames, w, name, { lays }), ...H.labels(mods, frames, w, name, { lays }));
  }
  return problems;
}

for (const lang of ['en', 'pseudo'])
  test(`the Wire's visit and lookup pictures (${lang}): clean at rest, mid-move and over the run, at 880 and 330 px`, async () => {
    const { mods, t, V, W } = await load();
    const tr = t(lang);
    const visit = V.visitEvents(MEASURED, 'nexoraguru.in', 55);
    const model = V.visitEvents(V.modelTiming({ reused: true, cachedDns: true }), 'nexoraguru.in');
    const events = await lookupEvents();
    const problems = [
      ...check(mods, W.wireFrames(visit, V.oneStepEach(visit), tr), `visit ${lang}`),
      ...check(mods, W.wireFrames(model, V.oneStepEach(model), tr), `model ${lang}`),
      ...check(mods, W.wireFrames(events, V.dnsSteps(events), tr), `lookup ${lang}`),
    ];
    assert.deepEqual(problems.slice(0, 12), [], `${problems.length} problems`);
    // every step has a picture with something in it
    for (const f of W.wireFrames(visit, V.oneStepEach(visit), tr)) assert.ok(Object.keys(f.blocks).length > 0);
  });

test('the Model lookup: root, the top-level domain, the domain; registered shapes, never a made-up address', async () => {
  const { V, W, K, t, mods } = await load();
  const ev = V.modelLookup('nexoraguru.in', 'A');
  for (const e of ev) assert.deepEqual(K.checkEventData(K.KINDS, e.kind, e.data), [], e.kind);
  const steps = V.dnsSteps(ev);
  assert.equal(steps.length, 4);
  assert.deepEqual(ev.filter((e) => e.kind === 'dns.answer').map((e) => [e.data.serverName, e.data.outcome, e.data.next ?? null]), [
    ['a.root-servers.net', 'referral', 'in'],
    ['the in servers', 'referral', 'nexoraguru.in'],
    ['the nexoraguru.in servers', 'answer', null],
  ]);
  assert.deepEqual(ev.at(-1).data.records, [], 'no address is claimed');
  assert.deepEqual(V.modelLookup('nexoraguru.in'), V.modelLookup('nexoraguru.in'), 'the same every time');
  assert.deepEqual(check(mods, W.wireFrames(ev, steps, t('en')), 'model lookup'), []);
});

test('key-events: a Model visit scene is stored like a story; live scenes store nothing (they cannot be replayed)', async () => {
  const os = require('node:os');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'eng-visit-'));
  try {
    fs.writeFileSync(path.join(dir, 'lesson.json'), JSON.stringify({ id: '00-01', slug: 'x', module: '00-whole-path', version: 1, code: [], steps: [], check: [], drill: [], sources: [], engines: {} }));
    fs.writeFileSync(path.join(dir, 'scenes.ts'), "export const own = { views: ['wire'], parts: [], visit: 'own' }\nexport const far = { views: ['wire'], parts: [], visit: 'model', model: { rttMs: 300 } }\nexport const look = { views: ['wire'], parts: [], dns: { name: 'nexoraguru.in' } }\n");
    const { playLesson } = await import(pathToFileURL(path.join(ROOT, 'scripts/engineering/e2e/key-events.mjs')).href);
    const out = await playLesson(dir);
    assert.deepEqual(out.scenes.own, []);
    assert.deepEqual(out.scenes.look, []);
    assert.deepEqual(out.scenes.far.map((e) => e.kind), ['net.hop', 'net.hop', 'net.hop', 'net.hop', 'net.hop']);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
