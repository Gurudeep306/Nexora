'use strict';
// Operating Systems, the rules under the live figures (client/src/motion/system/rules/): the engine in the browser and
// the Python one the notes were checked with agree on random processes, tasks and cores. The scheduler itself is held to
// schedlib by tests/os-scheduler-lab.test.js.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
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

const pick = (list) => list[rnd(list.length)];
test('threads: every way to end, and how many orders end so', async () => {
  const { readProgram, results } = await load('rules/threads.ts');
  const st = ['x = x + 1', 'x = x * 2', 'x = 3', 'y = x', 'x = y', 'y = y - 1', 'x = x + x', 'c = x + 1', 'x = c', 'print A', 'print B'];
  const locked = () => [pick(['P(S)', 'P(T)', 'V(S)']), pick(st), pick(['V(S)', 'V(T)'])].join('; ');
  const cases = many(300, (i) => ({ kind: 'orders', cut: i % 2 === 0, text: [`start x = ${rnd(3)}, y = ${rnd(3)}, S = ${rnd(2)}, T = 1`, ...many(2 + (i % 4 === 3 ? 1 : 0), (k) => `${'ABC'[k]}: ${i % 4 > 1 ? locked() : many(1 + rnd(2), () => pick(st)).join('; ')}`)].join('\n') }));
  // A start value nobody uses is refused, so it is left out.
  for (const c of cases) c.text = c.text.replace(/^start (.*)$/m, (_, l) => { const on = l.split(', ').filter((x) => new RegExp(`\\b${x[0]}\\b`).test(c.text.slice(c.text.indexOf('\n')))); return on.length ? `start ${on.join(', ')}` : ''; });
  let ends = 0;
  python(cases).forEach((theirs, i) => {
    const c = cases[i];
    const p = readProgram(c.text, c.cut);
    const shared = p.vars.filter((v) => v.own === undefined).map((v) => v.name).sort();
    const ours = results(p, (s, stuck) => [...shared.map((v) => `${v}=${s.val[v]}`), s.out, stuck ? 'stuck' : ''].join(' ').trim());
    ends += ours.length;
    assert.deepEqual(Object.fromEntries(ours.map((r) => [r.text, Number(r.orders)]).sort()), Object.fromEntries(Object.entries(theirs).sort()), c.text);
  });
  assert.ok(ends > 400, `only ${ends} ways to end in all`);
});

test('locks: the three demands on a critical section, on known locks and on scrambled ones', async () => {
  const { readProgram, checkAll } = await load('rules/threads.ts');
  const lock = (i) => {
    const [me, you] = [i, 1 - i];
    const enter = [`flag[${me}] = 1`, `turn = ${you}`, `turn = ${me}`, `while (flag[${you}])`, `while (flag[${you}] && turn == ${you})`, `while (turn != ${me})`, 'while (TestAndSet(lock))', 'P(S)'];
    const leave = [`flag[${me}] = 0`, `turn = ${you}`, 'lock = 0', 'V(S)'];
    return [enter, leave];
  };
  const cases = many(260, () => {
    const [n, m] = [1 + rnd(3), 1 + rnd(2)];
    const [e, l] = [many(n, () => rnd(8)), many(m, () => rnd(4))];
    const body = (i) => [...e.map((k) => lock(i)[0][k]), 'critical section', ...l.map((k) => lock(i)[1][k]), 'remainder section', 'repeat'].join('; ');
    return { kind: 'demands', text: `${e.includes(7) || l.includes(3) ? 'start S = 1\n' : ''}P0: ${body(0)}\nP1: ${body(1)}` };
    // A semaphore raised more often than it is lowered grows for ever.
  }).filter((c) => (c.text.match(/V\(S\)/g) ?? []).length <= (c.text.match(/P\(S\)/g) ?? []).length);
  const seen = {};
  python(cases).forEach((theirs, i) => {
    const got = checkAll(readProgram(cases[i].text));
    const ours = { states: got.states, two: !!got.two, stuck: !!got.stuck, passed: !!got.passed, wrong: !!got.wrong };
    for (const [k, v] of Object.entries(ours)) if (k !== 'states') seen[`${k} ${v}`] = (seen[`${k} ${v}`] ?? 0) + 1;
    assert.deepEqual(ours, theirs, cases[i].text);
  });
  for (const k of ['two true', 'two false', 'stuck true', 'stuck false', 'passed true', 'passed false']) assert.ok(seen[k] > 15, `${k}: ${seen[k]}`);
});

