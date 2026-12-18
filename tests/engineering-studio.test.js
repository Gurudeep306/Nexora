'use strict';
/*
  The Design Studio (phase P43, docs/engineering/phases/P43-design-studio.md;
  FEATURES.md B18).

  - Every review rule fires on a design that breaks it and stays quiet on one
    that doesn't.
  - The Module 11 reference designs have no problems, pass the review with
    their own run, and keep Little's law (RISKS.md R43).
  - Through the Studio (blocks.json settings → sim), M/M/1 and M/M/c match
    the closed forms, and a retry storm has the known shape.
  - The simulator's additions for the Studio: the curve load, emptying a
    cache, and health checks behind a balancer.
  - A design and its seed replay exactly; its canonical JSON doesn't depend
    on key order.
  - problems(), the layout, the canvas frames, the export, and every message
    the Studio can show exists in English.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const ROOT = path.join(__dirname, '..');
const ENG = path.join(ROOT, 'client', 'src', 'engineering');
const load = (f) => import(pathToFileURL(path.join(ENG, f)).href);
const STUDIO = path.join(ROOT, 'content', 'engineering', 'studio');
const cat = JSON.parse(fs.readFileSync(path.join(STUDIO, 'blocks.json'), 'utf8'));
const en = JSON.parse(fs.readFileSync(path.join(ENG, 'i18n', 'en.json'), 'utf8'));
const REFS = fs.readdirSync(path.join(STUDIO, 'designs')).filter((f) => f.endsWith('.json')).sort();
const ref = (f) => JSON.parse(fs.readFileSync(path.join(STUDIO, 'designs', f), 'utf8'));
const copy = (x) => JSON.parse(JSON.stringify(x));

/** A design the review has nothing to say about: two servers behind a managed, checked, limited balancer, a cache, a database with a standby and backups. */
function base() {
  return {
    format: 1,
    title: 'Clean',
    seed: 3,
    blocks: [
      { id: 'users', type: 'users', name: 'Users', settings: { perSecond: 50, skew: 1.2 } },
      { id: 'lb', type: 'balancer', name: 'Balancer', settings: { rateLimit: 1000 } },
      { id: 's1', type: 'server', name: 'Server 1', settings: {} },
      { id: 's2', type: 'server', name: 'Server 2', settings: {} },
      { id: 'cache', type: 'cache', name: 'Cache', settings: {} },
      { id: 'db', type: 'database', name: 'Database', settings: { standby: true } },
    ],
    links: [
      { from: 'users', to: 'lb' },
      { from: 'lb', to: 's1' },
      { from: 'lb', to: 's2' },
      { from: 's1', to: 'cache' },
      { from: 's2', to: 'cache' },
      { from: 'cache', to: 'db' },
    ],
    traffic: { pattern: 'steady', seconds: 20 },
    failures: [],
    method: {},
    decisions: [],
  };
}
const set = (d, id, k, v) => {
  d.blocks.find((b) => b.id === id).settings[k] = v;
  return d;
};
/** servers straight to the database (no cache) */
const noCache = (d) => {
  d.blocks = d.blocks.filter((b) => b.id !== 'cache');
  d.links = d.links.filter((l) => l.from !== 'cache' && l.to !== 'cache').concat([{ from: 's1', to: 'db' }, { from: 's2', to: 'db' }]);
  return d;
};
/** a read replica the servers read from */
const withReplica = (d) => {
  d.blocks.push({ id: 'rep', type: 'replica', name: 'Replica', settings: {} });
  d.links.push({ from: 's1', to: 'rep' }, { from: 's2', to: 'rep' }, { from: 'rep', to: 'db' });
  return d;
};
/** servers calling servers: users → lb → a1 … an → db */
const chain = (n) => {
  const d = base();
  d.blocks = d.blocks.filter((b) => !['s1', 's2', 'cache'].includes(b.id));
  d.links = [{ from: 'users', to: 'lb' }];
  const ids = Array.from({ length: n }, (_, i) => `a${i + 1}`);
  for (const [i, id] of ids.entries()) {
    d.blocks.push({ id, type: 'server', name: `Hop ${i + 1}`, settings: {} });
    d.links.push({ from: i ? ids[i - 1] : 'lb', to: id });
  }
  d.links.push({ from: ids[n - 1], to: 'db' });
  return d;
};

