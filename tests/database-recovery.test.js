'use strict';
// Recovery (chapter 14 of the Databases course): the figures work out what the definition asks for, on random logs. The Python side
// (_checks/dbms/_lib_log.py, _lib_aries.py) lists every disk a crash may leave and never runs undo or redo itself.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const load = (f) => import(pathToFileURL(path.join(root, 'client/src/motion/database', f)).href);
const python = (lib, cases) => JSON.parse(execFileSync('python3', ['-B', path.join(root, 'content/gate-notes/_checks/dbms', lib), '--json'], { input: JSON.stringify(cases), encoding: 'utf8', maxBuffer: 1 << 28 }));

/** Random logs that could have been written: nobody changes an item that an unfinished transaction has changed. */
function logs(n, seed, extra = []) {
  const rnd = (k) => (seed = (seed * 48271) % 2147483647) % k;
  return Array.from({ length: n }, () => {
    const out = [], on = new Map(), value = { A: 10, B: 20, C: 30 }, holds = {};
    let t = 0;
    const over = (T, how) => { if (how === 'abort') Object.assign(value, on.get(T)); on.delete(T); for (const x of Object.keys(holds)) if (holds[x] === T) delete holds[x]; out.push(`${how} ${T}`); };
    for (let i = 4 + rnd(12); i > 0; i--) {
      const what = rnd(10), T = [...on.keys()][rnd(on.size || 1)];
      if ((what < 3 || !on.size) && t < 4) { on.set(`T${++t}`, {}); out.push(`start T${t}`); }
      else if (what < 7 && T) {
        const x = 'ABC'[rnd(3)];
        if (holds[x] && holds[x] !== T) continue;
        holds[x] = T;
        on.set(T, { [x]: value[x], ...on.get(T) });
        const v = value[x] + 1 + rnd(5);
        out.push(`${T} ${x} ${value[x]} ${v}`);
        value[x] = v;
      } else if (what === 7) out.push(...(extra.length ? [`flush ${'ABC'[rnd(3)]}`] : []));
      else if (what === 8 && T) over(T, rnd(3) ? 'commit' : 'abort');
      else if (what === 9 && !out.includes('checkpoint')) out.push('checkpoint');
    }
    const used = new Set(out.filter((s) => /^T\d [ABC]/.test(s)).map((s) => s.split(' ')[1]));
    return out.filter((s, i) => !s.startsWith('flush') || out.slice(0, i).some((q) => new RegExp(`^T\\d ${s.at(-1)} `).test(q)) && used.has(s.at(-1))).join('; ');
  });
}

test('undo and redo leave only committed work, from every disk that the crash can leave', async () => {
  const L = await load('rules/log.ts');
  const cases = logs(400, 5);
  python('_lib_log.py', cases).forEach((said, i) => {
    const log = L.parseLog(cases[i]);
    for (const disk of said.disks) {
      const after = L.recover(log, disk);
      assert.deepEqual(after, said.right, `${cases[i]} from ${JSON.stringify(disk)}`);
      // A second crash after any number of repairs changes nothing.
      const plan = L.plan(log);
      for (let k = 0; k <= plan.length; k++) assert.deepEqual(L.recover(log, L.apply(disk, plan.slice(0, k))), said.right);
    }
    const lists = Object.fromEntries(L.fates(log).map((f) => [f.t, f.list]));
    for (const [t, need] of Object.entries(said.needs)) if (need !== 'none') assert.equal(lists[t], need, `${t} in ${cases[i]}`);
  });
});

test('log first: whatever the moment of the crash, what was told stays and the rest goes', async () => {
  const L = await load('rules/log.ts');
  let broken = 0;
  for (const text of logs(200, 77, ['flush']).map((s) => s.replaceAll('flush', 'page').split('; ').filter((x) => x !== 'checkpoint').join('; '))) {
    const events = L.parseEvents(text), start = { A: 10, B: 20, C: 30 };
    for (const force of [false, true]) for (const m of L.runs(events, start, { ahead: true, force })) {
      const c = L.crash(m, start);
      assert.deepEqual(c.after, c.right, text);
      assert.deepEqual(c.committed, m.told);
    }
    for (const m of L.runs(events, start, { ahead: false })) { const c = L.crash(m, start); if (JSON.stringify(c.after) !== JSON.stringify(c.right)) broken++; }
  }
  assert.ok(broken > 20, 'without the rule some crashes cannot be repaired');
});