test('arrows between statements: which are needed, and how many orders are left', async () => {
  const { readArrows, orders } = await load('rules/arrows.ts');
  const cases = many(250, () => {
    const n = 3 + rnd(5);
    const all = new Set(many(2 + rnd(9), () => { const [a, b] = [rnd(n), rnd(n)]; return rnd(12) ? [Math.min(a, b), Math.max(a, b)] : [a, b]; }).filter(([a, b]) => a !== b).map((e) => e.join()));
    return { kind: 'arrows', edges: [...all].map((e) => e.split(',').map((x) => `S${x}`)) };
  }).filter((c) => c.edges.length);
  let round = 0;
  python(cases).forEach((theirs, i) => {
    const text = cases[i].edges.map((e) => e.join(' -> ')).join('\n');
    if (!theirs) { round++; assert.throws(() => readArrows(text), /circle/, text); return; }
    const g = readArrows(text);
    assert.deepEqual({ needed: g.arrows.filter((_, k) => !g.spare[k]).map(([a, b]) => [g.names[a], g.names[b]]).sort(), orders: orders(g) }, theirs, text);
  });
  assert.ok(round > 3, 'no case with a circle was tried');
});

test('philosophers: which rules can end in a deadlock, and how many can eat', async () => {
  const { program, look } = await load('sync/diners.ts');
  const { play, canMove } = await load('rules/threads.ts');
  const text = (p) => [`start ${p.sems.map((s) => `${s.name} = ${s.start}`).join(', ')}`, ...p.threads.map((t) => `${t.name}: ${t.lines.map((l) => l.text).join('; ')}; repeat`)].join('\n');
  const cases = ['left', 'turned', 'fewer', 'both'].flatMap((rule) => [3, 4].map((n) => ({ rule, n })));
  python(cases.map((c) => ({ kind: 'demands', text: text(program(c.rule, c.n)) }))).forEach((theirs, i) => {
    const { rule, n } = cases[i];
    const ours = look(rule, n);
    assert.equal(ours.states, theirs.states, `${rule} ${n}`);
    assert.equal(!!ours.dead, theirs.stuck, `${rule} ${n}`);
    assert.equal(ours.most, Math.floor(n / 2));
  });
  const five = look('left', 5);
  assert.ok(!program('left', 5).threads.some((_, i) => canMove(program('left', 5), play(program('left', 5), five.dead).at(-1).s, i)));
  assert.equal(five.most, 2);
  for (const rule of ['turned', 'fewer', 'both']) assert.equal(look(rule, 5).dead, null);
});

test('a program that cannot be read is refused in a plain sentence', async () => {
  const { readProgram, checkAll } = await load('rules/threads.ts');
  for (const [t, say] of [['x = 1', /name and a colon/], ['A: x = 1', /2 to 3 threads/], ['A: x = 1\nA: x = 2', /Two threads/], ['A: go\nB: x = 1', /not known here/], ['A: x = (1\nB: x = 1', /cannot be read/], ['A: x = 1 / 2\nB: x = 1', /sign/], ['start S = -1\nA: P(S)\nB: V(S)', /below 0/], ['A: P(S); S = 2\nB: V(S)', /only P\(S\)/], ['start q = 1\nA: x = 1\nB: x = 2', /no thread uses it/], ['A: repeat; x = 1\nB: x = 2', /last line/]]) assert.throws(() => readProgram(t), say, t);
  assert.throws(() => readProgram('A: x = x + y\nB: y = x', true), /two shared variables/);
  assert.throws(() => checkAll(readProgram('A: V(S); repeat\nB: P(S); repeat')), /more states/);
});

test('page replacement under every rule', async () => {
  const { run } = await load('rules/pages.ts');
  const rules = ['fifo', 'lru', 'opt', 'clock', 'enh', 'lfu', 'mfu', 'mru', 'lifo'];
  const cases = many(900, (i) => {
    const kinds = 3 + rnd(5);
    const refs = many(6 + rnd(18), () => rnd(kinds));
    return { kind: 'replace', refs, n: 1 + rnd(5), rule: rules[i % 9], dirty: many(kinds, (p) => p).filter(() => rnd(2)) };
  });
  python(cases).forEach((theirs, i) => {
    const c = cases[i];
    const ours = run(c.refs.map((page) => ({ page, write: c.dirty.includes(page) })), c.n, c.rule).seen;
    assert.deepEqual(ours.map((s) => [s.hit, s.victim ?? null, s.frames.map((f) => f.page)]), theirs, JSON.stringify(c));
  });
});

test('working sets, copy on write and thrashing', async () => {
  const [{ sets }, { start, fork, write }, { simulate, LONG }] = await Promise.all(['rules/window.ts', 'rules/cow.ts', 'rules/crowd.ts'].map(load));
  const windows = many(150, () => ({ kind: 'window', refs: many(4 + rnd(16), () => rnd(6)), size: 1 + rnd(8) }));
  python(windows).forEach((theirs, i) => assert.deepEqual(sets(windows[i].refs, windows[i].size).map((g) => [g.set, g.fault]), theirs));
  const forks = many(150, () => { const n = 1 + rnd(5); return { kind: 'cow', n, moves: many(1 + rnd(9), () => [rnd(2) ? 'p' : 'c', rnd(n)]) }; });
  python(forks).forEach((theirs, i) => {
    let s = fork(start(forks[i].n));
    const said = forks[i].moves.map(([who, page]) => { const r = write(s, who, page); s = r.now; return r.what; });
    assert.deepEqual({ said, p: s.p.map((e) => e.frame), c: s.c.map((e) => e.frame), frames: s.frames.length }, theirs, JSON.stringify(forks[i]));
  });
  const crowds = [4, 7, 8, 12].flatMap((w) => many(12, (k) => ({ kind: 'crowd', n: k + 1, frames: 48, w })));
  python(crowds).forEach((theirs, i) => {
    const r = simulate(crowds[i].n, 48, crowds[i].w);
    assert.deepEqual([r.share, Math.round(r.busy * LONG), Math.round(r.disk * LONG), r.faults], theirs, JSON.stringify(crowds[i]));
  });
});

