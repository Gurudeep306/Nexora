'use strict';
// The floating-point unit and the fast multiplier (COA lesson 05-05): the rules behind the figures agree with exact fractions in Python.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const load = () => import(pathToFileURL(path.join(root, 'client/src/motion/computer/rules/fpu.ts')).href);

test('both engines agree on sums, products and trees', async () => {
  const M = await load();
  let seed = 11;
  const rnd = (n) => (seed = (seed * 48271) % 2147483647) % n;
  const float = () => [rnd(2), rnd(14) - 6, 8 + rnd(8)];
  const cases = [];
  // Every pair of digits with every distance and both signs, then random products, rows and trees.
  for (let x = 8; x < 16; x++) for (let y = 8; y < 16; y++) for (let e = -7; e <= 7; e++) for (const s of [0, 1]) cases.push(['add', [[0, 0, x], [s, e, y]]]);
  for (let i = 0; i < 300; i++) cases.push(['times', [float(), float()]]);
  for (let n = 3; n <= 70; n++) cases.push(['levels', [n]]);
  for (let i = 0; i < 200; i++) { const n = 3 + rnd(6); cases.push(['tree', [rnd(2 ** n), rnd(2 ** n), n]]); }
  const py = spawnSync('python3', ['content/gate-notes/_checks/coa/_fpu.py'], { cwd: root, input: JSON.stringify(cases), encoding: 'utf8' });
  assert.equal(py.status, 0, py.stderr);
  const f = ([s, e, m]) => ({ s, e, m });
  const ours = {
    add: (a, b) => { const r = M.add(f(a), f(b)); return r.out ? M.valueOfFloat(r.out) : 0; },
    times: (a, b) => M.valueOfFloat(M.times(f(a), f(b)).out),
    levels: (n) => M.levels(n),
    tree: (m, q, n) => M.tree(m, q, n).map((l) => l.lines.reduce((s, x) => s + x.v, 0)),
  };
  JSON.parse(py.stdout).forEach((theirs, i) => {
    const [kind, args] = cases[i];
    assert.deepEqual(ours[kind](...args), kind === 'add' || kind === 'times' ? theirs[0] / theirs[1] : theirs, JSON.stringify(cases[i]));
  });
});

test('no row of a tree leaves its places', async () => {
  const { tree } = await load();
  for (let m = 0; m < 64; m += 7) for (let q = 0; q < 64; q += 3) for (const { lines } of tree(m, q, 6)) for (const l of lines) {
    assert.ok(l.v < 2 ** (l.to + 1) && l.v % 2 ** l.from === 0, `${m} × ${q}: ${JSON.stringify(l)}`);
  }
});

test('all 256 patterns of the small format, and the guesses', async () => {
  const { read, toFloat, valueOfFloat, guesses } = await load();
  const seen = new Set();
  for (let i = 0; i < 256; i++) {
    const r = read(i.toString(2).padStart(8, '0'));
    if (r.kind === 'normal') { assert.equal(valueOfFloat(toFloat(r.value)), r.value); seen.add(r.value); }
  }
  assert.equal(seen.size, 2 * 14 * 8);
  for (const y of [1.2, 1.5, 1.7]) guesses(y, 5, 4).forEach((g, i, all) => { if (i) assert.ok(g.right >= Math.min(50, 2 * all[i - 1].right), `${y}, step ${i}`); });
});
