'use strict';
/*
  sim, the scale and failure simulator (phase P19, docs/engineering/ENGINES.md §6),
  checked against closed-form queueing results over many seeds, Little's law
  on every run, the known shape of a retry storm, and Raft's safety
  properties (Ongaro and Ousterhout, 2014) over many seeded runs with crashes,
  partitions and lost messages. The same seed always gives the same report.
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const ROOT = path.join(__dirname, '..');
const load = (f) => import(pathToFileURL(path.join(ROOT, 'client', 'src', 'engineering', 'engines', 'sim', 'core', f)).href);
const core = (f) => import(pathToFileURL(path.join(ROOT, 'client', 'src', 'engineering', 'engines', 'core', f)).href);

/** clients at λ per second into one server with c workers, each serving in an exponential time with mean 1/μ */
const queueDesign = (c, lambda, mu) => ({
  parts: [
    { id: 'users', kind: 'client', target: 'app', load: { type: 'poisson', perSecond: lambda } },
    { id: 'app', kind: 'server', workers: c, serviceUs: { exp: 1e6 / mu } },
  ],
});

/** Erlang C: the probability an arrival waits in an M/M/c queue */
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

test('the event queue runs events in time order, and same-time events in the order they were scheduled', async () => {
  const { eventQueue } = await load('queue.ts');
  const q = eventQueue();
  [[5, 'a'], [1, 'b'], [5, 'c'], [3, 'd'], [1, 'e']].forEach(([t, x]) => q.push(t, x));
  const out = [];
  for (let e = q.pop(); e; e = q.pop()) out.push(e.item);
  assert.deepEqual(out, ['b', 'e', 'd', 'a', 'c']);
  assert.throws(() => q.push(1.5, 'x'), /whole microseconds/);
});

test('M/M/1: the mean wait matches ρ/(μ − λ) over many seeds', { timeout: 120_000 }, async () => {
  const { simulator } = await load('sim.ts');
  const lambda = 50;
  const mu = 100;
  const expected = (lambda / mu / (mu - lambda)) * 1e6;
  let total = 0;
  const seeds = 6;
  for (let seed = 1; seed <= seeds; seed++) total += simulator({ seed, design: queueDesign(1, lambda, mu) }).run({ until: 400_000_000 }).parts.app.meanWaitUs;
  const got = total / seeds;
  // tolerance 5%: about four standard errors of the mean for this many requests
  assert.ok(Math.abs(got - expected) / expected < 0.05, `mean wait ${got.toFixed(0)} µs, formula ${expected.toFixed(0)} µs`);
});

test('M/M/c: the chance of waiting (Erlang C), the mean wait, and the tail of the wait match the formulas', { timeout: 120_000 }, async () => {
  const { simulator } = await load('sim.ts');
  const [c, lambda, mu] = [3, 240, 100];
  const C = erlangC(c, lambda, mu);
  const rate = c * mu - lambda; // per second
  const meanWait = (C / rate) * 1e6;
  // P(Wq > t) = C·e^(−(cμ−λ)t), so the p-th percentile of the wait is ln(C / (1 − p)) / (cμ − λ)
  const pct = (p) => (Math.log(C / (1 - p)) / rate) * 1e6;
  const runs = [1, 2, 3, 4].map((seed) => simulator({ seed, design: queueDesign(c, lambda, mu) }).run({ until: 300_000_000 }).parts.app);
  const avg = (f) => runs.reduce((s, r) => s + f(r), 0) / runs.length;
  const near = (got, want, tol, what) => assert.ok(Math.abs(got - want) / want < tol, `${what}: ${got.toFixed(4)} against ${want.toFixed(4)}`);
  near(avg((r) => r.waitedShare), C, 0.03, 'P(wait)');
  near(avg((r) => r.meanWaitUs), meanWait, 0.06, 'mean wait');
  near(avg((r) => r.waitUs.p95), pct(0.95), 0.06, 'p95 wait');
  near(avg((r) => r.waitUs.p99), pct(0.99), 0.08, 'p99 wait');
});

