'use strict';
// Operating Systems, the rules under the live figures (client/src/motion/system/rules/): the engine in the browser and
// the Python one the notes were checked with agree on random processes, tasks and cores. The scheduler itself is held to
// schedlib by tests/os-scheduler-lab.test.js.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const load = (f) => import(pathToFileURL(path.join(root, 'client/src/motion/system', f)).href);

let seed = 11;
const rnd = (n) => (seed = (seed * 48271) % 2147483647) % n;
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const python = (cases) => {
  const py = spawnSync('python3', ['content/gate-notes/_checks/os/_system_vectors.py'], { cwd: root, input: JSON.stringify(cases), encoding: 'utf8', maxBuffer: 1e9 });
  assert.equal(py.status, 0, py.stderr);
  return JSON.parse(py.stdout);
};
/** Pieces of one kind next to each other are one piece. */
const joined = (list) => list.reduce((o, [a, b, n]) => {
  const l = o.at(-1);
  if (l && l[2] === n && l[1] === a) l[1] = b;
  else o.push([a, b, n]);
  return o;
}, []);
const bars = (ticks) => joined(ticks.map((k) => [k.t, k.t + 1, k.on ?? 'idle']));

test('queues with feedback', async () => {
  const { feedback } = await load('rules/levels.ts');
  const cases = many(200, () => ({ kind: 'feedback', jobs: many(1 + rnd(5), (i) => [`P${i}`, rnd(12), 1 + rnd(9)]), quanta: [1 + rnd(4), 1 + rnd(6), null], boost: rnd(2) ? 0 : 5 + rnd(8) }));
  python(cases).forEach((theirs, i) => {
    const c = cases[i];
    const ours = feedback(c.jobs.map(([name, arrival, need]) => ({ name, arrival, need })), c.quanta, c.boost);
    assert.deepEqual({ segments: bars(ours.ticks), ends: ours.ends, levels: ours.ticks.map((k) => (k.on ? k.level[k.on] : null)) }, theirs, JSON.stringify(c));
  });
});

test('aging', async () => {
  const { aging } = await load('rules/levels.ts');
  const cases = many(200, () => ({ kind: 'aging', jobs: many(1 + rnd(6), (i) => [`P${i}`, rnd(12), 1 + rnd(5), rnd(8)]), every: rnd(4), until: 25 }));
  python(cases).forEach((theirs, i) => {
    const c = cases[i];
    const ours = aging(c.jobs.map(([name, arrival, need, priority]) => ({ name, arrival, need, priority })), c.every, c.until);
    assert.deepEqual({ segments: bars(ours.ticks), ends: ours.ends, numbers: ours.ticks.map((k) => k.now) }, theirs, JSON.stringify(c));
  });
});

test('periodic tasks under RM and EDF, up to the first deadline missed', async () => {
  const { run, hyper } = await load('rules/realtime.ts');
  const cases = many(300, () => ({ kind: 'tasks', policy: rnd(2) ? 'rm' : 'edf', tasks: many(1 + rnd(3), (i) => { const p = [2, 3, 4, 5, 6, 8, 10, 12][rnd(8)]; return [`T${i}`, p, 1 + rnd(Math.max(1, Math.ceil(p / 2)))]; }) }));
  let met = 0;
  python(cases).forEach((theirs, i) => {
    const c = cases[i];
    const ts = c.tasks.map(([name, period, need]) => ({ name, period, need }));
    const { parts, missed } = run(ts, c.policy);
    const until = missed ? missed.at : hyper(ts);
    met += missed ? 0 : 1;
    assert.equal(hyper(ts), theirs.hyper);
    assert.deepEqual(missed && missed.at, theirs.missed && theirs.missed[0], JSON.stringify(c));
    if (missed) assert.ok(theirs.missed[1].includes(`${missed.task}.${missed.job}`), JSON.stringify(c));
    assert.deepEqual(joined(parts.map((p) => [p.from, p.to, p.task ?? 'idle'])), joined(theirs.segments.filter(([a]) => a < until).map(([a, b, n]) => [a, Math.min(b, until), n])), JSON.stringify(c));
  });
  assert.ok(met > 50 && met < 250, `${met} of 300 sets met every deadline: both cases must be tried`);
});

test('one list on several cores', async () => {
  const { assign, floor } = await load('rules/cores.ts');
  const cases = many(200, () => ({ kind: 'cores', jobs: many(1 + rnd(8), (i) => [`J${i}`, 1 + rnd(12)]), cores: 1 + rnd(4), order: ['list', 'lpt', 'spt'][rnd(3)] }));
  python(cases).forEach((theirs, i) => {
    const c = cases[i];
    const jobs = c.jobs.map(([name, need]) => ({ name, need }));
    const got = assign(jobs, c.cores, c.order);
    assert.deepEqual(many(c.cores, (k) => got.filter((g) => g.core === k).map((g) => [g.from, g.to, g.name])), theirs.cores, JSON.stringify(c));
    assert.ok(Math.max(...got.map((g) => g.to)) >= floor(jobs, c.cores));
  });
});

test('the table of a figure says what the schedule says, and a wrong line is explained', async () => {
  const { views } = await load('views/sched.ts');
  const d = { policies: ['fcfs'], programs: [{ name: 'x', lines: ['P1 0 5', 'P2 1 3', 'P3 2 8', 'P4 4 2'] }] };
  const last = views.run.make(d, { jobs: d.programs[0].lines.join('\n') }).panels.at(-1);
  assert.deepEqual(last.find((p) => p.id === 'sums').rows.at(-1).cells, ['Mean', '', '', '', '10', '5.5', '5.5']);
  for (const [jobs, say] of [['', /one line/], ['P1 0', /arrival and the CPU time/], ['P1 0 x', /whole numbers/], ['P1 0 5 3', /arrival and the CPU time/], ['Long 0 5', /too long/], ['P1 0 5\nP1 0 5', /twice/], ['P1 0 3,2', /CPU/], ['P1 0 90', /room for 40/]]) assert.throws(() => views.run.make(d, { jobs }), say);
});
