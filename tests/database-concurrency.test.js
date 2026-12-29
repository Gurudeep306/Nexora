'use strict';
// Concurrency control (chapter 13 of the Databases course): the lock manager, timestamp ordering, validation, snapshots and isolation levels of
// the figures against programs that work from the definitions (_checks/dbms/_lib_locks.py, _lib_stamps.py, _lib_versions.py), on random schedules.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const load = (f) => import(pathToFileURL(path.join(root, 'client/src/motion/database/rules', f)).href);
const python = (lib, cases) => JSON.parse(execFileSync('python3', ['-B', path.join(root, 'content/gate-notes/_checks/dbms', lib), '--json'], { input: JSON.stringify(cases), encoding: 'utf8', maxBuffer: 1 << 28 }));

/** Random schedules of two or three transactions that all commit. */
function schedules(n, seed, { ts = 3, items = 'AB', len = 3 } = {}) {
  const rnd = (k) => (seed = (seed * 48271) % 2147483647) % k;
  return Array.from({ length: n }, () => {
    const programs = Array.from({ length: 2 + rnd(ts - 1) }, (_, t) => [...Array.from({ length: 1 + rnd(len) }, () => `${'rw'[rnd(2)]}${t + 1}(${items[rnd(items.length)]})`), `c${t + 1}`]);
    const out = [];
    while (programs.some((p) => p.length)) { const p = programs[rnd(programs.length)]; if (p.length) out.push(p.shift()); }
    return out.join(' ');
  });
}

test('lock modes: together exactly when no use of a part can collide unseen', async () => {
  const L = await load('locks.ts');
  const cases = L.MODES.flatMap((a) => L.MODES.map((b) => ({ mode: [a, b] })));
  assert.deepEqual(cases.map((c) => L.compatible(...c.mode)), python('_lib_locks.py', cases));
  // `both` allows what each of the two allows, and nothing weaker does.
  const refuses = (m) => L.MODES.filter((x) => !L.compatible(m, x));
  for (const a of L.MODES) for (const b of L.MODES) for (const x of [...refuses(a), ...refuses(b)]) assert.ok(refuses(L.both(a, b)).includes(x), `${a} and ${b}`);
});

test('the lock manager: legal runs, the promises of each protocol, and deadlocks that are real', async () => {
  const [L, S] = [await load('locks.ts'), await load('schedule.ts')];
  const runs = [], positions = [];
  let [deadlocks, notSerializable, cascades] = [0, 0, 0];
  for (const text of schedules(250, 11)) for (const protocol of ['each', 'basic', 'strict', 'rigorous']) for (const upgrade of [false, true]) {
    const s = S.parse(text);
    const r = L.manage(s, { protocol, upgrade });
    const free = L.manage(s, { protocol, upgrade, jump: true });
    const programs = Object.fromEntries(S.transactions(s).map((t) => [t, L.withLocks(s, { protocol, upgrade }).filter((g) => g.t === t).flatMap((g) => g.steps)]));
    positions.push({ stuck: !!free.stuck, programs: Object.fromEntries(Object.entries(programs).map(([t, p]) => [t.slice(1), S.write(p)])), at: Object.fromEntries(Object.keys(programs).map((t) => [t.slice(1), free.ran.filter((o) => o.t === t).length])) });
    if (r.stuck) { deadlocks++; continue; }
    assert.equal(r.ran.length, Object.values(programs).flat().length, `${text}: all of it ran`);
    const data = r.ran.filter((o) => 'rwc'.includes(o.act));
    if (protocol === 'each') { if (!S.serializable(data)) notSerializable++; } else assert.ok(S.serializable(data), `${text} ${protocol}`);
    if (protocol === 'basic' && !S.classOf(data).cascadeless) cascades++;
    if (protocol === 'strict' || protocol === 'rigorous') assert.ok(S.classOf(data).strict, `${text} ${protocol}`);
    runs.push({ run: S.write(r.ran), protocol });
  }
  python('_lib_locks.py', runs).forEach((said, i) => {
    const { run, protocol } = runs[i];
    assert.ok(said.legal, run);
    for (const [t, v] of Object.entries(said.judge)) {
      const mine = L.judge(L.parseLocks(run), t);
      for (const k of ['twoPhase', 'strict', 'rigorous', 'conservative']) assert.equal(mine[k], v[k], `${k} of ${t} in ${run}`);
      if (protocol === 'basic') assert.ok(v.twoPhase);
      if (protocol === 'strict') assert.ok(v.strict);
      if (protocol === 'rigorous') assert.ok(v.rigorous);
    }
  });
  python('_lib_locks.py', positions).forEach((can, i) => assert.equal(can, !positions[i].stuck, JSON.stringify(positions[i])));
  assert.ok(deadlocks > 50 && notSerializable > 20 && cascades > 5, `${deadlocks} ${notSerializable} ${cascades}`);
});