test("Little's law holds on every run (L = λW)", async () => {
  const { simulator } = await load('sim.ts');
  const designs = [
    queueDesign(1, 70, 100),
    queueDesign(4, 300, 100),
    {
      parts: [
        { id: 'users', kind: 'client', target: 'lb', load: { type: 'closed', users: 20, thinkUs: { exp: 50_000 } } },
        { id: 'lb', kind: 'lb', targets: ['a', 'b'], policy: 'least-connections' },
        { id: 'a', kind: 'server', workers: 2, serviceUs: { uniform: [2_000, 8_000] }, calls: ['db'] },
        { id: 'b', kind: 'server', workers: 2, serviceUs: { const: 5_000 }, calls: ['db'] },
        { id: 'db', kind: 'db', role: 'primary', workers: 3, serviceUs: { exp: 3_000 } },
      ],
      links: [{ a: 'users', b: 'lb', latencyUs: { uniform: [500, 1500] } }],
    },
  ];
  for (const [i, design] of designs.entries()) {
    const rep = simulator({ seed: 11 + i, design }).run({ until: 60_000_000 });
    assert.ok(rep.little.relativeError < 0.02, `design ${i}: L = ${rep.little.L.toFixed(3)}, λW = ${(rep.little.lambda / 1e6 * rep.little.W).toFixed(3)}`);
  }
});

test('a retry storm: past capacity, timeouts and retries make goodput fall instead of levelling off', async () => {
  const { simulator } = await load('sim.ts');
  const goodput = (load) =>
    simulator({
      seed: 5,
      design: {
        parts: [
          { id: 'users', kind: 'client', target: 'app', load: { type: 'poisson', perSecond: load }, timeoutUs: 1_000_000, retries: 3, backoffUs: 0 },
          { id: 'app', kind: 'server', workers: 1, serviceUs: { exp: 10_000 } },
        ],
      },
    }).run({ until: 60_000_000 }).goodput;
  const g = [50, 80, 150, 300].map(goodput);
  // capacity is 100 requests a second
  assert.ok(g[0] > 45 && g[1] > 72, `below capacity goodput follows the load: ${g.map((x) => x.toFixed(1))}`);
  assert.ok(g[3] < g[1] * 0.5, `far past capacity goodput collapses: ${g.map((x) => x.toFixed(1))}`);
  assert.ok(g[2] < g[1], 'and it falls as soon as the load passes capacity');
});

test('failures: a killed server fails requests and is named as what broke first; a partition makes clients time out; restore brings it back', async () => {
  const { simulator } = await load('sim.ts');
  const design = {
    parts: [
      { id: 'users', kind: 'client', target: 'lb', load: { type: 'constant', intervalUs: 10_000 }, timeoutUs: 100_000 },
      { id: 'lb', kind: 'lb', targets: ['a', 'b'], policy: 'round-robin' },
      { id: 'a', kind: 'server', workers: 4, serviceUs: { const: 2_000 } },
      { id: 'b', kind: 'server', workers: 4, serviceUs: { const: 2_000 } },
    ],
  };
  const s = simulator({ seed: 1, design });
  s.inject({ at: 5_000_000, kind: 'kill', part: 'b' });
  const rep = s.run({ until: 10_000_000 });
  assert.deepEqual(rep.firstFailure, { at: rep.firstFailure.at, part: 'b', reason: 'down' });
  assert.ok(rep.firstFailure.at >= 5_000_000);
  assert.ok(Math.abs(rep.errors - 250) <= 2, `half the requests after the kill fail: ${rep.errors}`);
  const p = simulator({ seed: 1, design });
  p.inject({ at: 2_000_000, kind: 'partition', a: 'users', b: 'lb' });
  p.inject({ at: 4_000_000, kind: 'restore', a: 'users', b: 'lb' });
  const rp = p.run({ until: 10_000_000 });
  assert.ok(rp.timeouts >= 195 && rp.timeouts <= 201, `two seconds cut off: ${rp.timeouts} timeouts`);
  assert.equal(rp.errors, 0);
});