/** Each rule: a design that breaks it, and one that doesn't. */
const CASES = {
  'single-point': [() => set(base(), 'db', 'standby', false), base],
  'no-timeout': [() => set(base(), 'users', 'timeoutMs', 0), base],
  'retry-no-backoff': [() => set(base(), 'users', 'backoffMs', 0), base],
  'cache-no-eviction': [() => set(base(), 'cache', 'eviction', 'none'), base],
  'hot-key': [() => noCache(base()), base],
  'db-writes': [() => set(set(noCache(set(base(), 'users', 'skew', 0)), 'users', 'perSecond', 2000), 'users', 'writeShare', 100), () => set(set(noCache(set(base(), 'users', 'skew', 0)), 'users', 'perSecond', 2000), 'users', 'writeShare', 50)],
  'payment-idempotency': [() => set(base(), 's1', 'payments', true), () => set(set(base(), 's1', 'payments', true), 's1', 'idempotency', true)],
  'deep-chain': [() => chain(4), () => chain(3)],
  'slow-no-queue': [() => set(base(), 's1', 'serviceMs', 1500), base],
  'no-rate-limit': [() => set(base(), 'lb', 'rateLimit', 0), base],
  'no-backup': [() => set(base(), 'db', 'backups', false), base],
  'stale-read': [() => withReplica(base()), () => set(set(withReplica(base()), 's1', 'readYourWrites', true), 's2', 'readYourWrites', true)],
  'unbounded-queue': [() => set(base(), 's1', 'queueLimit', 0), base],
  'no-health-checks': [() => set(base(), 'lb', 'healthChecks', false), base],
  'no-headroom': [() => set(base(), 'users', 'perSecond', 180), base],
};

test('the review has at least 15 rules, each with a lesson, a cited source and messages', async () => {
  const { RULES } = await load('studio/review.ts');
  assert.ok(RULES.length >= 15);
  for (const r of RULES) {
    assert.match(r.lesson, /^\d{2}-\d{2}$/, r.id);
    assert.ok(cat.sources[r.source], `${r.id}: source ${r.source} is in blocks.json`);
    for (const k of ['title', 'why', 'fix']) assert.ok(en[`eng.ui.design.rule.${r.id}.${k}`], `${r.id}.${k}`);
    assert.ok(CASES[r.id], `${r.id} has test designs`);
  }
});

test('every review rule fires on a design that breaks it and not on one that keeps it', { timeout: 120_000 }, async () => {
  const { problems } = await load('studio/design.ts');
  const { runDesign } = await load('studio/run.ts');
  const { review } = await load('studio/review.ts');
  for (const [rule, [bad, good]] of Object.entries(CASES)) {
    for (const [d, want] of [[bad(), true], [good(), false]]) {
      assert.deepEqual(problems(cat, d), [], `${rule}: the test design can run`);
      const run = rule === 'no-headroom' ? await runDesign(cat, d) : null;
      const got = review(cat, d, run).some((f) => f.rule === rule);
      assert.equal(got, want, `${rule}: ${want ? 'should fire' : 'should stay quiet'} (${review(cat, d, run).map((f) => f.rule).join(', ')})`);
    }
  }
  // the clean design is clean everywhere, run included
  const d = base();
  assert.deepEqual(review(cat, d, await runDesign(cat, d)), []);
});

test("the Module 11 reference designs have no problems, pass the review with their own run, and keep Little's law", { timeout: 120_000 }, async () => {
  const { problems, METHOD_STEPS } = await load('studio/design.ts');
  const { runDesign } = await load('studio/run.ts');
  const { review } = await load('studio/review.ts');
  assert.ok(REFS.length >= 7, 'the method example (11-00) and the six Module 11 designs');
  for (const f of REFS) {
    const d = ref(f);
    assert.deepEqual(problems(cat, d), [], f);
    for (const s of METHOD_STEPS) assert.ok(d.method[s]?.trim(), `${f}: answers ${s}`);
    assert.ok(d.decisions.length > 0, `${f}: has decisions`);
    const run = await runDesign(cat, d);
    assert.ok(run.littleOk, `${f}: Little's law within 2% (${run.report.little.relativeError})`);
    assert.ok(run.report.ok > run.report.requests * 0.95, `${f}: serves its traffic (${run.report.ok} of ${run.report.requests})`);
    assert.deepEqual(review(cat, d, run).map((x) => x.rule), [], `${f}: review`);
  }
});

