'use strict';
// Databases, chapters 7 and 8: the rules behind the figures (client/src/motion/database/rules) against the definitions in
// content/gate-notes/_checks/dbms/_lib_nf.py, on random tables.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const load = (f) => import(pathToFileURL(path.join(root, 'client/src/motion/database/rules', f)).href);

let seed = 23;
const rnd = (n) => (seed = (seed * 48271) % 2147483647) % n;
const some = (all, odds = 3) => { const s = all.filter(() => rnd(odds) === 0); return s.length ? s : [all[rnd(all.length)]]; };
const list = (all, n) => Array.from({ length: 1 + rnd(n) }, () => `${some(all).join('')} -> ${some(all).join('')}`).join('; ');

test('forms, projections, the chase and both decompositions agree with their definitions', async () => {
  const [F, N] = await Promise.all(['fd.ts', 'nf.ts'].map(load));
  const cases = Array.from({ length: 160 }, () => {
    const all = [...'ABCDE'].slice(0, 3 + rnd(3));
    const fds = list(all, 4);
    let parts = Array.from({ length: 2 + rnd(2) }, () => some(all, 2));
    const left = all.filter((a) => !parts.flat().includes(a));
    parts = parts.map((p, i) => (i ? p : all.filter((a) => p.includes(a) || left.includes(a))));
    return { schema: all.join(''), fds, parts: parts.map((p) => p.join('')) };
  });
  const mine = cases.map((c) => {
    const all = F.attrs(c.schema), fs = F.fds(c.fds), parts = c.parts.map(F.attrs);
    c.made = [N.synthesis(all, fs).tables, N.toBcnf(all, fs).tables].map((t) => t.map((p) => p.join('')));
    return { level: N.form(all, fs), prime: N.prime(all, fs).join(''), lossless: N.lossless(all, parts, fs), lost: fs.filter((f) => !N.preserved(f, parts, fs).ok).length, parts: parts.map((p) => N.form(p, N.project(p, fs))) };
  });
  const said = JSON.parse(execFileSync('python3', ['-B', path.join(root, 'content/gate-notes/_checks/dbms/_lib_nf.py'), '--json'], { input: JSON.stringify(cases), encoding: 'utf8' }));
  const seen = { level: new Set(), lossless: new Set(), lost: new Set(), bcnfLoses: 0 };
  cases.forEach((c, i) => {
    const { made: [three, bcnf], ...rest } = said[i];
    assert.deepEqual(mine[i], rest, JSON.stringify(c));
    // What the two algorithms promise.
    assert.ok(three.lossless && three.lost === 0 && three.levels.every((l) => l >= 3), `3NF: ${JSON.stringify(c)}`);
    assert.ok(bcnf.lossless && bcnf.levels.every((l) => l === 4), `BCNF: ${JSON.stringify(c)}`);
    seen.level.add(rest.level); seen.lossless.add(rest.lossless); seen.lost.add(rest.lost > 0); seen.bcnfLoses += bcnf.lost > 0;
  });
  assert.deepEqual([seen.level.size, seen.lossless.size, seen.lost.size], [4, 2, 2]);
  assert.ok(seen.bcnfLoses > 0, 'some BCNF decomposition loses a dependency');
});

