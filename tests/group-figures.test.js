// Operations, groups and rings, live figures (docs/ui/group-figures.md): every file is sound and stands in a lesson, and the
// rules agree with a second engine (content/gate-notes/_checks/dm/_groups_vectors.py).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const load = (f) => import(pathToFileURL(path.join(root, 'client/src/motion', f)).href);
const dir = path.join(root, 'content/gate-notes/dm/machines');
const files = fs.readdirSync(dir).map((f) => [f.replace('.json', ''), JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))]).filter(([, v]) => v.kind === 'group');
const itemsOf = (view) => files.filter(([, v]) => v.view === view).flatMap(([, v]) => v.items);

let seed = 31;
const rnd = (n) => (seed = (seed * 48271) % 2147483647) % n;
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const python = (cases) => {
  const py = spawnSync('python3', ['content/gate-notes/_checks/dm/_groups_vectors.py'], { cwd: root, input: JSON.stringify(cases), encoding: 'utf8', maxBuffer: 1e9 });
  assert.equal(py.status, 0, py.stderr);
  return JSON.parse(py.stdout);
};
const up = (l) => [...l].sort((a, b) => a - b);
const sorted = (l) => l.map(up).sort((a, b) => { for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] !== b[i]) return a[i] - b[i]; return a.length - b.length; });

test('every figure file is sound, and every one stands in a lesson', async () => {
  const { figureProblems } = await load('figures.ts');
  const lessons = path.join(dir, '../05-algebraic-structures');
  const text = fs.readdirSync(lessons).filter((f) => /^\d.*\.md$/.test(f)).map((f) => fs.readFileSync(path.join(lessons, f), 'utf8')).join('\n');
  assert.ok(files.length >= 10);
  for (const [name, v] of files) {
    assert.deepEqual(figureProblems(v), [], name);
    assert.ok(text.includes(`spec="${name}"`), `${name} is in no lesson`);
  }
});

test('a bad file is refused with a reason', async () => {
  const { figureProblems } = await load('figures.ts');
  const say = (view, item) => figureProblems({ kind: 'group', view, title: 't', items: [{ name: 'x', ...item }] }).join(' ');
  assert.match(say('nothing', {}), /view must be/);
  assert.match(say('table', { names: 'a b', table: ['a b'] }), /a row of the table/);
  assert.match(say('table', { names: 'a b', table: ['a b', 'b z'] }), /not in the set/);
  assert.match(say('rule', { rule: 'a +', try: [1, 1, 1], from: 0 }), /Write a rule/);
  assert.match(say('rule', { rule: 'alert(a)', try: [1, 1, 1], from: 0 }), /Write a rule/);
  assert.match(say('solid', { body: 'ball' }), /body/);
  assert.match(say('latin', { names: 'e a', table: ['e a', 'a e'] }), /leave something/);
  assert.match(say('latin', { names: 'e a b', table: ['e a b', 'a a ·', 'b · ·'] }), /twice/);
  assert.match(say('wheel', { mod: 15, pick: 5 }), /pick/);
  assert.match(say('cosets', { times: [0, 1, 2], mod: 3, from: [] }), /a group/);
  assert.match(say('ring', { n: 20, row: 1 }), /2 to 12/);
});

test('laws, orders, subgroups and cosets agree with the second engine', async () => {
  const g = await load('groups/rules/group.ts');
  const own = ['table', 'cosets', 'latin'].flatMap(itemsOf).map((i) => g.readOp(i).t);
  const known = [...many(10, (k) => g.readOp({ add: k + 2 }).t), ...[5, 7, 8, 9, 12].map((mod) => g.readOp({ times: 'units', mod }).t), ...[[2, 2], [2, 4], [2, 3], [2, 2, 2]].map((product) => g.readOp({ product }).t), ...Object.keys(g.TURNS).map((body) => g.readOp({ body }).t)];
  const random = many(150, () => { const n = 2 + rnd(3); return many(n, () => many(n, () => (rnd(20) ? rnd(n) : -1))); });
  const all = [...own, ...known, ...random];
  python(all.map((t) => ({ kind: 'op', n: t.length, t }))).forEach((s, i) => {
    const t = all[i];
    assert.equal(g.rung(t), s.kind);
    assert.equal(g.one(t), s.one);
    assert.equal(!g.unfair(t), s.pair);
    if (s.bad) assert.deepEqual(g.spoilt(t), s.bad);
    if (s.inv) assert.deepEqual(t.map((_, a) => g.inverse(t, a)), s.inv);
    if (!s.orders) return;
    assert.deepEqual(t.map((_, a) => g.powers(t, a).length), s.orders);
    assert.deepEqual(sorted(g.subgroups(t)), sorted(s.subs));
    s.subs.forEach((h, k) => ['left', 'right'].forEach((side, j) => {
      const rows = g.cosets(t, h, side).map((a) => g.coset(t, h, a, side));
      assert.deepEqual(sorted(rows), sorted(s.cosets[k][j]));
      assert.equal(rows.flat().length, t.length);
    }));
    s.subs.forEach((h, k) => assert.equal(g.isNormal(t, h), JSON.stringify(sorted(s.cosets[k][0])) === JSON.stringify(sorted(s.cosets[k][1]))));
  });
});