test('holes in memory under every rule, with and without compaction', async () => {
  const { run, holes } = await load('rules/holes.ts');
  const rules = ['first', 'best', 'worst', 'next'];
  const cases = many(800, (i) => {
    const events = [];
    const here = [];
    for (let k = 0; k < 12; k++) {
      if (here.length > 1 && rnd(3) === 0) events.push([here.splice(rnd(here.length), 1)[0], null]);
      else { const name = String.fromCharCode(65 + k); here.push(name); events.push([name, 40 + rnd(30) * 10]); }
    }
    return { kind: 'holes', events, total: 1000, rule: rules[i % 4], pack: i % 8 > 3 };
  });
  let packed = 0;
  python(cases).forEach((theirs, i) => {
    const c = cases[i];
    const { seen } = run(c.events.map(([name, size]) => ({ name, size: size ?? undefined })), c.total, c.rule, { pack: c.pack });
    packed += seen.filter((m) => m.packed).length;
    const ours = seen.map((m) => { const h = holes(m.after, c.total).map((x) => x.size); return { blocks: m.after.map((b) => [b.name, b.at, b.size]), free: h.reduce((a, b) => a + b, 0), largest: Math.max(0, ...h) }; });
    assert.deepEqual(ours, theirs, JSON.stringify(c));
  });
  assert.ok(packed > 50, 'compaction was hardly tried');
});

test('the TLB, page tables in levels, and tables that are searched', async () => {
  const [tlb, { tables, search }] = await Promise.all(['rules/tlb.ts', 'rules/tables.ts'].map(load));
  const runs = many(400, (i) => ({ kind: 'tlb', touches: many(4 + rnd(20), () => ['ABC'[rnd(3)], rnd(6)]), n: 1 + rnd(6), marked: i % 2 === 1 }));
  python(runs).forEach((theirs, i) => {
    const c = runs[i];
    const ours = tlb.run(c.touches.map(([who, page]) => ({ who, page })), c.n, c.marked);
    assert.deepEqual(ours.map((s) => [s.hit, s.lines.filter(Boolean).map((l) => [l.who, l.page]).sort()]), theirs, JSON.stringify(c));
  });
  const cuts = many(300, (i) => ({ kind: 'tables', pages: [...new Set(many(1 + rnd(9), () => rnd(64)))], bits: [[6], [3, 3], [2, 2, 2]][i % 3] }));
  python(cuts).forEach((theirs, i) => assert.deepEqual(tables(cuts[i].pages, cuts[i].bits).map((t) => t.length), theirs, JSON.stringify(cuts[i])));
  const looks = many(400, (i) => {
    const frames = [...new Set(many(8, () => `${'ABC'[rnd(3)]}${rnd(10)}`))].map((t) => [t[0], Number(t[1])]);
    const [who, page] = rnd(4) ? frames[rnd(frames.length)] : ['D', rnd(10)];
    return { kind: 'search', frames, who, page, buckets: i % 2 ? 4 : 0 };
  });
  python(looks).forEach(([reads, frame], i) => {
    const c = looks[i];
    const ours = search(c.frames.map(([who, page]) => ({ who, page })), c.who, c.page, c.buckets || undefined);
    assert.deepEqual([ours.found === undefined ? null : ours.reads.length, ours.found ?? null], [reads, frame], JSON.stringify(c));
  });
});

