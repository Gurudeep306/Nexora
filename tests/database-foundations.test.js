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

test('the constraint that stops a row is the one that PostgreSQL names', async () => {
  const C = await load('rules/railcheck.ts');
  const fs = require('node:fs');
  const { createRequire } = require('node:module');
  const client = path.join(root, 'client');
  const { PGlite } = await import(pathToFileURL(createRequire(path.join(client, 'package.json')).resolve('@electric-sql/pglite')).href);
  const pg = await PGlite.create();
  await pg.exec(fs.readFileSync(path.join(client, 'src/sql/data/railway.sql'), 'utf8'));
  // Every constraint is known here by its name, and no other.
  const real = (await pg.query("SELECT conname FROM pg_constraint WHERE contype IN ('p','u','f','c') AND conrelid::regclass::text = ANY($1)", [C.TABLES])).rows.map((r) => r.conname).toSorted();
  assert.deepEqual(C.TABLES.flatMap((t) => [...C.RULES[t].checks, ...C.RULES[t].unique, ...C.RULES[t].foreign].map((x) => x.name)).toSorted(), real);

  const lit = (v) => (v === null ? 'NULL' : typeof v === 'number' ? String(v) : `'${v}'`);
  const where = (t, key) => C.RULES[t].unique[0].cols.map((c, i) => `${c} = ${lit(key[i])}`).join(' AND ');
  const sql = (c) => (c.kind === 'insert' ? `INSERT INTO ${c.table} VALUES (${c.row.map(lit)})` : c.kind === 'delete' ? `DELETE FROM ${c.table} WHERE ${where(c.table, c.key)}` : `UPDATE ${c.table} SET ${Object.entries(c.set).map(([k, v]) => `${k} = ${lit(v)}`)} WHERE ${where(c.table, c.key)}`);
  const data = C.fresh();
  const odd = { int: ['x1', 0, -5, 99999], text: ['XX', 'CNF', 'WL', 'UPI', 'CC', 'NDLS', 'C1-13'], date: ['2027-01-16', '2027-02-30', '2027-03-01'], time: ['10:00', '25:10'] };
  /** A value near the data: from a row of the table, or one that is new or wrong. */
  const value = (t, i) => (some(8) ? null : some(75) ? pick(data[t])[i] : pick(odd[C.colsOf(t)[i].type]));
  const seen = {};
  for (let k = 0; k < 1500; k++) {
    const t = pick(C.TABLES);
    const cols = C.colsOf(t);
    const old = pick(data[t]);
    const how = rnd(5);
    const i = rnd(cols.length);
    const change = how === 0 ? { kind: 'delete', table: t, key: C.keyOf(t, old) } : how < 3 ? { kind: 'update', table: t, key: C.keyOf(t, old), set: { [cols[i].name]: value(t, i) } } : { kind: 'insert', table: t, row: old.map((v, j) => (some(45) || j === 0 ? (j === 0 && some(70) && typeof v === 'number' ? v + 5000 : value(t, j)) : v)) };
    const bad = [];
    const typed = (v, j) => { if (v !== null && C.valued(cols[j].type, String(v)).bad) bad.push(cols[j].name); };
    if (change.kind === 'insert') change.row.forEach(typed);
    if (change.kind === 'update') typed(Object.values(change.set)[0], i);
    const said = C.judge({ change, bad });
    let got = 'stored';
    await pg.exec('BEGIN');
    try { await pg.exec(sql(change)); } catch (e) { got = e.code === '23502' ? `not null ${e.column}` : /^22/.test(e.code) ? 'type' : e.constraint; }
    const at = `${sql(change)}: ${got}`;
    const s = said.stop;
    assert.equal(s ? (s.kind === 'type' ? 'type' : s.kind === 'not null' ? `not null ${s.col}` : s.name) : 'stored', got, at);
    if (!s) for (const x of C.TABLES) assert.equal(said.after[x].length, (await pg.query(`SELECT count(*)::int AS n FROM ${x}`)).rows[0].n, `${x} after ${at}`);
    await pg.exec('ROLLBACK');
    seen[s?.kind ?? 'stored'] = (seen[s?.kind ?? 'stored'] ?? 0) + 1;
  }
  for (const k of ['stored', 'type', 'not null', 'check', 'unique', 'foreign', 'in use']) assert.ok(seen[k] > 20, `${k}: ${seen[k]} times`);
  await pg.close();
  // What the reader types.
  assert.deepEqual(C.read('booking: 4114, 8, 29101, 16 Jan, C1-13, CNF').change.row, [4114, 8, 29101, '2027-01-16', 'C1-13', 'CNF']);
  assert.throws(() => C.read('booking: 4114, 8'), /6 columns/);
  assert.throws(() => C.read('delete booking 9'), /no booking 9/);
  assert.throws(() => C.read('ticket: 1'), /no table ticket/);
});

test('the diagram of the booking office becomes exactly the tables of railway.sql', async () => {
  const { tablesOf } = await load('rules/er.ts');
  const { RAILWAY } = await load('railway.data.ts');
  const { data } = require('../content/gate-notes/dbms/machines/dbms-02-eight.json');
  const lines = (cols) => cols.map((c) => `${c.name}${c.key ? ' key' : ''}${c.foreign ? ' foreign' : ''}`).toSorted();
  const drawn = Object.fromEntries(tablesOf(data.model).map((t) => [t.name.toLowerCase(), lines(t.cols.map((c) => ({ ...c, foreign: !!c.ref })))]));
  assert.deepEqual(drawn, Object.fromEntries(Object.entries(RAILWAY).map(([name, t]) => [name, lines(t.cols)])));
});
