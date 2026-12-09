'use strict';
/*
  Nexora Engineering foundations (phase P02): the seeded generator, the
  deterministic maths, the event log, canonical JSON (RFC 8785), replay, the
  kinds registry, t() and the block parser.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const ROOT = path.join(__dirname, '..');
const ENG = path.join(ROOT, 'client', 'src', 'engineering');
const imp = (...p) => import(pathToFileURL(path.join(...p)).href);
const core = (f) => imp(ENG, 'engines', 'core', f);

/** Distance in units in the last place between two doubles of the same sign. */
function ulps(a, b) {
  const buf = new DataView(new ArrayBuffer(16));
  buf.setFloat64(0, a);
  buf.setFloat64(8, b);
  return Number(buf.getBigInt64(0) - buf.getBigInt64(8));
}

test('xoshiro128** matches the reference sequence from a known state', async () => {
  const { rngFromState } = await core('seed.ts');
  // From state {1, 2, 3, 4} the reference C code (prng.di.unimi.it) gives these first outputs.
  const r = rngFromState([1, 2, 3, 4]);
  assert.deepEqual([r.u32(), r.u32(), r.u32()], [11520, 0, 5927040]);
});

test('the same seed gives the same numbers; ranges are respected without bias', async () => {
  const { rng, clock, ids, token } = await core('seed.ts');
  const a = rng(42);
  const b = rng(42);
  const xs = Array.from({ length: 1000 }, () => a.u32());
  assert.deepEqual(xs, Array.from({ length: 1000 }, () => b.u32()));
  assert.notDeepEqual(xs.slice(0, 10), Array.from({ length: 10 }, () => rng(43).u32()));
  assert.ok(xs.every((x) => Number.isInteger(x) && x >= 0 && x < 2 ** 32));
  // Seed 0 is a valid, non-zero state.
  assert.ok(rng(0).state().some((w) => w !== 0));
  const r = rng(7);
  const counts = new Array(6).fill(0);
  for (let i = 0; i < 60000; i++) counts[r.int(1, 6) - 1]++;
  for (const c of counts) assert.ok(c > 9400 && c < 10600, `a fair die: ${counts}`);
  for (let i = 0; i < 1000; i++) {
    const f = r.float();
    assert.ok(f >= 0 && f < 1);
  }
  assert.throws(() => r.int(5, 4), RangeError);
  assert.throws(() => r.pick([]), RangeError);
  assert.equal(r.pick(['only']), 'only');
  const c = clock();
  assert.equal(c.advance(1500), 1500);
  assert.throws(() => c.advance(0.5), RangeError);
  assert.throws(() => c.to(10), RangeError);
  const next = ids('order');
  assert.deepEqual([next(), next()], ['order-1', 'order-2']);
  const plain = ids();
  assert.deepEqual([plain(), plain()], ['1', '2']);
  assert.match(token(rng(1), 16), /^[0-9a-f]{32}$/);
  assert.equal(token(rng(1), 16), token(rng(1), 16));
});

test('deterministic exp and ln agree with reference values to within 2 units in the last place', async () => {
  const m = await core('math.ts');
  const refs = [
    [m.exp(1), 2.718281828459045],
    [m.exp(-1), 0.36787944117144233],
    [m.exp(10), 22026.465794806718],
    [m.ln(2), 0.6931471805599453],
    [m.ln(10), 2.302585092994046],
    [m.ln(0.5), -0.6931471805599453],
  ];
  for (const [got, want] of refs) assert.ok(Math.abs(ulps(got, want)) <= 2, `${got} vs ${want}`);
  // Across the whole range, against the engine's own (also correctly rounded or nearly so) functions.
  for (let i = -7000; i <= 7000; i += 7) {
    const x = i / 10;
    if (x > 709 || x < -708) continue;
    assert.ok(Math.abs(ulps(m.exp(x), Math.exp(x))) <= 4, `exp(${x})`);
  }
  for (let e = -300; e <= 300; e += 3) {
    const x = 1.37 * 10 ** e;
    assert.ok(Math.abs(m.ln(x) - Math.log(x)) <= 4 * Number.EPSILON * Math.max(1, Math.abs(Math.log(x))), `ln(${x})`);
  }
  assert.equal(m.exp(0), 1);
  assert.equal(m.ln(1), 0);
  assert.equal(m.ln(0), -Infinity);
  assert.ok(Number.isNaN(m.ln(-1)));
  assert.equal(m.exp(1000), Infinity);
  assert.equal(m.exp(-1000), 0);
  assert.equal(m.exp(-745), Number.MIN_VALUE);
  assert.equal(m.powInt(3, 4), 81);
  assert.equal(m.powInt(2, -2), 0.25);
  assert.ok(Math.abs(ulps(m.pow(2, 0.5), Math.SQRT2)) <= 2);
  assert.equal(m.toFixedUnits(4.995, 100), 500);
  assert.equal(m.fixedMul(250, 400, 100), 1000); // 2.50 × 4.00 = 10.00
  assert.equal(m.fixedDiv(1000, 400, 100), 250);
  assert.throws(() => m.fixedDiv(1, 0, 100), RangeError);
});

