'use strict';
// Databases figures (docs/ui/database-figures.md): every figure is sound for everything it offers, stands
// inside its stage at every width, and moves without a jump from step to step.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const dir = path.join(root, 'content/gate-notes/dbms/machines');
const load = (f) => import(pathToFileURL(path.join(root, 'client/src/motion', f)).href);
const files = () => fs.readdirSync(dir).map((f) => [f.replace('.json', ''), JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))]).filter(([, v]) => v.kind === 'database');

/** The box of an item, near enough for "is it on the stage"; null for what has no box of its own. */
const box = (it) => {
  if (['rect', 'img', 'tex', 'window'].includes(it.k)) return [it.x, it.y, it.x + it.w, it.y + it.h];
  if (it.k === 'part') return [it.x - 26, it.y - 20, it.x + 26, it.y + 20];
  if (it.k === 'point') return [it.x - 5, it.y - 5, it.x + 5, it.y + 5];
  if (it.k === 'path') {
    const n = it.d.match(/-?\d+(\.\d+)?/g).map(Number);
    const [x, y] = [n.filter((_, i) => i % 2 === 0), n.filter((_, i) => i % 2)];
    return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)];
  }
  return null;
};

test('every figure and every scene is sound for everything it offers', async () => {
  const { databaseProblems } = await load('database/spec.ts');
  const { withScenes } = await load('network/spec.ts');
  const all = new Map(files());
  assert.ok(all.size);
  for (const [name, spec] of all) {
    assert.deepEqual(databaseProblems(spec), [], name);
    assert.deepEqual(withScenes(spec, (n) => all.get(n)).problems, [], name);
  }
});

test('nothing leaves the stage, no two things share an id, and every move is smooth', async () => {
  const [S, V, P, L, B] = await Promise.all(['database/spec.ts', 'compiler/view.ts', 'network/picture.ts', 'network/panels/index.ts', 'network/between.ts'].map(load));
  const { PHONE, PHONE_WIDE } = await load('network/spec.ts');
  for (const [name, spec] of files()) {
    if (!spec.view) continue;
    const view = S.viewOf(spec.view), data = spec.data ?? {};
    if (!view.make) continue;
    for (const input of V.offered(view.controls?.(data) ?? [])) {
      const run = view.make(data, input);
      if (!P.isNet(run)) continue;
      for (const w of [spec.wide ? PHONE_WIDE : PHONE, 640, 860]) {
        const lay = L.layoutNet(run.panels, w);
        const at = (i) => `${name} ${JSON.stringify(input)} at ${w} px, step ${i + 1}`;
        lay.steps.forEach((items, i) => {
          assert.equal(new Set(items.map((x) => x.id)).size, items.length, `${at(i)}: an id is used twice: ${items.map((x) => x.id).find((x, k, a) => a.indexOf(x) !== k)}`);
          assert.ok(items.length <= 320, `${at(i)}: ${items.length} shapes`);
          for (const it of items) {
            const b = box(it);
            assert.ok(!b || (b.every(Number.isFinite) && b[0] >= -3 && b[1] >= -3 && b[2] <= w * 1.09 + 3 && b[3] <= lay.h + 4), `${at(i)}: ${it.id} is off the stage: ${b}`);
          }
          if (!i) return;
          const move = B.change(lay.steps[i - 1], items);
          assert.ok(move.ms <= 2200, `${at(i)}: takes ${move.ms} ms`);
          // Starts at the old picture, ends at the new one.
          const [first, last] = [move.at(0), move.at(move.ms)];
          const [was, will] = [B.still(lay.steps[i - 1]), B.still(items)];
          for (const [id, p] of will) for (const k of ['x', 'y', 'w', 'h', 'o']) if (p[k] !== undefined) assert.ok(Math.abs(last.get(id)[k] - p[k]) < 0.2, `${at(i)}: ${id} ends at the wrong ${k}`);
          for (const [id, p] of was) if (first.get(id)?.o === 1) assert.ok(Math.hypot(first.get(id).x - p.x, first.get(id).y - p.y) < 0.2, `${at(i)}: ${id} jumps when the step begins`);
          // One frame of a 60 Hz screen never carries a visible thing further than this.
          let old = first;
          for (let ms = 16; ms <= move.ms; ms += 16) {
            const now = move.at(ms);
            for (const [id, p] of now) {
              const q = old.get(id);
              if (p.o > 0.3 && q.o > 0.3) assert.ok(Math.hypot(p.x - q.x, p.y - q.y) < 40, `${at(i)}: ${id} jumps ${Math.round(Math.hypot(p.x - q.x, p.y - q.y))} px at ${ms} ms`);
            }
            old = now;
          }
        });
      }
    }
  }
});