test('an address through segments, through a page table, and how long it takes', async () => {
  const [{ segments }, { pages }, { emat }] = await Promise.all(['address/segments.ts', 'address/pages.ts', 'address/average.ts'].map(load));
  const figure = (n) => JSON.parse(fs.readFileSync(path.join(root, `content/gate-notes/os/machines/os-05-${n}.json`), 'utf8')).data;
  const parts = figure('segments');
  const paged = figure('pages');
  const result = (l) => l.frames.at(-1).note.result ?? '';
  const segs = many(300, () => ({ kind: 'segment', table: parts.segments.map((s) => [s.base, s.limit, s.rights]), s: rnd(5), d: rnd(42) * 50, how: 'rwx'[rnd(3)] }));
  python(segs).forEach((theirs, i) => {
    const { s, d, how } = segs[i];
    assert.match(result(segments(parts, { s: String(s), d: String(d), how })), theirs === null ? /^A trap/ : new RegExp(`lies at ${theirs}$`), JSON.stringify(segs[i]));
  });
  const adds = many(300, () => { const p = 8 + rnd(5); return { kind: 'page', address: rnd(2) ? rnd(65536) : rnd(2 ** p * 8), size: 2 ** p, frames: paged.frames, p }; });
  python(adds).forEach((theirs, i) => {
    const c = adds[i];
    assert.match(result(pages(paged, { p: String(c.p), va: String(c.address) })), theirs === null ? /^A trap/ : new RegExp(`^${c.address} lies at ${theirs}$`), JSON.stringify(c));
  });
  const means = many(100, () => ({ kind: 'emat', tlb: 1 + rnd(40), memory: 50 + rnd(200), hit: rnd(101), levels: 1 + rnd(4) }));
  python(means).forEach((theirs, i) => assert.ok(Math.abs(emat(means[i], means[i].hit, means[i].levels) - theirs) < 1e-6, JSON.stringify(means[i])));
});

test('who holds and who waits, under four rules', async () => {
  const g = await load('rules/grants.ts');
  const rules = ['wait', 'claims', 'wait-die', 'wound-wait'];
  const cases = many(1200, (i) => {
    const rule = rules[i % 4];
    const n = 3 + rnd(2);
    const kinds = many(2 + rnd(2), () => (rule === 'wait' ? 1 + rnd(2) : 1));
    const claims = many(n, () => { const some = many(kinds.length, (k) => k).filter(() => rule !== 'claims' || rnd(3)); return some.length ? some : [0]; });
    return { kind: 'grants', n, kinds, claims, rule, moves: many(14, () => [rnd(n), rnd(8) ? rnd(kinds.length) : null]) };
  });
  const seen = new Set();
  let harmless = 0;
  python(cases).forEach((theirs, i) => {
    const c = cases[i];
    let s = g.start(c.n, c.kinds);
    c.moves.forEach(([p, k], j) => {
      if (theirs[j] === null) return;
      const r = k === null ? g.end(s, p, c.rule, c.claims) : g.ask(s, p, k, c.rule, c.claims);
      s = r.s;
      const ring = !!g.circle(g.waits(s));
      const { stuck } = g.reduce(s);
      seen.add(r.told.what);
      harmless += Number(ring && !stuck.length);
      assert.deepEqual([r.told.what, { has: s.hold.map((h) => h.flatMap((m, x) => many(m, () => x))), stuck, ring }], theirs[j], `${JSON.stringify(c)} move ${j}`);
      // What the three rules promise, and what one piece of each kind means.
      if (c.rule !== 'wait') assert.ok(!stuck.length, `${c.rule}: ${JSON.stringify(c)}`);
      if (c.kinds.every((m) => m === 1)) assert.equal(ring, stuck.length > 0);
    });
  });
  assert.equal(seen.size, 6);
  assert.ok(harmless > 5, 'a circle without a deadlock was hardly tried');
});

test('the banker on random tables, and how many pieces are always enough', async () => {
  const { walk, verdict, readBank } = await load('rules/banker.ts');
  const { deal } = await load('deadlock/enough.ts');
  const cases = many(600, () => {
    const kinds = 1 + rnd(3);
    const has = many(2 + rnd(4), () => many(kinds, () => rnd(4)));
    const most = has.map((h) => h.map((x) => x + rnd(5)));
    return { kind: 'bank', free: many(kinds, () => rnd(5)), has, most, who: rnd(has.length), asks: many(kinds, () => rnd(3)) };
  });
  const stage = { 'more than it said': 'need', 'not there': 'available', unsafe: 'unsafe', granted: 'granted' };
  const seen = new Set();
  python(cases).forEach((theirs, i) => {
    const c = cases[i];
    const b = readBank([`free: ${c.free.join(' ')}`, ...c.has.map((h, p) => `P${p}: ${h.join(' ')} / ${c.most[p].join(' ')}`), `P${c.who} asks ${c.asks.join(' ')}`].join('\n'));
    const w = walk({ free: b.free, who: b.who });
    const says = verdict(b);
    seen.add(says);
    assert.deepEqual({ safe: !w.stuck.length, order: w.order.map((p) => `P${p}`), request: stage[says] }, theirs, JSON.stringify(c));
  });
  assert.equal(seen.size, 4);
  const sizes = many(30, (i) => ({ kind: 'enough', n: 1 + (i % 6), k: 1 + Math.floor(i / 6) }));
  python(sizes).forEach((least, i) => {
    const { n, k } = sizes[i];
    if (n < 2) return;
    for (let m = 1; m <= 26; m++) assert.equal(deal(n, k, m).free > 0, m >= least, `${n} ${k} ${m}`);
  });
  for (const [t, say] of [['P0: 1 / 2\nP1: 1 / 2', /what is free/], ['free: 1\nP0: 1 / 2', /2 to 6/], ['free: 1\nP0: 3 / 2\nP1: 1 / 1', /more than it said/], ['free: 1 1\nP0: 1 / 2\nP1: 1 / 1', /2 numbers/], ['free: x\nP0: 1 / 2', /whole numbers/], ['free: 1\nP0: 1 / 2\nP1: 1 / 1\nP7 asks 1', /no line/]]) assert.throws(() => readBank(t), say, t);
});