test('canonical JSON follows RFC 8785 (its own examples)', async () => {
  const { canonical, base64 } = await core('canonical.ts');
  // RFC 8785 §3.2.2's example: number forms, string escapes, literals.
  const input = JSON.parse('{"numbers": [333333333.33333329, 1E30, 4.50, 2e-3, 0.000000000000000000000000001], "string": "\\u20ac$\\u000F\\u000aA\'\\u0042\\u0022\\u005c\\\\\\"\\/", "literals": [null, true, false]}');
  assert.equal(canonical(input), '{"literals":[null,true,false],"numbers":[333333333.3333333,1e+30,4.5,0.002,1e-27],"string":"€$\\u000f\\nA\'B\\"\\\\\\\\\\"/"}');
  // RFC 8785 §3.2.3's sorting example: by UTF-16 code units.
  const keys = JSON.parse('{"\\u20ac": "Euro Sign", "\\r": "Carriage Return", "\\ufb33": "Hebrew Letter Dalet With Dagesh", "1": "One", "\\ud83d\\ude00": "Emoji: Grinning Face", "\\u0080": "Control", "\\u00f6": "Latin Small Letter O With Diaeresis"}');
  // (read the order from the text: JSON.parse would move the integer-like key "1" first)
  const order = [...canonical(keys).matchAll(/"((?:[^"\\]|\\.)*)":"/g)].map((m) => JSON.parse(`"${m[1]}"`).codePointAt(0).toString(16));
  assert.deepEqual(order, ['d', '31', '80', 'f6', '20ac', '1f600', 'fb33']);
  assert.equal(canonical({ b: 1, a: [-0, undefined === undefined], c: undefined }), '{"a":[0,true],"b":1}');
  assert.throws(() => canonical({ x: NaN }), TypeError);
  assert.throws(() => canonical([undefined]), TypeError);
  assert.throws(() => canonical(new Date(0)), TypeError);
  assert.equal(canonical({ body: new Uint8Array([104, 105]) }), '{"body":{"$bytes":"aGk="}}');
  assert.equal(base64(new Uint8Array([0xff, 0xee, 0xdd, 0xcc])), '/+7dzA==');
  assert.equal(base64(new Uint8Array([1, 2, 3])), Buffer.from([1, 2, 3]).toString('base64'));
});

test('the event log numbers events, keeps time moving forward and refuses unregistered kinds', async () => {
  const { eventLog } = await core('log.ts');
  const reg = { 'x.ping': { engine: 'sim', data: { n: 'integer', note: 'string?' } } };
  const log = eventLog(reg);
  const a = log.emit('x.ping', { n: 1 });
  assert.deepEqual(a, { seq: 0, action: 0, t: 0, kind: 'x.ping', data: { n: 1 } });
  log.beginAction(1);
  const b = log.emit('x.ping', { n: 2, note: 'second' }, { t: 5, at: { file: 'server.js', line: 12 }, cause: { event: 0, rule: 'http-safe-methods' } });
  assert.equal(b.seq, 1);
  assert.equal(b.action, 1);
  assert.deepEqual(log.since(1), [b]);
  // An emitted kind must be registered (CONTRACTS.md C2).
  assert.throws(() => log.emit('x.pong', {}), /not registered/);
  assert.throws(() => log.emit('x.ping', { n: 'one' }), /should be integer/);
  assert.throws(() => log.emit('x.ping', { n: 3, extra: true }), /not in the registered shape/);
  assert.throws(() => log.emit('x.ping', { n: 3 }, { t: 4 }), /time went back/);
  assert.throws(() => log.emit('x.ping', { n: 3 }, { cause: { event: 9 } }), /not an earlier event/);
  assert.throws(() => log.beginAction(0), RangeError);
  assert.equal(log.events().length, 2);
});