test('every proof with Armstrong’s axioms is right line by line, and every counterexample breaks only the goal', async () => {
  const [F, A] = await Promise.all(['fd.ts', 'armstrong.ts'].map(load));
  const w = (a) => [...new Set(a)].sort().join('');
  const count = { proved: 0, broken: 0 };
  for (let n = 0; n < 400; n++) {
    const all = [...'ABCDE'].slice(0, 3 + rnd(3));
    const fs = F.fds(list(all, 4)), goal = F.fd(`${some(all).join('')} -> ${some(all).join('')}`);
    const at = `${F.showFd(goal)} from ${fs.map(F.showFd).join('; ')}`;
    const lines = A.prove(goal, fs);
    if (!lines) {
      const s = A.against(goal, fs, all);
      assert.ok(s && !F.determines(goal.left, goal.right, fs), at);
      assert.ok(goal.left.every((a) => s.includes(a)) && !goal.right.every((a) => s.includes(a)), at);
      count.broken++;
      continue;
    }
    count.proved++;
    lines.forEach((l, i) => {
      const of = l.of.map((k) => { assert.ok(k < i, at); return lines[k].fd; });
      const right = {
        given: () => fs.some((f) => w(f.left) === w(l.fd.left) && w(f.right) === w(l.fd.right)),
        reflexivity: () => l.fd.right.every((a) => l.fd.left.includes(a)),
        augmentation: () => w([...of[0].left, ...l.add]) === w(l.fd.left) && w([...of[0].right, ...l.add]) === w(l.fd.right),
        transitivity: () => w(of[0].left) === w(l.fd.left) && w(of[0].right) === w(of[1].left) && w(of[1].right) === w(l.fd.right),
      }[l.by];
      assert.ok(right(), `${at}, line ${i + 1}`);
      assert.ok(i === lines.length - 1 || lines.some((o) => o.of.includes(i)), `${at}: line ${i + 1} is not used`);
    });
    assert.equal(w(lines.at(-1).fd.left) + w(lines.at(-1).fd.right), w(goal.left) + w(goal.right), at);
  }
  assert.ok(count.proved > 50 && count.broken > 50, JSON.stringify(count));
});

test('rows: broken dependencies, cutting and joining', async () => {
  const [F, R] = await Promise.all(['fd.ts', 'rows.ts'].map(load));
  const t = { cols: ['A', 'B', 'C'], rows: [[1, 1, 1], [1, 1, 0], [2, 3, 2]] };
  assert.deepEqual(R.broken(t, F.fd('B -> C')), [0, 1]);
  assert.equal(R.broken(t, F.fd('A -> B')), undefined);
  assert.deepEqual(R.copies(t, F.fds('A -> B')), [[1, 'B', 0, 0]]);
  for (let n = 0; n < 200; n++) {
    const rows = [...new Set(Array.from({ length: 1 + rnd(5) }, () => [rnd(2), rnd(2), rnd(3)].join()))].map((r) => r.split(',').map(Number));
    const s = { cols: ['A', 'B', 'C'], rows };
    const j = R.join(R.cut(s, ['A', 'B']), R.cut(s, ['A', 'C']));
    const words = new Set(rows.map(String)), again = new Set(j.rows.map(String));
    assert.ok([...words].every((r) => again.has(r)), 'a join never loses a row');
    if (!R.broken(s, F.fd('A -> B')) || !R.broken(s, F.fd('A -> C'))) assert.equal(again.size, words.size);
    // A →→ B holds exactly when nothing new comes back, and when every swapped row is there.
    assert.equal(R.swaps(s, ['A'], ['B']).every((x) => x.at >= 0), again.size === words.size);
  }
});

test('exchanging finds every candidate key, and a cover says the same with nothing to spare', async () => {
  const [F, X] = await Promise.all(['fd.ts', 'exchange.ts'].map(load));
  const w = (s) => [...s].sort().join('');
  for (let n = 0; n < 300; n++) {
    const all = [...'ABCDE'].slice(0, 3 + rnd(3));
    const text = list(all, 5), fs = F.fds(text);
    assert.deepEqual(X.exchange(all, fs).keys.map(w).sort(), F.keys(all, fs).map(w).sort(), text);
    const { cover } = X.coverSteps(fs);
    const same = (g) => fs.every((f) => F.determines(f.left, f.right, g)) && g.every((f) => F.determines(f.left, f.right, fs));
    assert.ok(same(cover), text);
    cover.forEach((f, i) => {
      assert.equal(f.right.length, 1, text);
      assert.ok(!same(cover.filter((_, k) => k !== i)), `${text}: ${w(f.left)} → ${w(f.right)} can go`);
      if (f.left.length > 1) for (const a of f.left) assert.ok(!same(cover.map((g, k) => (k === i ? { left: f.left.filter((x) => x !== a), right: f.right } : g))), `${text}: ${a} is spare`);
    });
  }
});