test('wait-die, wound-wait and a victim: everybody gets through, and an order of the locks needs none of them', async () => {
  const [L, S] = [await load('locks.ts'), await load('schedule.ts')];
  for (const text of schedules(400, 23)) {
    const s = S.parse(text);
    for (const o of [{ prevent: 'wait-die' }, { prevent: 'wound-wait' }, { circle: 'youngest' }]) {
      const r = L.manage(s, { protocol: 'rigorous', ...o });
      assert.equal(r.stuck, null, `${text} ${JSON.stringify(o)}`);
      const data = r.ran.filter((q) => 'rwc'.includes(q.act));
      assert.equal(data.length, s.length, text);
      assert.ok(S.serializable(data));
      // The oldest is never the one to go, and under the two rules every arrow goes one way.
      if (o.prevent) {
        assert.ok(!r.died.includes('T1'), text);
        for (const m of r.moments) for (const w of m.waits) assert.equal(Number(w.a.slice(1)) < Number(w.b.slice(1)), o.prevent === 'wait-die', `${text} ${w.a} waits for ${w.b}`);
      }
    }
    // Every program sorted by item, X at once: no circle.
    const ordered = S.transactions(s).map((t) => S.program(s, t).filter((q) => q.item).sort((a, b) => a.item.localeCompare(b.item)));
    const mixed = [];
    for (let i = 0; i < 4; i++) for (const p of ordered) if (p[i]) mixed.push(p[i]);
    assert.equal(L.manage(mixed, { protocol: 'rigorous' }).stuck, null);
  }
});

test('timestamp ordering and the write rule of Thomas', async () => {
  const [T, S] = [await load('stamps.ts'), await load('schedule.ts')];
  const cases = schedules(400, 31, { len: 4 }).flatMap((run) => [{}, { T1: 3, T2: 1, T3: 2 }].flatMap((ts) => [false, true].map((thomas) => ({ run, ts, thomas }))));
  let skips = 0;
  python('_lib_stamps.py', cases).forEach((said, i) => {
    const { run, ts, thomas } = cases[i];
    const m = T.stamped(S.parse(run), { ts, thomas });
    assert.deepEqual(m.map((x) => x.fate), said, JSON.stringify(cases[i]));
    assert.ok(S.serializable(T.done(m)), run);
    if (said.includes('skip')) skips++;
  });
  assert.ok(skips > 30);
});