test('the real kinds registry: every kind has an engine and a step-list message', async () => {
  const { KINDS, messageIdOf } = await imp(ENG, 'engines', 'kinds.ts');
  const en = require(path.join(ENG, 'i18n', 'en.json'));
  for (const [kind, spec] of Object.entries(KINDS)) {
    assert.match(kind, /^[a-z]+(\.[a-z0-9-]+)*$/);
    assert.ok(spec.engine);
    assert.ok(en[messageIdOf(kind)], `${kind} needs ${messageIdOf(kind)} in i18n/en.json`);
  }
});

test('a run replays to identical canonical events, and differences are found', async () => {
  const { fixtureEngine, FIXTURE_RECORDS } = await imp(ROOT, 'tests', 'fixtures', 'engineering', 'fixture-engine.ts');
  const { assertReplays, runRecord, sameRun, canonicalRun } = await core('replay.ts');
  for (const record of FIXTURE_RECORDS) {
    const events = await assertReplays(fixtureEngine, record);
    assert.ok(events.length > 10);
    const again = await fixtureEngine().replay(record);
    assert.equal(canonicalRun(record, again), canonicalRun(record, events));
  }
  const a = await runRecord(fixtureEngine(), FIXTURE_RECORDS[0]);
  const b = await runRecord(fixtureEngine(), { ...FIXTURE_RECORDS[0], seed: 2 });
  const diff = sameRun(a, b);
  assert.equal(diff.same, false);
  assert.equal(diff.firstDifference, 0); // the start event carries a seeded key
  assert.deepEqual(sameRun(a, a.slice(0, -1)), { same: false, firstDifference: a.length - 1 });
});

test('engine cores may not use approximate maths, time, randomness or the page', async () => {
  const { lintCore, lintImports } = await imp(ROOT, 'scripts', 'engineering', 'lint.mjs');
  const bad = [
    'const a = Math.exp(1)',
    'const a = Math.random()',
    'const a = Date.now()',
    'const a = new Date()',
    'const a = 2 ** 0.5',
    'let a = 2; a **= 3',
    'const a = Math["log"](2)',
    "import x from 'lodash'",
    'const a = window.innerWidth',
    'setTimeout(() => {}, 1)',
    'const a = (1234.5).toLocaleString()',
    'const a = performance.now()',
  ];
  for (const src of bad) assert.ok(lintCore('core.ts', src).length >= 1, `should be refused: ${src}`);
  const ok = "import { exp } from './math.ts'\nconst a = Math.floor(Math.sqrt(2) * Math.max(1, 2)) + Math.imul(3, 4)\nconst Date2 = 1\ntype T = { now: number }\nconst o = { window: 1 }.window\n";
  assert.deepEqual(lintCore('core.ts', ok), []);
  assert.equal(lintImports('views/x.ts', "import { motion } from 'motion/react'").length, 1);
  assert.deepEqual(lintImports('views/x.ts', "import { ACTORS } from './grammar.ts'\nimport type { Tone } from '@/motion/model'"), []);
});