test('a cache serves repeated keys; a replica serves stale reads during replication lag; round robin spreads evenly', async () => {
  const { simulator } = await load('sim.ts');
  const cached = simulator({
    seed: 2,
    design: {
      parts: [
        { id: 'users', kind: 'client', target: 'cache', load: { type: 'poisson', perSecond: 200 }, keys: { count: 50 } },
        { id: 'cache', kind: 'cache', capacity: 100, ttlUs: 1e12, lookupUs: { const: 100 }, origin: 'app' },
        { id: 'app', kind: 'server', workers: 8, serviceUs: { const: 5_000 } },
      ],
    },
  }).run({ until: 20_000_000 });
  // every key misses once (or a few times while its first fetch is still on the way), then hits
  assert.ok(cached.parts.cache.misses <= 60 && cached.parts.cache.hits > 3800, JSON.stringify(cached.parts.cache));
  const replicated = simulator({
    seed: 3,
    design: {
      parts: [
        { id: 'writers', kind: 'client', target: 'primary', load: { type: 'poisson', perSecond: 50 }, writeRatio: 1, keys: { count: 10 } },
        { id: 'readers', kind: 'client', target: 'replica', load: { type: 'poisson', perSecond: 200 }, keys: { count: 10 } },
        { id: 'primary', kind: 'db', role: 'primary', workers: 4, serviceUs: { const: 1_000 } },
        { id: 'replica', kind: 'db', role: 'replica', primary: 'primary', workers: 4, serviceUs: { const: 1_000 }, replicationLagUs: { const: 200_000 } },
      ],
    },
  }).run({ until: 20_000_000 });
  assert.ok(replicated.parts.replica.staleReads > 100, `stale reads: ${replicated.parts.replica.staleReads}`);
  const rr = simulator({
    seed: 4,
    design: {
      parts: [
        { id: 'users', kind: 'client', target: 'lb', load: { type: 'constant', intervalUs: 1_000 } },
        { id: 'lb', kind: 'lb', targets: ['a', 'b', 'c'], policy: 'round-robin' },
        ...['a', 'b', 'c'].map((id) => ({ id, kind: 'server', workers: 1, serviceUs: { const: 100 } })),
      ],
    },
  }).run({ until: 3_000_000 });
  const served = ['a', 'b', 'c'].map((id) => rr.parts[id].served);
  assert.ok(Math.max(...served) - Math.min(...served) <= 1, served.join(' '));
});

/** a Raft run with random submissions, crashes and partitions from a seed */
async function chaosRun(seed, extra = {}) {
  const { raft } = await load('raft.ts');
  const { rng } = await core('seed.ts');
  const R = rng(seed * 7919);
  const n = R.pick([3, 5]);
  const c = raft({ seed, nodes: n, loss: R.pick([0, 0.05, 0.2]), ...extra });
  for (let k = 0; k < 40; k++) c.act({ at: R.int(0, 10_000_000), kind: 'submit', command: `c${k}` });
  for (let k = 0; k < 6; k++) {
    const t = R.int(0, 9_000_000);
    const node = R.int(0, n - 1);
    if (R.pick(['kill', 'partition']) === 'kill') {
      c.act({ at: t, kind: 'kill', node });
      c.act({ at: t + R.int(100_000, 2_000_000), kind: 'restart', node });
    } else {
      const cut = R.int(1, n - 1);
      const all = [...Array(n).keys()];
      c.act({ at: t, kind: 'partition', groups: [all.slice(0, cut), all.slice(cut)] });
      c.act({ at: t + R.int(100_000, 2_000_000), kind: 'heal' });
    }
  }
  return c.run(12_000_000);
}

