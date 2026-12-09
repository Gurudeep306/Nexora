'use strict';
/*
  Nexora Engineering's views (P06, docs/engineering/phases/P06-views.md) drawn
  by Nexora Motion, checked like every animation on the site
  (docs/engineering/VISUALS.md §6): at rest nothing overlaps and no arrow runs
  through a box; between pictures (t = 0.25, 0.5, 0.75) nothing passes
  through anything or leaves the stage; over a run landmarks stay put and a
  box moves only when its own structure changed; labels never sit on each
  other. Each at 880 and 330 px, in English and in the pseudo-language (40%
  longer), on the recorded runs of the real engines
  (tests/fixtures/engineering/events), on recorder runs with lost and blocked
  messages and three requests at once, and on every diagram kind and every
  part. Plus unit tests for the views' run helpers.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const H = require('./helpers/motion-check.js');

const ROOT = path.join(__dirname, '..');
const src = (rel) => import(pathToFileURL(path.join(ROOT, 'client', 'src', rel)).href);
const run = (name) => JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', 'engineering', 'events', `${name}.json`), 'utf8'));
const catalogs = {
  en: JSON.parse(fs.readFileSync(path.join(ROOT, 'client/src/engineering/i18n/en.json'), 'utf8')),
  pseudo: JSON.parse(fs.readFileSync(path.join(ROOT, 'client/src/engineering/i18n/pseudo.json'), 'utf8')),
};
const WIDTHS = [880, 330];
const LANGS = ['en', 'pseudo'];

let cache;
async function load() {
  if (cache) return cache;
  const [L, C, R, Rec, T, W, S, D, M, Run, B, Lines] = await Promise.all([
    src('motion/layout.ts'),
    src('motion/choreo.ts'),
    src('motion/route.ts'),
    src('motion/record.ts'),
    src('engineering/i18n/t.ts'),
    src('engineering/views/wire/wire.ts'),
    src('engineering/views/server/server.ts'),
    src('engineering/views/diagrams/diagrams.ts'),
    src('engineering/views/merge.ts'),
    src('engineering/views/run.ts'),
    src('engineering/views/browser/state.ts'),
    src('engineering/views/code/lines.ts'),
  ]);
  const t = (lang) => T.createT({ lang, catalogs });
  cache = { mods: { L, C, R }, Rec, t, W, S, D, M, Run, B, Lines };
  return cache;
}

/** Every check over one run of frames, in wrap mode with the foresighted layout (as MotionStage draws it). */
function check(mods, frames, name) {
  const problems = [];
  for (const w of WIDTHS) {
    const lays = H.layOut(mods, frames, w, { wrap: true, foresight: true });
    problems.push(...H.rest(mods, frames, w, name, { lays }), ...H.midframes(mods, frames, w, name, { lays }), ...H.stability(mods, frames, w, name, { lays }), ...H.labels(mods, frames, w, name, { lays }));
  }
  return problems;
}

for (const name of ['pilot', 'busy'])
  for (const lang of LANGS)
    test(`the Wire and Server views of the ${name} run (${lang}): clean at rest, mid-move and over the run, at 880 and 330 px`, async () => {
      const { mods, t, W, S } = await load();
      const r = run(name);
      const tr = t(lang);
      const problems = [...check(mods, W.wireFrames(r.events, r.steps, tr), `wire ${name} ${lang}`), ...check(mods, S.serverFrames(r.events, r.steps, tr), `server ${name} ${lang}`)];
      assert.deepEqual(problems.slice(0, 12), [], `${problems.length} problems`);
    });

test('every view has a picture for every step of the recorded runs, and no step is empty', async () => {
  const { t, W, S } = await load();
  for (const name of ['pilot', 'busy']) {
    const r = run(name);
    const tr = t('en');
    for (const frames of [W.wireFrames(r.events, r.steps, tr), S.serverFrames(r.events, r.steps, tr)]) {
      assert.equal(frames.length, r.steps.length, `${name}: one picture per step`);
      for (const f of frames) assert.ok(Object.keys(f.blocks).length > 0, `${name}: a step with an empty stage`);
    }
  }
});

