'use strict';
/*
  Nexora Engineering P07 (docs/engineering/phases/P07-why-time.md): the Why
  chain, time travel, two worlds and the what-if knobs, checked on the
  recorded runs of the real engines (tests/fixtures/engineering/events, made
  by scripts/engineering/views-fixtures.mjs):

  - every event's Why chain ends at a code line, a rule with its source, or
    the learner's own action, and every link is real (an earlier event, a
    line that exists, a rule that is listed and translated);
  - the merge records the causes that cross engines (a server's request ←
    the browser's send; the browser's answer ← the server's response);
  - scrub to step n = run to n: playing only the first n actions gives
    exactly the run's events up to step n, for every n of every fixture;
  - two worlds line up event by event, and the first difference is the one
    thing that was changed;
  - a knob plays the same record again with only that knob changed.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const ROOT = path.join(__dirname, '..');
const src = (rel) => import(pathToFileURL(path.join(ROOT, 'client', 'src', rel)).href);
const DIR = path.join(__dirname, 'fixtures', 'engineering', 'events');
const FIXTURES = fs.readdirSync(DIR).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5)).sort();
const run = (name) => JSON.parse(fs.readFileSync(path.join(DIR, `${name}.json`), 'utf8'));
const rules = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/engineering/rules.json'), 'utf8'));
const en = JSON.parse(fs.readFileSync(path.join(ROOT, 'client/src/engineering/i18n/en.json'), 'utf8'));
const pseudo = JSON.parse(fs.readFileSync(path.join(ROOT, 'client/src/engineering/i18n/pseudo.json'), 'utf8'));

let mods;
async function load() {
  if (mods) return mods;
  const [W, S, Wo, K, T, F] = await Promise.all([
    src('engineering/views/why/chain.ts'),
    src('engineering/views/time/story.ts'),
    src('engineering/views/time/worlds.ts'),
    src('engineering/views/knobs/knobs.ts'),
    src('engineering/i18n/t.ts'),
    import(pathToFileURL(path.join(ROOT, 'scripts/engineering/views-fixtures.mjs')).href),
  ]);
  const deps = await F.storyDeps();
  /** a stored run's record with its files filled in */
  const recordOf = (r) => ({ ...r.record, inputs: { ...r.record.inputs, files: r.files } });
  mods = { W, S, Wo, K, t: (lang) => T.createT({ lang, catalogs: { en, pseudo } }), deps, recordOf, F };
  return mods;
}

test('fixtures: there are runs to check, each with its record', () => {
  assert.ok(FIXTURES.includes('pilot') && FIXTURES.includes('pilot-no-resend') && FIXTURES.includes('pilot-slow') && FIXTURES.includes('busy'));
  for (const f of FIXTURES) {
    const r = run(f);
    assert.ok(r.record && Array.isArray(r.record.actions) && r.record.actions.length > 0, `${f} has a record`);
    assert.equal(r.events.length, r.events[r.events.length - 1].seq + 1, `${f}: events are numbered 0…n-1`);
  }
});