/** users → one server, no network delay, no timeout, no retries, no queue limit: an M/M/c queue */
const queue = (c, lambda, mu, seed, seconds) => ({
  format: 1,
  title: 'Queue',
  seed,
  blocks: [
    { id: 'users', type: 'users', name: 'Users', settings: { perSecond: lambda, timeoutMs: 0, retries: 0 } },
    { id: 'app', type: 'server', name: 'App', settings: { workers: c, serviceMs: 1000 / mu, queueLimit: 0 } },
  ],
  links: [{ from: 'users', to: 'app', ms: 0 }],
  traffic: { pattern: 'steady', seconds },
  failures: [],
  method: {},
  decisions: [],
});
function erlangC(c, lambda, mu) {
  const a = lambda / mu;
  let sum = 0;
  let term = 1;
  for (let k = 0; k < c; k++) {
    if (k > 0) term *= a / k;
    sum += term;
  }
  const last = term * (a / c) * ((c * mu) / (c * mu - lambda));
  return last / (sum + last);
}

test('through the Studio, M/M/1 matches ρ/(μ − λ) and M/M/c matches Erlang C, its mean wait and its tail', { timeout: 180_000 }, async () => {
  const { runDesign } = await load('studio/run.ts');
  const near = (got, want, tol, what) => assert.ok(Math.abs(got - want) / want < tol, `${what}: ${got.toFixed(4)} against ${want.toFixed(4)}`);
  // M/M/1, λ = 50, μ = 100
  const one = [];
  for (let seed = 1; seed <= 4; seed++) one.push((await runDesign(cat, queue(1, 50, 100, seed, 400))).report.parts.app.meanWaitUs);
  near(one.reduce((a, b) => a + b) / one.length, (0.5 / 50) * 1e6, 0.06, 'M/M/1 mean wait');
  // M/M/3, λ = 240, μ = 100
  const [c, lambda, mu] = [3, 240, 100];
  const C = erlangC(c, lambda, mu);
  const rate = c * mu - lambda;
  const runs = [];
  for (let seed = 1; seed <= 4; seed++) runs.push((await runDesign(cat, queue(c, lambda, mu, seed, 300))).report.parts.app);
  const avg = (f) => runs.reduce((s, r) => s + f(r), 0) / runs.length;
  near(avg((r) => r.waitedShare), C, 0.03, 'P(wait)');
  near(avg((r) => r.meanWaitUs), (C / rate) * 1e6, 0.06, 'mean wait');
  near(avg((r) => r.waitUs.p99), (Math.log(C / 0.01) / rate) * 1e6, 0.08, 'p99 wait');
});

test('a retry storm built in the Studio: goodput follows the load, then collapses past capacity', { timeout: 120_000 }, async () => {
  const { runDesign } = await load('studio/run.ts');
  const goodput = async (load) => {
    const d = queue(1, load, 100, 5, 60);
    Object.assign(d.blocks[0].settings, { timeoutMs: 1000, retries: 3, backoffMs: 0 });
    d.blocks[1].settings.queueLimit = 0;
    return (await runDesign(cat, d)).report.goodput;
  };
  const g = [];
  for (const l of [50, 80, 150, 300]) g.push(await goodput(l));
  assert.ok(g[0] > 45 && g[1] > 72, `below capacity: ${g.map((x) => x.toFixed(1))}`);
  assert.ok(g[3] < g[1] * 0.5, `far past capacity: ${g.map((x) => x.toFixed(1))}`);
});