test('validation, snapshots and the four levels', async () => {
  const [V, S] = [await load('versions.ts'), await load('schedule.ts')];
  let seed = 7;
  const rnd = (k) => (seed = (seed * 48271) % 2147483647) % k;
  const some = () => ['A', 'B', 'C'].filter(() => rnd(2));
  const sets = Array.from({ length: 400 }, () => ({ all: [1, 2, 3].map((t) => { const start = rnd(8), check = start + 1 + rnd(5) + t / 10; return { t: `T${t}`, start, check, end: check + 1 + rnd(2), reads: some(), writes: some() }; }) }));
  python('_lib_versions.py', sets).forEach((said, i) => assert.deepEqual(V.validate(sets[i].all).map((v) => v.ok), said, JSON.stringify(sets[i])));

  const start = { A: 0, B: 0 };
  const runs = schedules(500, 41).map((run) => ({ run, start }));
  let skew = 0;
  python('_lib_versions.py', runs).forEach((said, i) => {
    const s = S.parse(runs[i].run);
    // Every write leaves the number of its transaction, so a value says who wrote it.
    const m = V.snapshots(s, start, Object.fromEntries(s.filter((o) => o.act === 'w').map((o) => [o.id, Number(o.t.slice(1))])));
    assert.deepEqual(m.filter((x) => x.step.act === 'r').map((x) => [x.step.t.slice(1), x.step.item, String(x.value)]), said.seen, runs[i].run);
    assert.deepEqual(m.filter((x) => x.beaten).map((x) => x.step.t.slice(1)), said.lost);
    for (const x of ['A', 'B']) assert.equal(String(m.at(-1).versions.find((v) => v.item === x && v.to === undefined).value), said.last[x]);
    if (!said.serial) skew++;
  });
  assert.ok(skew > 5, 'snapshot isolation is not serializable');

  // Every way to mix two short programs: which troubles are possible at which level.
  const pairs = [['w1(A) a1', 'r2(A) c2'], ['r1(A) r1(A) c1', 'w2(A) c2'], ['r1(cs) r1(cs) c1', 'w2(cs) c2']];
  const all = pairs.flatMap((p) => S.mixes(p.map((x) => S.parse(x))));
  const table = {};
  for (const level of V.LEVELS) {
    const ran = all.map((s) => V.runAt(s, level).ran);
    const said = python('_lib_versions.py', ran.map((r) => ({ run: S.write(r.filter((o) => 'rwca'.includes(o.act))) })));
    ran.forEach((r, i) => assert.deepEqual([...V.troubles(r)].sort(), said[i]));
    table[level] = V.TROUBLES.filter((t) => said.flat().includes(t));
  }
  // A lost update is none of the three. Two that read and then write one item: the short read locks lose it in some runs, long ones never.
  const lost = (level) => S.mixes(['r1(A) w1(A) c1', 'r2(A) w2(A) c2'].map((x) => S.parse(x))).filter((s) => V.lostUpdate(V.runAt(s, level).ran)).length;
  assert.deepEqual(V.LEVELS.map((l) => lost(l) > 0), [true, true, false, false]);
  assert.deepEqual(table, { 'read uncommitted': V.TROUBLES, 'read committed': V.TROUBLES.slice(1), 'repeatable read': ['phantom'], serializable: [] });
});

test('the lock lab judges every order of its steps', async () => {
  const S = await load('schedule.ts');
  const { hasLab } = await import(pathToFileURL(path.join(root, 'client/src/motion/database/locking/lab.ts')).href);
  const { data } = JSON.parse(fs.readFileSync(path.join(root, 'content/gate-notes/dbms/machines/dbms-13-lab.json'), 'utf8'));
  const one = S.parse(data.tries[0].run);
  const all = S.mixes(['T1', 'T2'].map((t) => one.filter((o) => o.t === t)));
  const count = { waits: 0, stuck: 0, lost: 0 };
  for (const s of all) {
    const at = (id) => s.findIndex((o) => o.id === id);
    const over = (x) => at(`r1${x}`) < at(`w2${x}`) && at(`r2${x}`) < at(`w1${x}`);
    // T1 goes A, B and T2 goes B, A: they stand still when each has its first item before it asks for its second.
    const stuck = at('r1A') < at('r2A') && at('r2B') < at('r1B');
    // Without that, whoever has both first is the first; the other waits if it asks before that commit.
    const waits = !stuck && (at('r1B') < at('r2B') ? at('r2B') < at('c1') : at('r1A') < at('c2'));
    for (const [k, v] of Object.entries({ waits, stuck, lost: over('A') || over('B') })) {
      const order = s.map((o) => o.id).join(' ');
      assert.equal(hasLab(data, { order, rule: k === 'lost' ? 'none' : 'strict' }, k), v, `${k}: ${S.write(s)}`);
      count[k] += v;
    }
  }
  assert.ok(all.length === 252 && Object.values(count).every((n) => n > 0 && n < all.length), JSON.stringify(count));
});