test('recorder runs: lost and blocked messages on the wire, three requests at once in the server', async () => {
  const { mods, Rec } = await load();
  for (const long of [false, true]) {
    const say = (s) => (long ? `${s} with a much longer label in the learner's language` : s);
    const m = Rec.motion({ id: 'eng-recorder', eyebrow: '', title: '' });
    const w = m.wire('wire', ['Browser', 'shop.example', 'api.example']);
    w.send('Browser', 'shop.example', { id: 'a', text: say('GET /cart') });
    m.step('one');
    w.send('Browser', 'api.example', { id: 'b', text: say('GET /price'), lost: true });
    m.step('lost');
    w.send('api.example', 'Browser', { id: 'c', text: say('Blocked: CORS'), blocked: true });
    m.step('blocked');
    const p = m.pipeline('srv', [say('Request in'), 'session', say('Handler')], { ends: ['Waiting', 'Answered'] });
    const ids = ['r1', 'r2', 'r3'].map((id) => p.arrive(say(`GET /${id}`), { id }));
    m.step('three arrive');
    ids.forEach((id, i) => p.at(id, i));
    m.step('three at once');
    p.answer(ids[2]);
    p.at(ids[0], 1);
    p.at(ids[1], 2);
    m.step('moving on');
    p.answer(ids[0]);
    p.drop(ids[1]);
    m.step('answered and dropped');
    const frames = m.done().frames;
    const problems = check(mods, frames, `recorder ${long ? 'long' : 'short'}`);
    assert.deepEqual(problems.slice(0, 12), [], `${problems.length} problems`);
  }
});

for (const lang of LANGS)
  test(`every diagram kind (${lang}): clean at rest, mid-move, over the run and in its labels, wide at 880 and turned at 330 px`, async () => {
    const { mods, t, D } = await load();
    const tr = t(lang);
    assert.deepEqual([...D.DIAGRAM_KINDS].sort(), ['lanes', 'sequence', 'stack', 'state', 'system', 'timeline']);
    const problems = [];
    for (const [kind, make] of Object.entries(D.SAMPLES)) {
      for (const [narrow, w] of [[false, 880], [true, 330]]) {
        const d = make(tr, narrow);
        assert.equal(d.titles.length, d.frames.length, `${kind}: one title per step`);
        for (const x of d.titles) assert.ok(x && !x.startsWith('eng.'), `${kind}: a step without words`);
        const lays = H.layOut(mods, d.frames, w, { wrap: true, foresight: true });
        const name = `${kind} ${lang}`;
        problems.push(...H.rest(mods, d.frames, w, name, { lays }), ...H.midframes(mods, d.frames, w, name, { lays }), ...H.stability(mods, d.frames, w, name, { lays }), ...H.labels(mods, d.frames, w, name, { lays }));
      }
    }
    assert.deepEqual(problems.slice(0, 12), [], `${problems.length} problems`);
  });

test('the system map draws every part in every state, never as a plain box', async () => {
  const { t, D } = await load();
  const d = D.sampleSystem(t('en'));
  const parts = Object.values(d.frames[0].blocks).filter((b) => b.shape === 'part');
  const kinds = new Set(parts.map((b) => b.part));
  for (const k of ['server', 'balancer', 'cache', 'database', 'queue', 'link', 'dns', 'cdn', 'storage', 'browser', 'phone']) assert.ok(kinds.has(k), `the system map has no ${k}`);
  const loads = new Set(d.frames.flatMap((f) => Object.values(f.blocks).map((b) => b.load)));
  for (const l of ['idle', 'busy', 'overloaded', 'failed']) assert.ok(loads.has(l), `no part is ever ${l}`);
  assert.ok(Object.values(d.frames[0].blocks).every((b) => b.shape === 'part'), 'every machine is drawn as a part');
});