test('the turns of a body are all of them, and nothing else', async () => {
  const { TURNS } = await load('groups/rules/group.ts');
  python(Object.values(TURNS).map((b) => ({ kind: 'body', maps: b.maps }))).forEach(([n, kind], i) => {
    const b = Object.values(TURNS)[i];
    assert.equal(n, b.maps.length);
    assert.equal(b.names.length, n);
    assert.equal(kind, n === 4 ? 5 : 4);
  });
});

test('a table that is filled by force has no second way', async () => {
  const g = await load('groups/rules/group.ts');
  for (const item of itemsOf('latin')) {
    const { t } = g.readOp(item);
    for (let f; (f = g.forced(t)); ) {
      // Any other element there leaves a cell without a choice, or stands twice.
      const others = g.free(t, f.a, f.b).filter((x) => x !== f.x);
      for (const x of others) {
        const u = t.map((r) => [...r]);
        u[f.a][f.b] = x;
        const line = f.why === 'row' ? u[f.a].map((v, b) => (v < 0 ? g.free(u, f.a, b) : [v])) : u.map((r, a) => (r[f.b] < 0 ? g.free(u, a, f.b) : [r[f.b]]));
        assert.ok(!line.flat().includes(f.x), item.name);
      }
      t[f.a][f.b] = f.x;
    }
    if (item.name === '2004') assert.equal(g.readOp(item).names.map((_, k) => 'eabc'[t[3][k]]).join(''), 'ceab');
  }
});

test('rules written by the reader, and powers', async () => {
  const r = await load('groups/rules/number.ts');
  const value = (s, a, b) => r.readRule(s)(a, b);
  assert.equal(value('a² + b²', 2, 3), 13);
  assert.equal(value('a + 2b', 2, 3), 8);
  assert.equal(value('a − b − 1', 9, 3), 5);
  assert.equal(value('2ab + (a+1)(b-1)', 2, 3), 18);
  assert.equal(value('max(a, b) - min(a,b)', 2, 5), 3);
  assert.equal(value('|a - b|b', 2, 5), 15);
  assert.equal(value('-a^2', 3, 0), -9);
  assert.equal(value('2^3^a', 2, 0), 512);
  for (const bad of ['', 'a b)', 'c', 'a +', 'max(a)', '((a)', 'a;b', 'constructor', 'a..b']) assert.throws(() => r.readRule(bad), /Write a rule/, bad);
  const laws = (s, from) => { const f = r.readRule(s); return [!r.badTriple(f, from), !r.badPair(f, from), r.neutral(f, from)]; };
  assert.deepEqual(laws('a^2 + b^2', -6), [false, true, null]);
  assert.deepEqual(laws('max(a, b)', -6), [true, true, null]);
  assert.deepEqual(laws('max(a, b)', 0), [true, true, 0]);
  assert.deepEqual(laws('a + b - 3', 0), [true, true, 3]);
  assert.deepEqual(laws('a^b', 1), [false, false, null]);
  assert.deepEqual(laws('a', 0), [true, false, null]);
  assert.deepEqual(laws('a + b - ab', -6), [true, true, 0]);
  const [f, g] = ['a + 2b', 'ab'].map(r.readRule);
  assert.ok(r.badSpread(f, g, 1));
  assert.equal(r.badSpread(g, f, 1), null);
  const cases = [...itemsOf('power').map(({ a, k, n }) => ({ kind: 'power', a, k, n })), ...many(300, () => ({ kind: 'power', a: 1 + rnd(400), k: 1 + rnd(5000), n: 2 + rnd(120) }))];
  python(cases).forEach(([v, phi], i) => {
    const w = r.power(cases[i].a, cases[i].k, cases[i].n);
    assert.equal(w.value, v, JSON.stringify(cases[i]));
    if (w.phi !== null) assert.equal(w.phi, phi);
    assert.equal(w.squares.filter((s) => s.used).reduce((s, x) => s + x.e, 0), w.rest);
  });
  assert.deepEqual(r.readPower('13^99 mod 17'), [13, 99, 17]);
  assert.throws(() => r.readPower('13^99'), /Write it like/);
});