/** A random program with forks, as a tree for the second engine and as C for the figure. */
function program(deep = 0) {
  const vars = ['x', 'y'];
  const num = () => (rnd(2) ? rnd(4) : vars[rnd(2)]);
  const calc = () => (rnd(3) ? num() : [['+', '-'][rnd(2)], num(), num()]);
  const test = (d = 0) => {
    const k = rnd(d ? 4 : 6);
    if (k < 2) return 'fork';
    if (k === 2) return ['==', ['%', vars[rnd(2)], 2], 0];
    if (k === 3) return ['<', num(), num()];
    return k === 4 ? [['&&', '||'][rnd(2)], test(1), test(1)] : ['!', test(1)];
  };
  const one = (d) => {
    const k = rnd(d > 1 ? 5 : 9);
    if (k < 1) return ['fork'];
    if (k < 3) return rnd(2) ? ['print', calc(), null] : ['print', null, ['a', 'b'][rnd(2)]];
    if (k === 3) return ['set', vars[rnd(2)], calc()];
    if (k === 4) return rnd(3) ? ['wait'] : ['exit'];
    if (k < 8) return ['if', test(), block(d + 1), rnd(2) ? block(d + 1) : ['all', []]];
    return ['for', `i${d}`, 1 + rnd(2), block(d + 1)];
  };
  const block = (d) => ['all', many(1 + rnd(d ? 2 : 4), () => one(d))];
  return block(deep);
}
const inC = (e) => (Array.isArray(e) ? (e[0] === '!' ? `!(${inC(e[1])})` : `(${inC(e[1])} ${e[0]} ${inC(e[2])})`) : e === 'fork' ? 'fork()' : String(e));
function cOf(s) {
  switch (s[0]) {
    case 'all': return `{ ${s[1].map(cOf).join(' ')} }`;
    case 'fork': return 'fork();';
    case 'print': return s[1] === null ? `printf("${s[2]}\\n");` : `printf("%d\\n", ${inC(s[1])});`;
    case 'set': return `${s[1]} = ${inC(s[2])};`;
    case 'wait': return 'wait(NULL);';
    case 'exit': return 'exit(0);';
    case 'if': return `if (${inC(s[1])}) ${cOf(s[2])}${s[3][1].length ? ` else ${cOf(s[3])}` : ''}`;
    default: return `for (${s[1]} = 0; ${s[1]} < ${s[2]}; ${s[1]}++) ${cOf(s[3])}`;
  }
}

test('fork: random programs make the same processes and print the same, in any order', async () => {
  const f = await load('rules/fork.ts');
  const cases = many(700, () => ({ kind: 'fork', vars: ['x', 'y'], program: program() }));
  let big = 0;
  python(cases).forEach((theirs, n) => {
    if (theirs.processes > 60) return;
    const text = `int x, y, i0, i1, i2;\n${cOf(cases[n].program)}`;
    const code = f.readC(text);
    big += Number(theirs.processes > 3);
    const say = (w) => ({ processes: w.procs.length, printed: w.out.map((o) => o.text).sort() });
    let w = f.begin(code);
    while (!f.over(w)) w = f.round(code, w, 100).w;
    assert.deepEqual(say(w), theirs, text);
    // One at a time, in a random order: other numbers for the processes, the same result.
    w = f.begin(code);
    while (!f.over(w)) { const can = w.procs.filter((p) => p.st === 'run'); w = f.move(code, w, can[rnd(can.length)].id, 100).w; }
    assert.deepEqual(say(w), theirs, text);
    assert.ok(w.procs.every((p) => p.st === 'gone'), `somebody is left over: ${text}`);
  });
  assert.ok(big > 150, 'too few programs with a family');
  const run = (text) => { const c = f.readC(text); let w = f.begin(c); const seen = [w]; while (!f.over(w)) { w = f.round(c, w, 40).w; seen.push(w); } return { w, seen }; };
  // wait: a zombie is fetched, a sleeper is woken, an orphan goes to process 1.
  assert.equal(run('int s;\nif (fork() == 0) exit(42);\nwait(&s);\nprintf("%d", WEXITSTATUS(s));').w.out[0].text, '42');
  assert.ok(run('if (fork() == 0) exit(0);\nprintf("a");\nprintf("b");').seen.some((w) => w.procs[1]?.st === 'zombie'));
  assert.ok(run('if (fork() == 0) { printf("a"); printf("b"); printf("%d", getppid()); }').w.out.some((o) => o.text === '1'));
  assert.deepEqual(run('if (fork() == 0) { execlp("ls", "ls", NULL); printf("never"); }\nwait(NULL);\nprintf("done");').w.out.map((o) => o.text), ['done']);
  // GATE 2019 and 2026: only some turns fork; the parent leaves the loop.
  assert.equal(f.total(f.readC('int i;\nfor (i = 0; i < 10; i++)\n  if (i % 2 == 0) fork();')), 32);
  assert.equal(run('int i;\nfor (i = 0; i < 3; i++) {\n  if (fork() == 0) continue;\n  break;\n}\nprintf("H");').w.out.length, 4);
  for (const [t, say] of [['', /few lines/], ['fork()', /“;” is missing/], ['x = 3;', /before it has a value/], ['foo();', /not known here/], ['while (1) ;', /for ever/], ['printf("%s", 3);', /Only %d/], ['if (fork() == 0) {', /never closed/], ['break;', /outside/]]) assert.throws(() => f.begin(f.readC(t)), say, t);
});