test('the curve load: a daily curve and a spike send as many requests as the area under their rate', { timeout: 60_000 }, async () => {
  const { trafficLoad, toSim, problems } = await load('studio/design.ts');
  const { runDesign } = await load('studio/run.ts');
  const area = (points, T) => {
    let s = 0;
    for (let i = 1; i < points.length; i++) s += ((points[i][1] + points[i - 1][1]) / 2) * ((points[i][0] - points[i - 1][0]) / 1e6);
    return s + (T - points[points.length - 1][0] / 1e6) * points[points.length - 1][1];
  };
  for (const pattern of ['daily', 'spike']) {
    const d = queue(8, 200, 100, 9, 120);
    d.traffic.pattern = pattern;
    const curve = trafficLoad(pattern, 200, 120);
    assert.equal(curve.type, 'curve');
    assert.equal(toSim(cat, d).design.parts[0].load.type, 'curve');
    const want = area(curve.points, 120);
    const got = (await runDesign(cat, d)).report.requests;
    assert.ok(Math.abs(got - want) / want < 0.05, `${pattern}: ${got} requests against ${want.toFixed(0)}`);
  }
  const odd = { ...queue(1, 1, 1, 1, 1), traffic: { pattern: 'nope', seconds: 1 } };
  assert.deepEqual(problems(cat, odd).map((p) => p.id), ['bad-pattern']);
  assert.throws(() => toSim(cat, odd));
});

test('emptying a cache costs a miss per key held; health checks stop a balancer sending to a dead server', { timeout: 60_000 }, async () => {
  const { runDesign } = await load('studio/run.ts');
  const d = base();
  set(d, 'users', 'keys', 50);
  set(d, 'users', 'skew', 0);
  // reads only, so every miss is a key not yet held
  set(d, 'users', 'writeShare', 0);
  const before = (await runDesign(cat, d)).report.parts.cache.misses;
  d.failures = [{ atS: 10, kind: 'flush', block: 'cache' }];
  const after = (await runDesign(cat, d)).report.parts.cache.misses;
  // one more miss at most: a read in flight when the cache was emptied
  assert.ok(after >= before + 45 && after <= before + 51, `misses ${before} → ${after} (50 keys)`);

  const killed = (checks) => {
    const x = set(base(), 'lb', 'healthChecks', checks);
    set(x, 'lb', 'checkEveryS', 5);
    x.traffic.seconds = 60;
    x.failures = [{ atS: 10, kind: 'kill', block: 's1' }];
    return runDesign(cat, x);
  };
  const off = (await killed(false)).report;
  const on = (await killed(true)).report;
  // with checks every 5 s and 2 failed checks to take a server out, errors stop about 10 s after the kill
  assert.ok(on.errors < off.errors / 3, `errors with checks ${on.errors}, without ${off.errors}`);
  assert.ok(on.ok > off.ok, `served with checks ${on.ok}, without ${off.ok}`);
});

test('a design and its seed replay exactly, and its canonical JSON ignores key order', { timeout: 60_000 }, async () => {
  const { designJson } = await load('studio/design.ts');
  const { runDesign, studioRecord } = await load('studio/run.ts');
  const { simEngine } = await load('engines/sim/core/engine.ts');
  const d = ref(REFS[2]);
  const a = await runDesign(cat, d);
  const b = await runDesign(cat, copy(d));
  assert.equal(JSON.stringify(a.events), JSON.stringify(b.events));
  assert.equal(JSON.stringify(await simEngine().replay(studioRecord(cat, d))), JSON.stringify(a.events));
  const shuffled = Object.fromEntries(Object.entries(copy(d)).reverse());
  assert.equal(designJson(shuffled), designJson(d));
  // a different seed is a different run
  const c = await runDesign(cat, { ...copy(d), seed: d.seed + 1 });
  assert.notEqual(JSON.stringify(c.events), JSON.stringify(a.events));
});