test('a log that could not have been written is refused in plain words', async () => {
  const L = await load('rules/log.ts');
  const no = (s, re) => assert.throws(() => L.parseLog(s), re);
  no('T1 A 1 2', /no start/); no('start T1; start T1', /starts twice/); no('start T1; commit T1; T1 A 1 2', /finished already/);
  no('start T1; T1 A 1 2; T1 A 5 6', /cannot be 5/); no('start T1; start T2; T1 A 1 2; T2 A 2 3', /has to wait/); no('hello', /Write “start T1”/);
  assert.equal(L.parseLog('<start, T4>; <T4, y, 2, 3>').map(L.showRec).join(' '), '⟨T4, start⟩ ⟨T4, y, 2, 3⟩');
});

test('ARIES: only what the disk lacks is repeated, and the end is right, also after crashes during the undo', async () => {
  const A = await load('rules/aries.ts');
  const cases = logs(400, 9, ['flush']);
  python('_lib_aries.py', cases).forEach((said, i) => {
    const c = A.run(cases[i]), r = A.restart(c), at = cases[i];
    const value = (pages) => Object.fromEntries(Object.entries(pages).map(([p, v]) => [p, v.value]));
    assert.deepEqual(c.log.map((x) => [x.lsn, x.kind, x.t ?? null, x.page ?? null, x.new ?? null]), said.records, at);
    assert.deepEqual(Object.fromEntries(Object.entries(c.disk).map(([p, v]) => [p, [v.value, v.lsn]])), said.disk, at);
    assert.deepEqual(Object.keys(r.analysis.active).sort(), said.losers, at);
    // The table may name a page that is clean by now, and an older first change; it never misses one.
    for (const [p, lsn] of Object.entries(said.dirty)) assert.ok(r.analysis.dirty[p] <= lsn, at);
    assert.deepEqual(r.redo.steps.filter((s) => !s.skip).map((s) => s.rec.lsn), said.lost, at);
    assert.deepEqual(r.undo.steps.map((s) => s.undone.lsn), said.back, at);
    assert.deepEqual(value(r.undo.pages), said.right, at);
    for (let stop = 0; stop < said.back.length; stop++) {
      const half = A.undo(c.log, r.redo.pages, r.analysis.active, stop);
      const again = A.restart({ log: half.log, disk: c.disk, start: c.start });
      assert.deepEqual(value(again.undo.pages), said.right, `${at}, second crash after ${stop}`);
      // No change is taken back twice: stop + the rest is all there is.
      assert.equal(stop + again.undo.steps.length, said.back.length, at);
    }
  });
});

test('a restore loads the fewest copies that hold everything, and stops at the wanted hour', async () => {
  const B = await load('rules/backup.ts');
  let seed = 3;
  const rnd = (k) => (seed = (seed * 48271) % 2147483647) % k;
  const cases = Array.from({ length: 200 }, () => {
    const copies = [{ at: 0, kind: 'full' }];
    for (let i = 1; i < 6; i++) copies.push({ at: i * 10, kind: ['full', 'inc', 'diff'][rnd(3)] });
    return { copies, want: rnd(65), log: [null, rnd(65)][rnd(2)] };
  });
  python('_lib_backup.py', cases).forEach(([loaded, reached], i) => {
    const c = cases[i], r = B.restore(c.copies, c.want, c.log ?? undefined);
    assert.deepEqual([r.chain.map((x) => x.at), r.to, r.lost], [loaded, reached, c.want - reached], JSON.stringify(c));
  });
});

test('the crash lab: at every moment the seats left fit the payments that count, and the tasks ask for different crashes', async () => {
  const L = await load('rules/log.ts');
  const { hasCrash } = await load('recovery/crash.ts');
  const { data } = JSON.parse(require('node:fs').readFileSync(path.join(root, 'content/gate-notes/dbms/machines/dbms-14-crash-lab.json'), 'utf8'));
  const found = { redo: [], both: [], unseen: [] };
  data.tries.forEach((t, run) => L.runs(L.parseEvents(t.do), data.start, { ahead: true }).forEach((m, crash) => {
    if (!crash) return;
    const { committed, after } = L.crash(m, data.start);
    assert.deepEqual(after, { S: 2 - committed.length, P: committed.includes('T1') ? 540 : 0, Q: committed.includes('T2') ? 540 : 0 }, `${t.name}, step ${crash}`);
    for (const want of Object.keys(found)) if (hasCrash(data, { run: String(run), crash: String(crash) }, want)) found[want].push(`${run}.${crash}`);
  }));
  // Worked out by hand from the two runs: Ravi's page goes out in step 7 of the first run, and at the end of the second.
  assert.deepEqual(found, { redo: ['0.4', '0.5', '0.6', '0.9', '1.4', '1.5', '1.6', '1.7', '1.8', '1.9'], both: ['0.7', '0.8'], unseen: ['0.6', '1.6', '1.7'] });
});