test('parts.tsx: eleven parts, four states, drawn only in the stage tokens, every state marked by shape too', () => {
  const text = fs.readFileSync(path.join(ROOT, 'client/src/motion/parts.tsx'), 'utf8');
  const kinds = text.match(/PART_KINDS = \[([^\]]+)\]/)[1].split(',').map((s) => s.trim().replace(/'/g, ''));
  assert.equal(kinds.length, 11);
  for (const k of kinds) assert.match(text, new RegExp(`const ${k}: Draw`), `${k} has its own drawing`);
  assert.deepEqual(text.match(/PART_LOADS = \[([^\]]+)\]/)[1].split(',').map((s) => s.trim().replace(/'/g, '')), ['idle', 'busy', 'overloaded', 'failed']);
  assert.doesNotMatch(text, /#[0-9a-f]{3,6}\b|rgb\(/i, 'no raw colours in the drawings');
  const css = fs.readFileSync(path.join(ROOT, 'client/src/motion/motion.css'), 'utf8');
  for (const l of ['busy', 'overloaded', 'failed']) assert.match(text, new RegExp(`load === '${l}'|data-load="${l}"`), `${l} has its own mark`);
  assert.match(css, /\.nm-part\[data-load='failed'\]/);
});

test('views-fixtures.mjs --check: the recorded runs match what the engines record today', () => {
  execFileSync(process.execPath, [path.join(ROOT, 'scripts/engineering/views-fixtures.mjs'), '--check'], { stdio: 'pipe' });
});

/* ------------------------------------------------------------- unit tests */

test('merger: renumbers each engine into one order, moves causes, keeps the engine and the action', async () => {
  const { M } = await load();
  const r = M.merger();
  r.take('browser', [{ seq: 0, kind: 'http.send', data: {} }], 1);
  r.take('sandbox', [{ seq: 0, kind: 'http.request', data: {} }, { seq: 1, kind: 'http.response', data: {}, cause: { event: 0, rule: 'x' } }], 1);
  // The browser hands its whole log again: only the new event is taken.
  r.take('browser', [{ seq: 0, kind: 'http.send', data: {} }, { seq: 1, kind: 'http.receive', data: {}, cause: { event: 0 } }], 2);
  r.take('sandbox', [{ seq: 2, kind: 'x', data: {}, cause: { event: 99 } }], 2);
  const ev = r.events();
  assert.deepEqual(ev.map((e) => [e.seq, e.engine, e.kind, e.action]), [
    [0, 'browser', 'http.send', 1],
    [1, 'sandbox', 'http.request', 1],
    [2, 'sandbox', 'http.response', 1],
    [3, 'browser', 'http.receive', 2],
    [4, 'sandbox', 'x', 2],
  ]);
  assert.deepEqual(ev[2].cause, { event: 1, rule: 'x' }, 'the cause points at the new number');
  assert.deepEqual(ev[3].cause, { event: 0 });
  assert.equal(ev[4].cause.event, undefined, 'a cause the engine never recorded is dropped, not guessed');
  assert.deepEqual(M.stepsByAction(ev), [{ from: 0, to: 2 }, { from: 3, to: 4 }]);
  assert.deepEqual(M.stepsByAction([]), []);
});

test('requestAround: from the browser send to its receive, null between requests', async () => {
  const { Run } = await load();
  const ev = ['nav.start', 'http.send', 'http.request', 'handler.enter', 'http.response', 'http.receive', 'page.load', 'http.send', 'http.receive'].map((kind, seq) => ({ seq, kind, data: {} }));
  assert.deepEqual(Run.requestAround(ev, 3), { from: 1, to: 5 });
  assert.deepEqual(Run.requestAround(ev, 1), { from: 1, to: 5 });
  assert.equal(Run.requestAround(ev, 6), null, 'after the answer, before the next send');
  assert.equal(Run.requestAround(ev, 0), null, 'before any send');
  assert.deepEqual(Run.requestAround(ev, 8), { from: 7, to: 8 });
  // Server only: from the request to the response.
  const srv = ['http.request', 'handler.enter', 'http.response', 'http.request'].map((kind, seq) => ({ seq, kind, data: {} }));
  assert.deepEqual(Run.requestAround(srv, 1), { from: 0, to: 2 });
  assert.deepEqual(Run.requestAround(srv, 3), { from: 3, to: 3 }, 'a request still open runs to the end');
});

test('browserState on the pilot run: the address, the page, history, cookies and the cache step by step', async () => {
  const { B } = await load();
  const r = run('pilot');
  const at = (k) => B.browserState(r.events, r.steps, k);
  assert.equal(at(0).url, 'https://shop.example/cart');
  assert.equal(at(1).url, 'https://shop.example/orders');
  assert.ok(at(1).cookies.some((c) => c.name === 'sid'), 'the session cookie is in the jar after the first answer');
  assert.ok(at(2).dialog, 'refreshing a POST: the browser asks first');
  assert.equal(at(3).dialog, null, 'answered');
  assert.ok(at(8).history.length >= at(1).history.length);
  const last = at(r.steps.length - 1);
  assert.ok(last.cache.length > 0, 'the stylesheet was cached');
});

test('code lines on the pilot run: the lines each step ran, the line of an event, the event at a line', async () => {
  const { Lines } = await load();
  const r = run('pilot');
  const file = 'server.js';
  const src = r.files[file].split('\n');
  const pay = Lines.linesRun(r.events, r.steps, 1, file);
  assert.ok(pay.length > 0, 'paying runs the server');
  assert.ok(pay.some((n) => /orders\.insert/.test(src[n - 1])), 'the step that pays runs the insert');
  const broken = Lines.linesRun(r.events, r.steps, 8, file);
  assert.ok(broken.some((n) => /throw new Error/.test(src[n - 1])), 'the failing route runs its throw');
  const thrown = r.events.find((e) => e.kind === 'error.thrown');
  assert.match(src[Lines.lineOf(r.events, thrown.seq, file) - 1], /throw new Error/);
  assert.equal(Lines.lineOf(r.events, undefined, file), null);
  const line = broken[broken.length - 1];
  const seq = Lines.eventAtLine(r.events, r.steps, 8, file, line);
  assert.ok(seq !== null && r.events[seq].at.line === line);
  assert.equal(Lines.eventAtLine(r.events, r.steps, 8, file, 100000), null);
  assert.deepEqual(Lines.linesRun(r.events, r.steps, 99, file), broken, 'a step past the end is the last step (clamped)');
  assert.deepEqual(Lines.linesRun(r.events, [], 0, file), [], 'an empty run runs no lines');
});