/** the harsher runs in which leaving out Figure 8's rule was found to lose a committed entry */
async function figure8Run(seed, breakRule) {
  const { raft } = await load('raft.ts');
  const { rng } = await core('seed.ts');
  const R = rng(seed * 104729);
  const c = raft({ seed, nodes: 5, loss: 0.1, breakRule });
  for (let k = 0; k < 120; k++) c.act({ at: R.int(0, 20_000_000), kind: 'submit', command: `c${k}` });
  for (let k = 0; k < 30; k++) {
    const t = R.int(0, 19_000_000);
    const node = R.int(0, 4);
    if (R.int(0, 1)) {
      c.act({ at: t, kind: 'kill', node });
      c.act({ at: t + R.int(50_000, 800_000), kind: 'restart', node });
    } else {
      const cut = R.int(1, 4);
      const all = [0, 1, 2, 3, 4];
      c.act({ at: t, kind: 'partition', groups: [all.slice(0, cut), all.slice(cut)] });
      c.act({ at: t + R.int(50_000, 800_000), kind: 'heal' });
    }
  }
  return c.run(22_000_000);
}

test('Raft: over 120 seeded runs with crashes, partitions and lost messages, every safety property holds and work is committed', { timeout: 300_000 }, async () => {
  let committed = 0;
  for (let seed = 1; seed <= 120; seed++) {
    const r = await chaosRun(seed);
    assert.deepEqual(r.violations, [], `seed ${seed}`);
    const terms = r.leaders.map((l) => l.term);
    assert.equal(new Set(terms).size, terms.length, 'one leader per term');
    committed += r.committed;
  }
  assert.ok(committed > 3000, `entries committed: ${committed}`);
});

test('Raft: the checker catches a broken rule — voting without the log check, and committing old-term entries (Figure 8)', { timeout: 300_000 }, async () => {
  let broken = 0;
  for (let seed = 1; seed <= 30; seed++) if ((await chaosRun(seed, { breakRule: 'vote-without-log-check' })).violations.length) broken++;
  assert.ok(broken >= 15, `runs that broke safety: ${broken} of 30`);
  for (const seed of [1051, 1754]) {
    const bad = await figure8Run(seed, 'commit-old-terms');
    assert.ok(bad.violations.length > 0, `seed ${seed}: committing an old-term entry by count loses it`);
    assert.deepEqual((await figure8Run(seed)).violations, [], `seed ${seed}: with the paper's rule, nothing is lost`);
  }
});

test('the engine: the same record gives the same events and report; events are registered and in time order', async () => {
  const { simEngine, SIM_VERSION } = await load('engine.ts');
  const { canonical } = await core('canonical.ts');
  const record = {
    engine: 'sim', engineVersion: SIM_VERSION, seed: 7, knobs: {},
    inputs: { kind: 'system', spanLimit: 50, design: { parts: [{ id: 'users', kind: 'client', target: 'app', load: { type: 'poisson', perSecond: 80 }, timeoutUs: 500_000 }, { id: 'app', kind: 'server', workers: 1, serviceUs: { exp: 10_000 } }] } },
    actions: [{ type: 'inject', failure: { at: 3_000_000, kind: 'slow', part: 'app', factor: 3 } }, { type: 'run', until: 6_000_000, sampleEveryUs: 500_000 }],
  };
  const a = simEngine();
  await a.start(record);
  const ev = a.events();
  const kinds = new Set(ev.map((e) => e.kind));
  for (const k of ['sim.span', 'sim.sample', 'sim.failure', 'sim.report']) assert.ok(kinds.has(k), k);
  assert.equal(ev.filter((e) => e.kind === 'sim.span').length, 50);
  const b = simEngine();
  assert.equal(canonical(await b.replay(record)), canonical(ev));
  const raftRecord = { engine: 'sim', engineVersion: SIM_VERSION, seed: 3, knobs: {}, inputs: { kind: 'raft', nodes: 3 }, actions: [{ type: 'raft', action: { at: 1_000_000, kind: 'submit', command: 'x' } }, { type: 'run', until: 2_000_000 }] };
  const c = simEngine();
  await c.start(raftRecord);
  const rk = new Set(c.events().map((e) => e.kind));
  for (const k of ['raft.role', 'raft.vote', 'raft.submit', 'raft.commit', 'raft.report']) assert.ok(rk.has(k), k);
});