test('problems() names what keeps a design from running', async () => {
  const { problems, emptyDesign, MAX_REQUESTS, MAX_CODE_BYTES, MAX_CODE_FILES } = await load('studio/design.ts');
  const ids = (d) => problems(cat, d).map((p) => p.id);
  assert.deepEqual(ids(emptyDesign('x')), ['no-users']);
  assert.ok(ids(set(base(), 's1', 'workers', 0)).includes('out-of-range'));
  assert.ok(ids(set(base(), 'lb', 'policy', 'random')).includes('bad-choice'));
  assert.ok(ids({ ...base(), links: [...base().links, { from: 's1', to: 'ghost' }] }).includes('dangling-link'));
  assert.ok(ids({ ...base(), links: [...base().links, { from: 'users', to: 's1' }] }).includes('users-one-target'));
  assert.ok(ids({ ...base(), links: [...base().links, { from: 's1', to: 's2' }, { from: 's2', to: 's1' }] }).includes('loop'));
  assert.ok(ids({ ...base(), links: [...base().links, { from: 'db', to: 's1' }] }).includes('no-links-out'));
  assert.ok(ids({ ...base(), failures: [{ atS: 99, kind: 'kill', block: 's1' }] }).includes('failure-time'));
  assert.ok(ids({ ...base(), failures: [{ atS: 1, kind: 'flush', block: 's1' }] }).includes('flush-cache'));
  assert.ok(ids({ ...set(base(), 'users', 'perSecond', 5000), traffic: { pattern: 'steady', seconds: MAX_REQUESTS / 5000 + 1 } }).includes('too-much'));
  // A service's own code (P44's zoom to its classes): servers only, and small.
  const coded = (id, code) => ({ ...base(), blocks: base().blocks.map((b) => (b.id === id ? { ...b, code } : b)) });
  assert.deepEqual(ids(coded('s1', { 'lot.js': 'class Lot {}' })), []);
  assert.ok(ids(coded('db', { 'lot.js': 'class Lot {}' })).includes('code-not-service'));
  assert.ok(ids(coded('s1', { 'big.js': 'x'.repeat(MAX_CODE_BYTES + 1) })).includes('code-too-big'));
  assert.ok(ids(coded('s1', Object.fromEntries(Array.from({ length: MAX_CODE_FILES + 1 }, (_, i) => [`f${i}.js`, ''])))).includes('code-too-big'));
  for (const p of ['code-not-service', 'code-too-big', 'same-id', 'unknown-type', 'unknown-setting', 'bad-flag', 'self-link', 'users-one-dns', 'balancer-targets', 'cache-origin', 'replica-primary', 'queue-one-next', 'failure-block', 'run-length', 'bad-pattern'])
    assert.ok(en[`eng.ui.design.problem.${p}`], p);
});

test('the layout: ELK places every block in its own cell, the same way every time; the stand-in does too', { timeout: 60_000 }, async () => {
  const { elkGrid, simpleGrid } = await load('studio/layout.ts');
  for (const f of REFS) {
    const d = ref(f);
    for (const g of [await elkGrid(d), simpleGrid(d)]) {
      assert.deepEqual(Object.keys(g).sort(), d.blocks.map((b) => b.id).sort(), f);
      const cells = Object.values(g).map((c) => c.join(','));
      assert.equal(new Set(cells).size, cells.length, `${f}: no two blocks share a cell`);
    }
    assert.deepEqual(await elkGrid(d), await elkGrid(copy(d)), `${f}: same layout twice`);
    // requests flow left to right: the users are in the first column
    const g = await elkGrid(d);
    for (const b of d.blocks.filter((x) => x.type === 'users')) assert.equal(g[b.id][0], 0, `${f}: ${b.id}`);
  }
});

test('the canvas: a frame per moment of the run, every block drawn, every moment said in words', { timeout: 60_000 }, async () => {
  const { createT } = await load('i18n/t.ts');
  const { runDesign, FRAMES } = await load('studio/run.ts');
  const { simpleGrid } = await load('studio/layout.ts');
  const { studioScene } = await load('views/studio/scene.ts');
  const missing = [];
  const t = createT({ lang: 'en', catalogs: { en }, onMissing: (id) => missing.push(id) });
  const d = ref(REFS[0]);
  d.failures = [{ atS: 20, kind: 'kill', block: 'web-a' }];
  const run = await runDesign(cat, d);
  const sc = studioScene(t, cat, d, simpleGrid(d), run);
  assert.equal(sc.frames.length, FRAMES);
  assert.equal(sc.titles.length, FRAMES);
  for (const f of sc.frames) for (const b of d.blocks) assert.ok(f.blocks[b.id], `${b.id} is drawn`);
  assert.ok(sc.lines.every((l) => l.length >= d.blocks.length));
  assert.ok(sc.frames.some((f) => Object.values(f.links).some((l) => l.traffic)), 'traffic moves on the links');
  assert.ok(sc.frames.at(-1).blocks['web-a'].load === 'failed', 'the killed server is drawn failed');
  const still = studioScene(t, cat, d, simpleGrid(d), null);
  assert.equal(still.frames.length, 1);
  assert.deepEqual(missing, []);
});

