'use strict';
// Databases, chapters 1 to 3: the rules behind the figures (ER diagrams to tables, keys of rows, foreign keys) against programs in
// Python that work from the definitions (content/gate-notes/_checks/dbms/_lib_er.py and _lib_integrity.py), on random input.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const load = (f) => import(pathToFileURL(path.join(root, 'client/src/motion/database', f)).href);
const python = (lib, input) => JSON.parse(execFileSync('python3', ['-B', path.join(root, 'content/gate-notes/_checks/dbms', lib), '--json'], { input: JSON.stringify(input), encoding: 'utf8' }));

let seed = 5;
const rnd = (n) => (seed = (seed * 48271) % 2147483647) % n;
const some = (p) => rnd(100) < p;
const pick = (a) => a[rnd(a.length)];

/** Two or three entities, one of them perhaps weak, and one or two relationships. */
function diagram() {
  const names = ['A', 'B', 'C'].slice(0, 2 + rnd(2));
  const entities = names.map((name) => ({ name, key: [`${name}k`], attrs: some(70) ? [`${name}x`, `${name}y`] : [`${name}x`], parts: some(20) ? { [`${name}x`]: [`${name}1`, `${name}2`] } : undefined, multi: some(25) ? [`${name}m`] : undefined, derived: some(10) ? [`${name}d`] : undefined }));
  const end = (e) => ({ e, max: pick(['1', 'N']), total: some(40) });
  const rels = [];
  names.slice(1).forEach((b, i) => {
    const a = names[i];
    if (some(20)) rels.push({ name: `R${i}`, weak: b, ends: [{ e: a, max: '1' }, { e: b, max: 'N', total: true }] });
    else rels.push({ name: `R${i}`, ends: [end(a), end(b)], attrs: some(30) ? [`r${i}`] : undefined });
  });
  if (some(25)) rels.push({ name: 'S', ends: [end('A'), end(pick(['A', 'B']))] });
  if (names.length === 3 && some(20)) rels.push({ name: 'T', ends: names.map(end) });
  return { entities, rels };
}

test('diagrams become as many tables, with as many columns, as the definition allows', async () => {
  const E = await load('rules/er.ts');
  const cases = Array.from({ length: 400 }, () => ({ model: diagram(), nulls: some(40), facts: Array.from({ length: 2 + rnd(4) }, () => [`a${rnd(2)}`, `b${rnd(2)}`, `c${rnd(2)}`]) }));
  const said = python('_lib_er.py', cases);
  cases.forEach((c, i) => {
    const at = JSON.stringify(c);
    const tables = E.tablesOf(c.model, { nulls: c.nulls });
    assert.deepEqual(tables.map((t) => t.cols.length).toSorted((a, b) => a - b), said[i].tables, at);
    for (const t of tables) {
      assert.ok(t.cols.some((x) => x.key), `${t.name} has a key: ${at}`);
      assert.equal(new Set(t.cols.map((x) => x.name)).size, t.cols.length, `${t.name} has two columns with one name: ${at}`);
    }
    const back = [...new Set(E.rejoin([...new Map(c.facts.map((f) => [f.join(), f])).values()]).back.map((f) => f.join()))].toSorted();
    assert.deepEqual(back, said[i].back.map((f) => f.join()).toSorted(), at);
  });
});

test('a diagram written as text is the same diagram, and text that is none is refused with a sentence', async () => {
  const W = await load('er/write.ts');
  const E = await load('rules/er.ts');
  let read = 0;
  for (let i = 0; i < 300; i++) {
    const m = diagram();
    if (m.rels.some((r) => r.ends.length > 2)) continue;
    for (const e of m.entities) delete e.parts;
    let back;
    // The drawing holds fewer things than a model may have; it then says which one is too many.
    try { back = W.parse(W.write(m)); } catch (e) { assert.match(e.message, /fit here|has room for/, W.write(m)); continue; }
    read++;
    const plain = (x) => E.tablesOf(x).map((t) => `${t.name}(${t.cols.map((c) => (c.key ? `*${c.name}` : c.name)).toSorted()})`).toSorted();
    assert.deepEqual(plain(back), plain(m), W.write(m));
  }
  assert.ok(read > 150, `${read} diagrams were read`);
  for (const [text, says] of [['', /at least one entity/], ['Train: name', /no key/], ['Train: no*\nTrain 1 - has - N Seat', /no line describes Seat/], ['weak Seat: no*', /needs an owner/], ['Train no', /cannot read/],
    ['A: a*\nB: b*\nC: c*\nA 1 - x - 1 B\nB 1 - y - 1 C\nC 1 - z - 1 A', /ring/], ['weak A: a*\nweak B: b*\nA 1 - x = N B\nB 1 - y = N A', /lend each other/], ['A: a*, a', /twice/]]) assert.throws(() => W.parse(text), says, text);
});