test('the kernel, the states, the memory of a process', async () => {
  const k = await load('rules/kernel.ts');
  const rows = many(300, () => { let s = k.start(); const events = []; for (let i = 0; i < 12; i++) { const e = k.EVENTS[rnd(8)].id; if (k.can(s, e)) { events.push(e); s = k.after(s, e); } } return { kind: 'modes', events, mine: [s.on, s.other, s.flips, s.switches] }; });
  python(rows).forEach((r, i) => assert.deepEqual(rows[i].mine, r, rows[i].events.join()));

  const st = await load('rules/states.ts');
  for (const seven of [false, true]) {
    const all = seven ? st.SEVEN : st.FIVE;
    const pairs = all.flatMap((a) => all.filter((b) => b !== a).map((b) => [a, b]));
    const [ok] = python([{ kind: 'moves', seven, pairs }]);
    assert.deepEqual(pairs.map(([a, b]) => !!st.move(a, b, seven)), ok);
    assert.equal(ok.filter(Boolean).length, seven ? 11 : 6);
    pairs.forEach(([a, b], i) => { if (!ok[i]) assert.ok(st.never(a, b).length > 20); });
  }

  const m = await load('rules/image.ts');
  const lives = many(300, () => ({ kind: 'image', moves: many(24, () => ['c', 'c', 'r', 'm', 'm', 'm', String(1 + rnd(9))][rnd(7)]) }));
  python(lives).forEach((theirs, i) => {
    let x = m.start();
    lives[i].moves.forEach((a, j) => {
      x = (a === 'c' ? m.call(x) : a === 'r' ? m.back(x) : a === 'm' ? m.malloc(x) : m.free(x, Number(a))).m;
      assert.deepEqual([x.top, x.heap, x.blocks.filter((b) => !b.free).map((b) => b.id)], theirs[j], lives[i].moves.slice(0, j + 1).join(''));
    });
  });
});

test('jobs in memory, threads on cores, a pipe', async () => {
  const d = await load('rules/degree.ts');
  const work = (n, most) => many(n, (i) => ({ name: `T${i}`, bursts: many([1, 3, 5][rnd(3)], () => 1 + rnd(most)) }));
  const plans = many(400, () => { const jobs = work(1 + rnd(4), 30); return { kind: 'degree', jobs: jobs.map((j) => [j.name, j.bursts]), n: 1 + rnd(jobs.length), own: jobs }; });
  const ends = (p) => Object.fromEntries(Object.entries(p.lives).map(([n, l]) => [n, l.at(-1).to]));
  python(plans).forEach((theirs, i) => { const p = d.run(plans[i].own, plans[i].n); assert.deepEqual([p.end, p.busy, ends(p)], theirs, JSON.stringify(plans[i])); });

  const l = await load('rules/lwp.ts');
  const maps = many(500, () => { const own = work(1 + rnd(4), 6); return { kind: 'lwp', threads: own.map((j) => [j.name, j.bursts]), k: 1 + rnd(own.length), cores: 1 + rnd(4), own }; });
  python(maps).forEach((theirs, i) => {
    const p = l.run(maps[i].own, maps[i].k, maps[i].cores);
    assert.deepEqual(ends(p), theirs, JSON.stringify(maps[i]));
    for (let t = 0; t < p.end; t++) assert.ok(Object.values(p.lives).filter((x) => x.some((s) => s.kind === 'run' && s.from <= t && t < s.to)).length <= Math.min(maps[i].k, maps[i].cores));
  });

  const p = await load('rules/pipe.ts');
  const tubes = many(125, (i) => ({ kind: 'pipe', room: 1 + (i % 5), make: 1 + (Math.floor(i / 5) % 5), use: 1 + Math.floor(i / 25) }));
  python(tubes).forEach((theirs, i) => {
    const { room, make, use } = tubes[i];
    const at = (all, what) => all.filter((e) => e.what === what).map((e) => e.t);
    const all = p.run(room, make, use, 'close');
    assert.deepEqual({ in: at(all, 'write'), out: at(all, 'read'), eof: at(all, 'eof')[0] }, theirs, JSON.stringify(tubes[i]));
    assert.equal(p.run(room, make, use, 'forget').at(-1).what, 'hang');
    const early = p.run(room, make, use, 'leave');
    assert.equal(early.at(-1).what, at(early, 'write').length === 6 ? 'left' : 'broken');
  });
});