test('t(): values, plurals, English fallback and missing ids', async () => {
  const { createT } = await imp(ENG, 'i18n', 't.ts');
  const en = { 'eng.ui.step-of': 'Step {step, number} of {total, number}', 'eng.ui.predictions': '{done, plural, one {# prediction} other {# predictions}}', 'eng.ui.only-en': 'Only in English' };
  const hi = { 'eng.ui.step-of': 'चरण {step, number} / {total, number}' };
  const missing = [];
  const t = createT({ lang: 'hi', catalogs: { en, hi }, onMissing: (id) => missing.push(id) });
  assert.equal(t('eng.ui.step-of', { step: 2, total: 6 }), 'चरण 2 / 6');
  assert.equal(t.has('eng.ui.step-of'), true);
  assert.equal(t('eng.ui.only-en'), 'Only in English');
  assert.equal(t.has('eng.ui.only-en'), false);
  assert.equal(t('eng.ui.nope'), 'eng.ui.nope');
  t('eng.ui.nope');
  assert.deepEqual(missing, ['eng.ui.nope']);
  const te = createT({ lang: 'en', catalogs: { en } });
  assert.equal(te('eng.ui.predictions', { done: 1 }), '1 prediction');
  assert.equal(te('eng.ui.predictions', { done: 3 }), '3 predictions');
  assert.equal(te('eng.ui.step-of', { step: 1200, total: 1500 }), 'Step 1,200 of 1,500');
  assert.throws(() => createT({ lang: 'en', catalogs: {} }), /English catalog is required/);
});

test('the real interface words parse, and pseudo.json keeps every argument', async () => {
  const { createT } = await imp(ENG, 'i18n', 't.ts');
  const en = require(path.join(ENG, 'i18n', 'en.json'));
  const pseudo = require(path.join(ENG, 'i18n', 'pseudo.json'));
  assert.deepEqual(Object.keys(pseudo).sort(), Object.keys(en).sort());
  const values = { step: 2, total: 6, done: 1, minutes: 25, reason: 'CORS', what: 'the server', size: '3.5 MB' };
  const t = createT({ lang: 'pseudo', catalogs: { en, pseudo } });
  const te = createT({ lang: 'en', catalogs: { en } });
  for (const id of Object.keys(en)) {
    // every placeholder the message names gets a value (3 when not one of the samples above)
    const vals = { ...values };
    for (const m of en[id].matchAll(/\{\s*([A-Za-z_]\w*)/g)) if (!(m[1] in vals)) vals[m[1]] = 3;
    const p = t(id, vals);
    const e = te(id, vals);
    // only words are lengthened; a message made of placeholders alone ("{name}: {message}") has none
    const words = /[A-Za-z]/.test(en[id].replace(/\{[^{}]*(\{[^{}]*\}[^{}]*)*\}/g, ''));
    if (words) assert.ok(p.length >= Math.ceil(e.length * 1.3), `${id}: pseudo is about 40% longer`);
    for (const [k, v] of Object.entries(vals)) if (en[id].includes(`{${k}}`)) assert.ok(p.includes(String(v)), `${id} keeps the value of {${k}}`);
  }
});

test('the block parser reads markers and reports what is wrong', async () => {
  const { parseBlocks, parseBlocksDetailed, parseMarker } = await imp(ENG, 'lesson', 'blocks.ts');
  const src = '@@ question\nWhy?\n\n@@ predict-1.a.why\nBecause.\n@@ line server.js:4\nLine four.\n@@ file pages.js\nPages.\n@@ label scene.sendBoth.pay\nPay\n@@ drill d1.model\nModel.\n@@ source rfc9110-9.2.1\nRFC 9110.\n';
  assert.deepEqual(parseBlocks(src).blocks, {
    question: 'Why?',
    'predict-1.a.why': 'Because.',
    'line server.js:4': 'Line four.',
    'file pages.js': 'Pages.',
    'label scene.sendBoth.pay': 'Pay',
    'drill d1.model': 'Model.',
    'source rfc9110-9.2.1': 'RFC 9110.',
  });
  assert.deepEqual(parseMarker('line server.js:4', 1), { key: 'line server.js:4', kind: 'line', name: 'server.js:4', file: 'server.js', line: 4, at: 1 });
  const bad = parseBlocksDetailed('Stray text\n@@ question\nA\n@@ question\nB\n@@ Not A Marker!\nC\n@@ empty\n\n');
  const msgs = bad.problems.map((p) => `${p.at}: ${p.message}`);
  assert.deepEqual(msgs, ['1: text before the first block marker', '4: block "question" appears twice', '6: "@@ Not A Marker!" is not a valid block marker', '8: block "empty" is empty']);
  assert.throws(() => parseBlocks('@@ x\n'), /line 1: block "x" is empty/);
  // Windows line ends read the same.
  assert.deepEqual(parseBlocks('@@ a\r\nText\r\n').blocks, { a: 'Text' });
});