test('the export: the document has the eight answers, the diagram, the decisions, the run labelled Model and the sources; the hand-off is the Module 14 spec', { timeout: 60_000 }, async () => {
  const { createT } = await load('i18n/t.ts');
  const { METHOD_STEPS } = await load('studio/design.ts');
  const { runDesign } = await load('studio/run.ts');
  const { review } = await load('studio/review.ts');
  const { designDocument, handoff } = await load('studio/export.ts');
  const missing = [];
  const t = createT({ lang: 'en', catalogs: { en }, onMissing: (id) => missing.push(id) });
  const d = ref(REFS[1]);
  const run = await runDesign(cat, d);
  const doc = designDocument(t, cat, d, run, review(cat, d, run));
  for (const s of METHOD_STEPS) assert.ok(doc.includes(t(`eng.ui.design.step.${s}.title`)), s);
  for (const x of d.decisions) assert.ok(doc.includes(x.choice));
  assert.ok(doc.includes(t('eng.ui.design.doc.model')));
  for (const b of d.blocks) assert.ok(doc.includes(b.name));
  assert.match(doc, /\]\(https:\/\//, 'sources are linked');
  const bare = designDocument(t, cat, { ...d, method: {}, decisions: [] }, null, []);
  assert.ok(bare.includes(t('eng.ui.design.doc.unanswered')) && bare.includes(t('eng.ui.design.doc.not-run')));
  const h = handoff(cat, d, []);
  assert.equal(h.format, 1);
  assert.equal(h.from, 'design-studio');
  assert.equal(h.parts.length, d.blocks.length);
  assert.ok(h.parts.every((p) => Object.keys(p.settings).length > 0));
  assert.deepEqual(missing, []);
});

test('every block setting has a default in range and a cited source; every word the Studio shows is in English', async () => {
  const { BLOCK_TYPES, PATTERNS, FAILURE_KINDS, METHOD_STEPS, settingMessage } = await load('studio/design.ts');
  for (const id of Object.keys(cat.sources)) assert.match(cat.sources[id].url, /^https:\/\//, id);
  for (const type of BLOCK_TYPES) {
    assert.ok(cat.blocks[type], type);
    assert.ok(en[`eng.ui.design.block.${type}`], type);
    for (const [k, s] of Object.entries(cat.blocks[type].settings)) {
      assert.ok(cat.sources[s.source], `${type}.${k}: source`);
      assert.ok(en[settingMessage(k)], `${type}.${k}: name`);
      if (s.kind === 'number') {
        assert.ok(s.min <= s.default && s.default <= s.max, `${type}.${k}: default in range`);
        assert.ok(en[`eng.ui.design.unit.${s.unit}`], `${type}.${k}: unit`);
      }
      if (s.kind === 'choice') for (const o of s.options) assert.ok(en[`eng.ui.design.option.${o}`], `${type}.${k}: ${o}`);
    }
  }
  for (const p of PATTERNS) assert.ok(en[`eng.ui.design.pattern.${p}`]);
  for (const k of FAILURE_KINDS) assert.ok(en[`eng.ui.design.failure.${k}`] && en[`eng.ui.design.failure.${k}.done`]);
  const guide = JSON.parse(fs.readFileSync(path.join(STUDIO, 'guide', 'en.json'), 'utf8'));
  for (const s of METHOD_STEPS) {
    assert.ok(en[`eng.ui.design.step.${s}.title`] && en[`eng.ui.design.step.${s}.ask`], s);
    const card = guide.cards[s];
    assert.ok(card?.write && card.lessons.length, `guide card ${s}`);
    assert.ok(REFS.includes(`${card.example}.json`), `${s}: worked example ${card.example}`);
  }
  for (let i = 1; i <= 6; i++) assert.ok(en[`eng.ui.design.guide.g${i}`]);
});

test("the cross-browser determinism records are made from the Studio's current designs", () => {
  const { execFileSync } = require('node:child_process');
  execFileSync(process.execPath, [path.join(ROOT, 'scripts/engineering/studio-records.mjs'), '--check'], { cwd: ROOT, stdio: 'pipe' });
});