test('files: descriptors and names, the blocks of a file, the inode', async () => {
  const o = await load('rules/open.ts');
  const a = await load('rules/alloc.ts');
  const n = await load('rules/inode.ts');
  const opens = many(600, () => {
    let s = o.start(); let moves = ''; const log = [];
    for (let i = 0; i < 14; i++) {
      const m = o.MOVES[rnd(o.MOVES.length)];
      if (o.not(s, m)) continue;
      const r = o.move(s, m);
      s = r.s; moves += m;
      if (r.failed) log.push('fail');
      if (r.got !== undefined) log.push(r.got);
    }
    return { kind: 'open', moves, mine: { open: s.entries.map((e) => [e.at, e.refs]).sort((x, y) => x[0] - y[0] || x[1] - y[1]), names: s.names, gone: s.gone, log } };
  });
  python(opens).forEach((theirs, i) => assert.deepEqual(opens[i].mine, theirs, opens[i].moves));
  const places = (way) => { if (way === 'row') { const at = rnd(20); return many(1 + rnd(9), (i) => at + i); } const all = many(30, (i) => i); return many(1 + rnd(9), () => all.splice(rnd(all.length), 1)[0]); };
  const files = many(600, (i) => {
    const way = ['row', 'linked', 'fat', 'index'][i % 4];
    const c = { kind: 'alloc', way, places: places(way), list: 30, free: 31, add: !!rnd(2) };
    c.k = c.add ? 1 + rnd(c.places.length) : rnd(c.places.length);
    if (!c.add) return { ...c, mine: a.read(way, c.places, c.k, 30).length };
    const r = a.insert(way, c.places, c.k, 30, 31);
    return { ...c, trips: r.trips, after: r.places, mine: { same: true, count: r.trips.length } };
  });
  python(files).forEach((theirs, i) => assert.deepEqual(files[i].mine, theirs, JSON.stringify(files[i])));
  const nodes = many(500, () => {
    const s = { block: [512, 1024, 2048, 4096][rnd(4)], address: [4, 8][rnd(2)], direct: 1 + rnd(15) };
    const k = rnd([20, 1000, 1000000, 90000000][rnd(4)]);
    const w = n.way(s, k);
    return { kind: 'inode', ...s, k, mine: w && { trips: w.level + 1, lines: w.lines, most: n.most(s) } };
  });
  python(nodes).forEach((theirs, i) => assert.deepEqual(nodes[i].mine, theirs, JSON.stringify(nodes[i])));
});

test('disks and devices: the arm, waiting, RAID, a power failure; and who may do what', async () => {
  const { RULES, path: way, total } = await load('rules/arm.ts');
  const { run } = await load('rules/device.ts');
  const r = await load('rules/raid.ts');
  const { after, judge, PLAN, restart } = await load('rules/crash.ts');
  const { ask, clear } = await load('rules/rights.ts');
  const arms = many(900, (i) => {
    const last = rnd(2) ? 99 : 199;
    const head = rnd(last + 1);
    // A request under the head is served at once by our rule; the notes' engine leaves it for the way back when the arm goes down.
    const queue = [...new Set(many(1 + rnd(10), () => rnd(last + 1)))].filter((x) => x !== head);
    if (!queue.length) queue.push(head ? 0 : 1);
    const c = { kind: 'arm', rule: RULES[i % 6].id, head, queue, last, up: !!rnd(2) };
    const stops = way(c.rule, head, queue, last, c.up);
    return { ...c, mine: [stops.filter((s) => s.why === 'serve').map((s) => s.at), total(head, stops)] };
  });
  python(arms).forEach((theirs, i) => assert.deepEqual(arms[i].mine, theirs, JSON.stringify(arms[i])));
  assert.deepEqual(way('look', 50, [60, 50, 40], 99, false).map((s) => s.at), [50, 40, 60]);
  const waits = many(300, (i) => { const c = { kind: 'device', how: ['poll', 'call', 'dma'][i % 3], n: 2 + rnd(7), d: 2 + rnd(11), h: 1 + rnd(6) }; const p = run(c.how, c.n, c.d, c.h); return { ...c, mine: [p.end, p.spent] }; });
  python(waits).forEach((theirs, i) => assert.deepEqual(waits[i].mine, theirs, JSON.stringify(waits[i])));
  const sets = many(80, (i) => {
    const level = ['0', '10', '4', '5', '6'][i % 5];
    const cells = r.layout(level);
    const bytes = many(16, () => rnd(256));
    const dead = [...new Set(many(rnd(4), () => rnd(4)))];
    return { kind: 'raid', level, bytes, dead, mine: r.known(cells, r.fill(cells, bytes), dead) };
  });
  python(sets).forEach((theirs, i) => assert.deepEqual(sets[i].mine, theirs, JSON.stringify(sets[i])));
  const fails = Object.keys(PLAN).flatMap((mode) => many(PLAN[mode].length + 1, (k) => ({ kind: 'crash', mode, k, mine: judge(restart(mode, after(mode, k)).home) })));
  python(fails).forEach((theirs, i) => assert.equal(fails[i].mine, theirs, JSON.stringify(fails[i])));
  const asks = many(400, () => {
    const objects = ['a', 'b', 'c'];
    const rights = Object.fromEntries(['u', 'v', 'w', 'x'].map((u) => [u, Object.fromEntries(objects.filter(() => rnd(2)).map((o) => [o, ['r', 'rw', 'rwx', 'x'][rnd(4)]]))]));
    const c = { kind: 'rights', rights, kept: ['table', 'lists', 'tickets'][rnd(3)], who: 'uvwx'[rnd(4)], obj: objects[rnd(3)], op: ['r', 'w', 'x', 'clear'][rnd(4)] };
    const x = c.op === 'clear' ? clear(rights, c.kept, c.obj) : ask(rights, c.kept, c.who, c.obj, c.op);
    return { ...c, mine: [c.op === 'clear' ? x.gone.length : x.ok, x.looks.length] };
  });
  python(asks).forEach((theirs, i) => assert.deepEqual(asks[i].mine, theirs, JSON.stringify(asks[i])));
});