test('what a figure must not do is refused', async () => {
  const [S, N, P] = await Promise.all(['database/spec.ts', 'network/spec.ts', 'database/picture.ts'].map(load));
  const said = (...panels) => { const n = P.db('x'); n.step('Title', 'Why.', panels); return N.runProblems(n.done(), N.PHONE).join('\n'); };
  const T = { id: 't', cols: ['a', 'b'], rows: [{ id: 'r', cells: [1, 2] }] };
  assert.equal(said({ id: 'x', kind: 'relations', tables: [T] }), '');
  assert.match(said({ id: 'x', kind: 'relations', tables: [{ ...T, rows: [{ id: 'r', cells: [1] }] }] }), /1 values for 2 columns/);
  assert.match(said({ id: 'x', kind: 'relations', tables: [T], arrows: [{ id: 'a', from: 't.r.a', to: 't.q' }] }), /not a row/);
  assert.match(said({ id: 'x', kind: 'keys', slots: 2, root: 'r', nodes: [{ id: 'r', keys: [{ v: 1 }], children: ['l'] }, { id: 'l', keys: [{ v: 1 }] }] }), /two keys have the id/);
  assert.match(said({ id: 'x', kind: 'fds', attrs: [{ id: 'A' }], fds: [{ id: 'f', left: ['A'], right: ['B'] }] }), /no attribute B/);
  assert.match(said({ id: 'x', kind: 'schedule', ts: [{ id: 'T1' }], ops: [{ id: 'o', t: 'T2', text: 'R(X)' }] }), /no column/);
  assert.match(said({ id: 'x', kind: 'pages', size: 1, places: [{ id: 'd', name: 'Disk', pages: [{ id: 'p', cells: [{ id: 'a', v: 1 }, { id: 'b', v: 2 }] }] }] }), /holds 2 of at most 1/);
  assert.match(S.databaseProblems({ kind: 'database', title: 'T', view: 'forms/none' }).join(), /does not exist/);
  assert.match(N.withScenes({ kind: 'database', title: 'T', acts: ['a', 'b'] }, () => ({ kind: 'network', view: 'x/y', title: 'n' })).problems.join(), /not a database figure/);
});

test('dependencies are worked out right', async () => {
  const F = await load('database/rules/fd.ts');
  const all = F.attrs('ABCDE');
  const fs_ = F.fds('A -> BC; CD -> E; B -> D; E -> A');
  assert.equal(F.show(F.closure(['A'], fs_).set.toSorted()), 'ABCDE');
  assert.deepEqual(F.keys(all, fs_).map(F.show).toSorted(), ['A', 'BC', 'CD', 'E']);
  // Against the definition: count the sets of attributes whose closure is everything.
  let n = 0;
  for (let m = 1; m < 32; m++) if (F.isSuperkey(all.filter((_, i) => m & (1 << i)), all, fs_)) n++;
  assert.equal(F.superkeys(all, F.keys(all, fs_)), n);
  const f = F.fds('A -> BC; B -> C; A -> B; AB -> C');
  assert.deepEqual(F.minimal(f).map(F.showFd), ['A → B', 'B → C']);
  assert.ok(F.equivalent(f, F.minimal(f)));
  assert.deepEqual(F.attrs('roll, name'), ['roll', 'name']);
  assert.throws(() => F.fd('A B'), /Write a dependency/);
});

test('the figures and the checks in Python work out the same closures and keys', async () => {
  const F = await load('database/rules/fd.ts');
  let seed = 11;
  const rnd = (n) => (seed = (seed * 48271) % 2147483647) % n;
  const some = (all) => { const s = all.filter(() => rnd(3) === 0); return s.length ? s : [all[rnd(all.length)]]; };
  const cases = Array.from({ length: 150 }, () => {
    const all = [...'ABCDE'].slice(0, 3 + rnd(3));
    return { schema: all.join(''), fds: Array.from({ length: 1 + rnd(5) }, () => `${some(all).join('')} -> ${some(all).join('')}`).join('; '), from: some(all).join('') };
  });
  const lib = path.join(root, 'content/gate-notes/_checks/dbms/_lib_fd.py');
  const said = JSON.parse(execFileSync('python3', ['-B', lib, '--json'], { input: JSON.stringify(cases), encoding: 'utf8' }));
  cases.forEach((c, i) => {
    const all = F.attrs(c.schema), fs_ = F.fds(c.fds), ks = F.keys(all, fs_);
    assert.deepEqual({ plus: F.closure(F.attrs(c.from), fs_).set.toSorted().join(''), keys: ks.map((k) => k.join('')).toSorted(), superkeys: F.superkeys(all, ks) }, said[i], JSON.stringify(c));
    assert.ok(F.equivalent(fs_, F.minimal(fs_)), JSON.stringify(c));
  });
});

test('the figures and the checks in Python use one college', async () => {
  const { COLLEGE, table } = await load('database/college.ts');
  const py = JSON.parse(execFileSync('python3', ['-B', path.join(root, 'content/gate-notes/_checks/dbms/college.py'), '--json'], { encoding: 'utf8' }));
  assert.deepEqual(Object.fromEntries(Object.entries(COLLEGE).map(([n, t]) => [n, t.cols.map((c) => c.name)])), py.columns);
  assert.deepEqual(Object.fromEntries(Object.entries(COLLEGE).map(([n, t]) => [n, t.rows])), py.rows);
  assert.deepEqual(table('student', { cols: ['name'], rows: (r) => r.dept_id === null }).rows.map((r) => [r.id, r.cells]), [['8', ['Zoya']]]);
});

test('the train bookings of the figures, the checks and the SQL editor are the same rows', async () => {
  const said = execFileSync('node', [path.join(root, 'scripts/gate-notes/railway.mjs'), '--check'], { encoding: 'utf8' });
  assert.match(said, /8 tables, 72 rows/);
  const { rail } = await load('database/railway.ts');
  assert.deepEqual(rail('booking', { cols: ['pnr', 'day', 'seat_no'], rows: (r) => r.status === 'WL' }).rows.map((r) => r.cells), [[4109, '16 Jan', null], [4111, '15 Jan', null]]);
  assert.equal(rail('run').rows[0].id, '29101-15Jan');
});