test('lines between two sets are refused exactly when they break the ratio', async () => {
  const E = await load('rules/er.ts');
  const [L, R] = [['a', 'b', 'c'], ['x', 'y']];
  const all = L.flatMap((x) => R.map((y) => [x, y]));
  for (let m = 0; m < 64; m++) {
    const pairs = all.filter((_, i) => m & (1 << i));
    const [cl, cr] = [L.map((x) => pairs.filter((p) => p[0] === x).length), R.map((y) => pairs.filter((p) => p[1] === y).length)];
    for (const left of ['1', 'N']) for (const right of ['1', 'N']) for (const leftTotal of [true, false]) for (const rightTotal of [true, false]) {
      const good = (right === 'N' || cl.every((n) => n < 2)) && (left === 'N' || cr.every((n) => n < 2)) && (!leftTotal || cl.every(Boolean)) && (!rightTotal || cr.every(Boolean));
      assert.equal(!E.broken({ left, right, leftTotal, rightTotal }, L, R, pairs), good);
    }
  }
});

test('keys of rows and the effect of a delete are those of the definition', async () => {
  const I = await load('rules/integrity.ts');
  const cases = Array.from({ length: 400 }, () => {
    const cols = [...'ABCD'].slice(0, 2 + rnd(3));
    const rows = [...new Map(Array.from({ length: 2 + rnd(5) }, () => cols.map(() => rnd(3))).map((r) => [r.join(), r])).values()];
    const n = 3 + rnd(4);
    const act = () => pick(['cascade', 'cascade', 'set null', 'restrict']);
    const val = () => (some(20) ? null : rnd(n));
    const tables = [{ name: 'S', cols: ['k', 'f', 'g'], key: 'k', rows: Array.from({ length: n }, (_, k) => [k, val(), val()]) }, { name: 'T', cols: ['k', 'h'], key: 'k', rows: Array.from({ length: n }, (_, k) => [k, val()]) }];
    const refs = [{ from: 'S', col: 'f', to: 'S', onDelete: act() }, { from: 'S', col: 'g', to: 'T', onDelete: act() }, { from: 'T', col: 'h', to: 'S', onDelete: act() }];
    return { cols, rows, store: { tables, refs }, table: pick(['S', 'T']), key: rnd(n), insert: ['S', [some(10) ? null : rnd(n + 3), rnd(n + 1), val()]] };
  });
  const said = python('_lib_integrity.py', cases);
  let refused = 0;
  cases.forEach((c, i) => {
    const at = JSON.stringify(c);
    assert.deepEqual(I.rowKeys(c.cols, c.rows).map((k) => k.join('')).toSorted(), said[i].keys, at);
    const o = I.change(c.store, { kind: 'delete', table: c.table, key: c.key });
    assert.equal(o.ok, said[i].delete !== null, at);
    if (o.ok) {
      assert.deepEqual([...new Set(o.waves.flat().filter((h) => h.what === 'delete').map((h) => `${h.table}|${h.key}`))].toSorted(), said[i].delete.gone, at);
      assert.deepEqual(o.after.tables.map((t) => t.rows.map((r) => JSON.stringify(r)).toSorted()), said[i].delete.after.map((t) => t.map((r) => JSON.stringify(r)).toSorted()), at);
      assert.deepEqual(I.dangling(o.after), [], at);
    } else { refused++; assert.deepEqual(o.after, c.store, at); }
    // A row may name itself; the definition sees it only after it is there.
    assert.equal(I.change(c.store, { kind: 'insert', table: 'S', row: c.insert[1] }).ok, said[i].insert, at);
  });
  assert.ok(refused > 40 && refused < 360, `${refused} of ${cases.length} were refused`);
});