test("why: every fixture event's chain ends at a code line, a sourced rule or the learner's action", async () => {
  const { W } = await load();
  for (const f of FIXTURES) {
    const r = run(f);
    const ends = { line: 0, rule: 0, action: 0 };
    for (const e of r.events) {
      const chain = W.whyChain(r.events, e.seq, rules);
      assert.ok(chain.length > 0, `${f} #${e.seq} (${e.kind}) has a chain`);
      const root = W.rootOf(chain);
      assert.ok(['line', 'rule', 'action'].includes(root.kind), `${f} #${e.seq} (${e.kind}) ends at a ${root.kind}`);
      ends[root.kind]++;
      let last = e.seq;
      for (const l of chain) {
        if (l.kind === 'event') {
          assert.ok(l.seq < last, `${f} #${e.seq}: a cause is earlier than what it caused`);
          last = l.seq;
        }
        if (l.kind === 'line') {
          assert.ok(r.files[l.ref.file] !== undefined, `${f} #${e.seq}: ${l.ref.file} is one of the run's files`);
          assert.ok(W.lineText(r.files, l.ref).length > 0, `${f} #${e.seq}: ${l.ref.file}:${l.ref.line} is a line with code`);
        }
        if (l.kind === 'rule') {
          assert.ok(rules[l.rule], `${f} #${e.seq}: rule ${l.rule} is in rules.json`);
          assert.ok(l.source && /^https:\/\//.test(l.source.url) && l.source.title, `${f} #${e.seq}: rule ${l.rule} has its source`);
          assert.ok(en[`eng.rule.${l.rule}`], `rule ${l.rule} has words (eng.rule.${l.rule})`);
        }
        if (l.kind === 'action') {
          assert.equal(r.events[l.seq].action, l.action, `${f} #${e.seq}: Show goes to the action's own event`);
          assert.equal(l.seq, r.events.find((x) => x.action === l.action).seq, `${f} #${e.seq}: Show goes to the action's first event`);
        }
      }
      assert.ok(chain.filter((l) => l.kind === 'action').length <= 1, `${f} #${e.seq}: one root at most`);
    }
    assert.ok(ends.line > 0 && ends.rule > 0 && ends.action > 0, `${f}: chains end at all three kinds (${JSON.stringify(ends)})`);
  }
});

test('why: the chains the lesson teaches read as the engines recorded them', async () => {
  const { W } = await load();
  const r = run('pilot');
  const find = (kind) => r.events.find((e) => e.kind === kind).seq;
  // The browser asks before resending because POST is not a safe method (RFC 9110 §9.2.1).
  const ask = W.whyChain(r.events, find('reload.confirm'), rules);
  assert.deepEqual(ask.map((l) => l.kind), ['rule']);
  assert.equal(ask[0].rule, 'http-safe-methods');
  assert.match(ask[0].source.url, /rfc9110#section-9\.2\.1/);
  // The error: the throwing line, the request that ran it, the browser that sent it, the learner who asked.
  const err = W.whyChain(r.events, find('error.thrown'), rules);
  assert.deepEqual(err.map((l) => l.kind), ['line', 'event', 'event', 'action']);
  assert.match(W.lineText(r.files, err[0].ref), /^throw new Error/);
  assert.equal(r.events[err[1].seq].kind, 'http.request');
  assert.equal(r.events[err[2].seq].kind, 'http.send');
  // The browser's answer goes back through the server's response to the request and the send.
  const got = W.whyChain(r.events, r.events.find((e) => e.kind === 'http.receive' && e.data.url.endsWith('/orders')).seq, rules);
  assert.deepEqual(got.map((l) => (l.kind === 'event' ? r.events[l.seq].kind : l.kind)), ['http.response', 'http.request', 'http.send', 'action']);
  // A CORS block names its rule.
  assert.equal(W.whyChain(r.events, find('cors.block'), rules)[0].rule, 'cors-no-allow-origin');
});

test('why: a broken record ends the walk instead of looping or reaching forward', async () => {
  const { W } = await load();
  const ev = (seq, kind, cause, extra = {}) => ({ seq, action: 1, t: 0, kind, data: {}, ...(cause ? { cause } : {}), ...extra });
  // 2 → 1 → 2 (a cycle) and 3 → 5 (a cause later than the event).
  const events = [ev(0, 'nav.start'), ev(1, 'a', { event: 2 }), ev(2, 'b', { event: 1 }), ev(3, 'c', { event: 5 }), ev(4, 'd', { line: { file: 'x.js', line: 1 } }), ev(5, 'e')];
  const cyc = W.whyChain(events, 2, {});
  assert.deepEqual(cyc.map((l) => l.kind), ['event', 'action']);
  assert.deepEqual(W.whyChain(events, 3, {}).map((l) => l.kind), ['action']);
  assert.deepEqual(W.whyChain(events, 4, {}).map((l) => l.kind), ['line']);
  assert.deepEqual(W.whyChain(events, 9, {}), []);
  // A rule not in the list still shows, without a source (the check above fails such a fixture).
  assert.equal(W.whyChain([ev(0, 'x', { rule: 'nope' })], 0, {})[0].source, undefined);
});

test('merge: causes that cross engines are recorded (request ← send, answer ← response)', async () => {
  for (const f of FIXTURES) {
    const r = run(f);
    for (const e of r.events) {
      if (e.kind === 'http.request') {
        const send = r.events[e.cause.event];
        assert.equal(send.kind, 'http.send', `${f} #${e.seq}: the server's request came from the browser's send`);
        assert.equal(send.engine, 'browser');
        assert.equal(`${send.data.method} ${send.data.url}`, `${e.data.method} ${e.data.url}`, `${f} #${e.seq}: the same request`);
        assert.equal(send.action, e.action);
      }
      if (e.kind === 'http.receive') {
        const by = r.events[e.cause.event];
        const ours = new URL(e.data.url).host === r.record.inputs.host;
        assert.equal(by.kind, ours ? 'http.response' : 'http.send', `${f} #${e.seq}: the answer came from our server's response (or, from another site, from the send)`);
        if (by.kind === 'http.response') assert.equal(r.events[r.events[by.cause.event].cause.event].data.url, e.data.url, `${f} #${e.seq}: the answer to its own request`);
      }
    }
  }
});

test('time travel: scrub to step n equals running the first n actions, for every fixture', async () => {
  const { S, deps, recordOf } = await load();
  for (const f of FIXTURES) {
    const r = run(f);
    const record = recordOf(r);
    const full = await S.playStory(record, deps);
    assert.deepEqual(full.events, r.events, `${f}: the record plays the stored run exactly`);
    for (let n = 0; n <= record.actions.length; n++) {
      const part = await S.playStory(S.firstActions(record, n), deps);
      assert.deepEqual(part.events, S.throughAction(r.events, n), `${f}: run to ${n} = the run's events through action ${n}`);
      assert.deepEqual(part.steps, r.steps.slice(0, n), `${f}: run to ${n} = the first ${n} steps`);
    }
  }
});

test('time travel: the scrubber places each step at its simulated time, never going back', async () => {
  const Run = await src('engineering/views/run.ts');
  for (const f of FIXTURES) {
    const r = run(f);
    let prev = -1;
    for (let s = 0; s < r.steps.length; s++) {
      const ms = Run.stepTimeMs(r.events, r.steps, s);
      assert.equal(ms, Math.round(r.events[r.steps[s].to].t / 100) / 10, `${f}: step ${s} is at its last event's time`);
      assert.ok(ms >= prev, `${f}: time never goes back between steps`);
      prev = ms;
    }
  }
  // The slower network moves the same steps later.
  const a = run('pilot');
  const b = run('pilot-slow');
  assert.ok(Run.stepTimeMs(b.events, b.steps, b.steps.length - 1) > Run.stepTimeMs(a.events, a.steps, a.steps.length - 1));
  assert.equal(Run.stepTimeMs([], [], 0), 0);
});

test('two worlds: resend or not differ first at the learner\'s answer, and nowhere before', async () => {
  const { Wo } = await load();
  const a = run('pilot');
  const b = run('pilot-no-resend');
  const rows = Wo.align(a, b);
  const first = Wo.firstDifference(rows);
  assert.equal(first.kind, 'changed');
  assert.equal(a.events[first.a].kind, 'reload.answer');
  assert.equal(b.events[first.b].kind, 'reload.answer');
  assert.equal(a.events[first.a].data.resend, true);
  assert.equal(b.events[first.b].data.resend, false);
  assert.ok(rows.slice(0, rows.indexOf(first)).every((r) => r.kind === 'same'), 'everything before it is the same');
  // World A sends the order again (a second insert); world B does not.
  const inserts = (w, which) => rows.filter((r) => r[which] !== undefined && w.events[r[which]].kind === 'db.insert' && r.kind === `only-${which}`).length;
  assert.equal(inserts(a, 'a'), 1);
  assert.equal(inserts(b, 'b'), 0);
  // Both mirrored: B against A gives the same first difference.
  const back = Wo.firstDifference(Wo.align(b, a));
  assert.equal(back.a, first.b);
  assert.equal(back.b, first.a);
});

test('two worlds: a slower network gives the same events, later', async () => {
  const { Wo } = await load();
  const a = run('pilot');
  const b = run('pilot-slow');
  const rows = Wo.align(a, b);
  assert.equal(Wo.firstDifference(rows), undefined, 'no event differs');
  const c = Wo.compare(rows);
  assert.equal(c.differ, 0);
  assert.ok(c.later > 0, 'some events happen at another time');
  const ft = Wo.firstTimeDifference(rows);
  assert.ok(b.events[ft.b].t > a.events[ft.a].t, 'and later, not earlier');
  // A run against itself is the same everywhere.
  assert.deepEqual(Wo.compare(Wo.align(a, a)), { differ: 0, later: 0, same: a.events.length });
});

test('two worlds: every event of both worlds is in exactly one row, in order', async () => {
  const { Wo } = await load();
  for (const [x, y] of [['pilot', 'pilot-no-resend'], ['pilot-no-resend', 'pilot'], ['pilot', 'pilot-slow'], ['pilot', 'busy'], ['busy', 'pilot']]) {
    const a = run(x);
    const b = run(y);
    const rows = Wo.align(a, b);
    for (const [w, which] of [[a, 'a'], [b, 'b']]) {
      const seqs = rows.filter((r) => r[which] !== undefined).map((r) => r[which]);
      assert.deepEqual([...seqs].sort((p, q) => p - q), w.events.map((e) => e.seq), `${x}/${y}: world ${which} appears once each`);
    }
    for (const r of rows) if (r.kind === 'same' || r.kind === 'time') assert.equal(Wo.signature(a.events[r.a]), Wo.signature(b.events[r.b]));
  }
});

test('two worlds: an extra event is a gap in the other world, not a run of differences', async () => {
  const { Wo } = await load();
  const ev = (seq, kind, data = {}) => ({ seq, action: 1, t: seq, kind, data });
  const a = { events: [ev(0, 'x'), ev(1, 'y'), ev(2, 'z')], steps: [{ from: 0, to: 2 }] };
  const b = { events: [ev(0, 'x'), ev(1, 'extra'), ev(2, 'y'), ev(3, 'z')], steps: [{ from: 0, to: 3 }] };
  const rows = Wo.align(a, b);
  assert.deepEqual(rows.map((r) => r.kind), ['same', 'only-b', 'time', 'time']);
  assert.equal(Wo.firstDifference(rows).b, 1);
  // Steps pair by number; a world with more steps shows them as its own.
  const c = { events: [...a.events, ev(3, 'w')], steps: [{ from: 0, to: 2 }, { from: 3, to: 3 }] };
  assert.deepEqual(Wo.align(a, c).slice(-1)[0], { step: 1, b: 3, kind: 'only-b' });
});

test('knobs: turning one plays the same record again with only that knob changed', async () => {
  const { S, K, deps, recordOf, t } = await load();
  const pilot = run('pilot');
  const record = recordOf(pilot);
  const turned = S.withKnobs(record, { latencyMs: 300 });
  assert.equal(turned.seed, record.seed);
  assert.deepEqual(turned.actions, record.actions);
  assert.deepEqual(turned.inputs, record.inputs);
  assert.equal(record.knobs.latencyMs, undefined, 'the first record is untouched');
  const again = await S.playStory(turned, deps);
  assert.deepEqual(again.events, run('pilot-slow').events, 'the turned run is the stored slow world');
  // Playing it twice gives the same run (the knob is the only cause of change).
  assert.deepEqual((await S.playStory(turned, deps)).events, again.events);
  // Only listed values; anything else falls back to the default.
  const lat = K.STORY_KNOBS.find((k) => k.id === 'latencyMs');
  assert.equal(K.knobValue(lat, { latencyMs: 7 }), 20);
  assert.equal(K.cleanKnobs(K.STORY_KNOBS, { latencyMs: 'x', laxByDefault: false }).latencyMs, 20);
  assert.equal(K.cleanKnobs(K.STORY_KNOBS, { laxByDefault: false }).laxByDefault, false);
  // "Ran again with …" names only what changed, in words.
  assert.equal(K.changedText(t('en'), K.STORY_KNOBS, {}, { latencyMs: 300 }), 'Network delay per round trip: 300 ms');
  assert.equal(K.changedText(t('en'), K.STORY_KNOBS, {}, {}), '');
  for (const k of K.STORY_KNOBS) assert.ok(en[k.label] && pseudo[k.label], `${k.label} has words`);
});

test('messages: every id the P07 views use exists in English and the pseudo-language', () => {
  const files = ['why/WhyPanel.tsx', 'time/Scrubber.tsx', 'time/TwoWorlds.tsx', 'knobs/KnobLab.tsx', 'knobs/knobs.ts', 'Stage.tsx'].map((f) => fs.readFileSync(path.join(ROOT, 'client/src/engineering/views', f), 'utf8'));
  const ids = new Set();
  for (const text of files) for (const m of text.matchAll(/'(eng\.ui\.[a-z0-9.-]+)'/g)) ids.add(m[1]);
  assert.ok(ids.size > 30);
  for (const id of ids) {
    assert.ok(en[id], `${id} is in en.json`);
    assert.ok(pseudo[id], `${id} is in pseudo.json`);
  }
});

test('words: every event of every fixture reads as a sentence in English and the pseudo-language', async () => {
  const { t } = await load();
  const Run = await src('engineering/views/run.ts');
  for (const lang of ['en', 'pseudo'])
    for (const f of FIXTURES)
      for (const e of run(f).events) {
        const line = Run.eventLine(t(lang), e);
        assert.ok(line.length > 0 && !/[{}]\w|\{\w+\}/.test(line.replace(/\{[^}]*\}/g, (m) => (m.includes(',') || m === '{}' || m === '{…}' ? '' : m))), `${f} #${e.seq} (${e.kind}) in ${lang}: ${line}`);
      }
  // Values are written as code, the way developer tools show them.
  assert.equal(Run.shownValue({ t: 'object', props: { a: 1, b: 2, c: 3, d: 4 }, keys: 4 }), '{a, b, c, …}');
  assert.equal(Run.shownValue({ t: 'array', length: 5, items: [1, 'x', { t: 'undefined' }] }), '[1, "x", undefined, …]');
  assert.equal(Run.shownValue({ t: 'function', name: 'get' }), 'get()');
  assert.equal(Run.shownValue({ t: 'error', name: 'Error', message: 'no' }), 'Error: no');
  assert.equal(Run.shownValue({ t: 'bigint', v: '9' }), '9n');
  assert.equal(Run.shownValue(null), 'null');
  assert.equal(Run.eventLine(t('en'), { seq: 0, action: 0, t: 0, kind: 'var.set', data: { name: 'total', value: 499 } }), 'total is now 499');
});