test('the whole system: who runs in every ms, every trip to the disk, every lock and every end', async () => {
  const { run, parse, TAP } = await load('rules/whole.ts');
  const line = { work: () => `work(${1 + rnd(9)});`, use: () => `use(${1 + rnd(4)});`, read: () => `read(${['photo', 'notes'][rnd(2)]});`, lock: () => `lock(${['a', 'b'][rnd(2)]});`, unlock: () => `unlock(${['a', 'b'][rnd(2)]});`, print: () => 'print(hi);', wait: () => 'wait();' };
  const program = (kinds, n) => many(n, () => line[kinds[rnd(kinds.length)]]());
  const seen = new Set();
  const cases = many(1500, (i) => {
    const app = program(Object.keys(line), 1 + rnd(8));
    if (rnd(2)) app.splice(rnd(app.length + 1), 0, 'fork();');
    const music = [line.work(), ...program(['work', 'lock', 'unlock', ...(i % 3 ? [] : ['read'])], rnd(5))];
    const s = { app: parse(app.join('\n')), music: parse(music.join('\n')), frames: 3 + rnd(4), turn: 1 + rnd(6), disk: [1, 2, 8][rnd(3)] };
    const r = run(s);
    seen.add(r.end);
    const until = r.events.at(-1).t;
    const [ran, trips, prints, ends] = [[], [], [], []];
    r.events.forEach((e, k) => {
      const next = r.events[k + 1];
      while (next && ran.length < next.t) ran.push(e.run ?? '');
      // Somebody who wants a page that is on its way joins its request.
      if ((e.kind === 'fault' || (e.kind === 'read' && !e.hit)) && e.disk.find((q) => q.page === e.what).who.length === 1) trips.push([e.t, e.who, e.what, e.other ?? null]);
      if (e.kind === 'print') prints.push([e.t, e.who, e.what]);
      if (e.kind === 'exit') ends.push([e.t, e.who]);
      const pages = e.frames.map((f) => f.page).filter(Boolean);
      assert.equal(new Set(pages).size, pages.length, 'one page lies in two frames');
      assert.ok(e.procs.filter((p) => p.at === 'cpu').length <= 1);
      for (const l of e.locks) assert.ok(!l.line.length || l.by, 'a free lock has a line');
    });
    const spent = Object.values(r.spent).reduce((a, b) => a + b, 0);
    if (r.ended !== undefined) assert.equal(spent, r.ended - TAP, 'every ms of App is told once');
    return { kind: 'whole', ...s, app: s.app.map((o) => [o.do, o.n, o.name]), music: s.music.map((o) => [o.do, o.n, o.name]), until, end: r.end, mine: { ran, trips, prints, ends, memory: r.events.at(-1).frames.filter((f) => f.page && !f.coming).map((f) => f.page).sort() } };
  });
  assert.deepEqual([...seen].sort(), ['cut', 'end', 'stuck']);
  python(cases).forEach((theirs, i) => {
    const { mine, until, end } = cases[i];
    // Where the picture is cut, or everything stands still, things of the very last ms may be told or not.
    const upTo = (r) => ({ ran: r.ran, ...Object.fromEntries(['trips', 'prints', 'ends'].map((k) => [k, end === 'end' ? r[k] : r[k].filter((x) => x[0] < until)])), memory: end === 'end' ? r.memory : null });
    assert.deepEqual(upTo(mine), upTo(theirs), JSON.stringify(cases[i]));
  });
});
