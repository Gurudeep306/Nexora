/* Chapter 3, the relational model: rows without an order, keys, foreign keys and what a change sets off. The rules are ../rules/integrity.ts. Guide: docs/ui/database-figures.md. */
import { view, type Views } from '../../compiler/view.ts'
import { COLLEGE, table, type Pick, type TableName } from '../college.ts'
import { db, type AnyPanel, type Column, type Relation, type RelationsPanel, type Tone, type Value } from '../picture.ts'
import { change, dangling, rowKeys, twins, type Action, type Cells, type Change, type Hit, type Outcome, type Store, type Tab } from '../rules/integrity.ts'

const say = (v: Value) => (v === null ? 'NULL' : String(v))
const list = (a: string[]) => (a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a.at(-1)}` : (a[0] ?? ''))
const many = (n: number, w = 'row') => `${n} ${w}${n === 1 ? '' : 's'}`
const rid = (v: Value) => say(v).replace(/\./g, '-')

/** Rows given in the file, or taken from the college. */
interface Given { college?: { table: TableName } & Pick; cols?: string[]; rows?: Cells[] }
function given(d: Given): { name: string; cols: string[]; rows: Cells[] } {
  if (!d.college) return { name: 'R', cols: d.cols ?? [], rows: d.rows ?? [] }
  const t = table(d.college.table, d.college)
  return { name: d.college.table, cols: t.cols.map((c) => (typeof c === 'string' ? c : c.name)), rows: t.rows.map((r) => r.cells) }
}
/** What the reader types: one row a line, values between spaces or commas. */
function typed(text: string, most = 8): Cells[] {
  const rows = text.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => l.split(/[\s,]+/).map((v): Value => (/^null$/i.test(v) ? null : /^-?\d+$/.test(v) ? Number(v) : v)))
  if (!rows.length) throw new Error('Write at least one row.')
  if (rows.length > most) throw new Error(`At most ${most} rows fit here.`)
  if (rows.some((r) => r.length !== rows[0].length)) throw new Error('Every row needs the same number of values.')
  return rows
}

/* ------------------------------------------------- foreign keys in rows */

interface Kept { tables: Tab[]; refs: Store['refs'] }
interface Changes extends Kept { ops: ({ name: string } & Change)[]; /** The reader chooses what a delete or update does along every foreign key. */ choose?: Action[] }
const rel = (s: Store, t: Tab, tones: Record<string, Tone>, cells: Record<string, Record<string, Tone>>): Relation => ({
  id: t.name, name: t.name,
  cols: t.cols.map((c): Column => ({ name: c, mark: c === t.key ? 'key' : s.refs.some((f) => f.from === t.name && f.col === c) ? 'foreign' : undefined })),
  rows: t.rows.map((r) => { const id = rid(r[t.cols.indexOf(t.key)]); return { id, cells: r, tone: tones[`${t.name}.${id}`], tones: t.cols.map((c) => cells[`${t.name}.${id}`]?.[c]) } }),
})
/** The tables with an arrow from each foreign key value to its row. */
function rows(s: Store, tones: Record<string, Tone> = {}, cells: Record<string, Record<string, Tone>> = {}, lit: Record<string, Tone> = {}, onlyLit = false): RelationsPanel {
  const arrows = s.refs.flatMap((f) => {
    const [a, b] = [f.from, f.to].map((x) => s.tables.find((t) => t.name === x)!)
    return a.rows.flatMap((r) => {
      const v = r[a.cols.indexOf(f.col)]
      const id = rid(r[a.cols.indexOf(a.key)])
      if (v === null || !b.rows.some((q) => q[b.cols.indexOf(b.key)] === v)) return []
      const at = `${a.name}-${id}-${f.col}`
      return onlyLit && !lit[at] ? [] : [{ id: at, from: `${a.name}.${id}.${f.col}`, to: `${b.name}.${rid(v)}`, tone: lit[at] }]
    })
  })
  return { id: 'rows', kind: 'relations', stack: true, tables: s.tables.map((t) => rel(s, t, tones, cells)), arrows }
}
const refusal = (o: Outcome, c: Change, s: Store): [string, string] => {
  const b = o.because!
  if (b.rule === 'no such row') { const f = b.ref!; return ['Refused: it would point at nothing', `${f.from}.${f.col} must meet a row of ${f.to}, and there is none with this value.`] }
  if (b.rule === 'key taken') return ['Refused: the key is taken', `Another row of ${b.table} has this key already. Two rows with one key could not be told apart.`]
  if (b.rule === 'key empty') return ['Refused: the key would be empty', `A primary key is never NULL: a row without a key cannot be named.`]
  if (b.rule === 'still in use') {
    const t = s.tables.find((x) => x.name === b.table)!
    const met = t.rows.find((r) => r[t.cols.indexOf(t.key)] === b.key)![t.cols.indexOf(b.ref!.col)]
    if (b.ref!.to !== c.table || (c.kind !== 'insert' && met !== c.key)) return ['Refused: a later row is still in use', `The cascade would reach ${b.ref!.to} ${say(met)}, and ${b.table} ${say(b.key)} points at that row and restricts it. So not one row is deleted.`]
  }
  if (b.rule === 'still in use') return ['Refused: the row is still in use', `${b.table} ${say(b.key)} points at it. After the ${c.kind} it would point at nothing.`]
  return ['Nothing happens', 'There is no such row.']
}

function play(d: Changes, name: string | undefined, act?: Action): ReturnType<ReturnType<typeof db>['done']> {
  const op = d.ops.find((o) => o.name === name) ?? d.ops[0]
  const s: Store = { tables: d.tables, refs: d.refs.map((f) => (act ? { ...f, onDelete: act, onUpdate: act } : f)) }
  const n = db(op.name)
  const arrowsIn = d.tables.reduce((a, t) => a + t.rows.length, 0) > 14
  n.step('Before', dangling(s).length ? 'One value points at nothing already.' : arrowsIn ? 'Every foreign key value has its row. The arrows of a row appear when it is touched.' : 'Every arrow starts at a foreign key value and ends at its row. None hangs in the air.', [rows(s, {}, {}, {}, arrowsIn)])
  const o = change(s, op)
  const at = op.kind === 'insert' ? `${op.table}.new` : `${op.table}.${rid(op.key)}`
  if (op.kind === 'insert') {
    const t = s.tables.find((x) => x.name === op.table)!
    const f = o.because?.ref
    const p = rows(s, {}, {}, {}, arrowsIn)
    const mine = p.tables.find((x) => x.id === t.name)!
    mine.rows.push({ id: 'new', cells: op.row, tone: o.ok ? 'now' : undefined, tones: t.cols.map((c) => (o.ok ? undefined : c === (f?.col ?? t.key) ? 'bad' : 'now')) })
    if (o.ok) for (const g of s.refs.filter((x) => x.from === t.name)) { const v = op.row[t.cols.indexOf(g.col)]; if (v !== null) p.arrows!.push({ id: `new-${g.col}`, from: `${t.name}.new.${g.col}`, to: `${g.to}.${g.to === t.name && v === op.row[t.cols.indexOf(t.key)] ? 'new' : rid(v)}`, tone: 'now' }) }
    const free = s.refs.filter((x) => x.from === t.name && op.row[t.cols.indexOf(x.col)] === null)
    if (o.ok) n.step('Allowed', free.length ? `${list(free.map((x) => x.col))} is NULL: this row points nowhere, and that breaks nothing.` : s.refs.some((x) => x.from === t.name) ? 'The key is new, and every foreign key value finds its row.' : `The key is new. Nothing points at this row yet, and nothing has to.`, [p], { result: 'done' })
    else n.step(...refusal(o, op, s), [p], { result: 'nothing is changed' })
    return n.done()
  }
  const incoming = (hits: Hit[]) => Object.fromEntries(hits.flatMap((h) => s.refs.filter((f) => f.from === h.table && f.to === h.by?.table).map((f) => [`${h.table}-${rid(h.key)}-${f.col}`, 'now' as Tone])))
  if (!o.ok) {
    const b = o.because!
    const cells = b.rule === 'still in use' ? { [`${b.table}.${rid(b.key)}`]: { [b.ref!.col]: 'bad' as Tone } } : op.kind === 'update' ? { [at]: { [op.col]: 'bad' as Tone } } : {}
    const lit = b.rule === 'still in use' ? { [`${b.table}-${rid(b.key)}-${b.ref!.col}`]: 'bad' as Tone } : {}
    n.step(op.name, op.kind === 'delete' ? 'Who points at this row?' : `${op.col} should become ${say(op.value)}.`, [rows(s, { [at]: 'now' }, {}, {}, arrowsIn)])
    n.step(...refusal(o, op, s), [rows(s, b.rule === 'still in use' ? { [at]: 'now' } : {}, cells, lit, arrowsIn)], { result: 'nothing is changed' })
    return n.done()
  }
  n.step(op.name, op.kind === 'delete' ? 'This row goes. Who points at it?' : `${op.col} becomes ${say(op.value)}.`, [rows(s, op.kind === 'delete' ? { [at]: 'now' } : {}, op.kind === 'update' ? { [at]: { [op.col]: 'now' } } : {}, incoming(o.waves[0] ?? []), arrowsIn)])
  const cur = structuredClone(s)
  const past: Record<string, Tone> = op.kind === 'delete' ? { [at]: 'gone' } : {}
  const set = (table: string, key: Value, col: string, v: Value) => { const t = cur.tables.find((x) => x.name === table)!; t.rows.find((r) => r[t.cols.indexOf(t.key)] === key)![t.cols.indexOf(col)] = v }
  if (op.kind === 'update') set(op.table, op.key, op.col, op.value)
  let gone = 0
  o.waves.forEach((w, i) => {
    const tones: Record<string, Tone> = { ...past }
    const cells: Record<string, Record<string, Tone>> = {}
    const lit = incoming(w)
    for (const h of w) {
      const id = `${h.table}.${rid(h.key)}`
      if (h.what === 'delete') { tones[id] = 'now'; gone += 1 }
      else { set(h.table, h.key, h.col!, h.what === 'null' ? null : h.value!); cells[h.what === 'change' && h.col === cur.tables.find((t) => t.name === h.table)!.key ? `${h.table}.${rid(h.value!)}` : id] = { [h.col!]: 'now' } }
    }
    const [del, nul, chg] = (['delete', 'null', 'change'] as const).map((k) => w.filter((h) => h.what === k))
    const names = (hs: Hit[]) => list([...new Set(hs.map((h) => h.table))].map((t) => `${t} ${list(hs.filter((h) => h.table === t).map((h) => say(h.key)))}`))
    const why = [del.length ? `${names(del)} pointed at a row that is gone. With cascade ${del.length > 1 ? 'they go' : 'it goes'} too, and ${o.waves[i + 1] ? 'someone' : 'nobody'} points at ${del.length > 1 ? 'them' : 'it'}.` : '', nul.length ? `In ${names(nul)} the value becomes NULL. The rows stay, so nothing goes on from here.` : '', chg.length ? `${names(chg)} follow the new value.` : ''].filter(Boolean).join(' ')
    n.step(del.length ? `Round ${i + 1}: ${many(del.length)} more` : nul.length ? 'The value is emptied' : 'The value follows', why, [rows(cur, tones, cells, lit, arrowsIn)], { result: op.kind === 'delete' ? `${many(gone)} more deleted` : undefined })
    for (const h of del) past[`${h.table}.${rid(h.key)}`] = 'gone'
  })
  n.step('After', dangling(o.after).length ? 'Something points at nothing.' : 'Every foreign key value meets a row again, or is NULL.', [rows(o.after, {}, {}, {}, arrowsIn)], { result: op.kind === 'delete' ? `${many(gone)} deleted besides the first` : 'done' })
  return n.done()
}

/* ------------------------------------------------------ which rows look the same */

const seen = (cols: string[], data: Cells[], pick: string[], pair: [number, number] | undefined, name: string, keyed = false, extra: Record<number, Tone> = {}): AnyPanel => ({
  id: 'rows', kind: 'relations', tables: [{
    id: 't', name, cols: cols.map((c): Column => ({ name: c, mark: keyed && pick.includes(c) ? 'key' : undefined, tone: pick.includes(c) ? 'now' : undefined })),
    rows: data.map((r, i) => ({ id: `r${i}`, cells: r, tone: extra[i], tones: cols.map((c) => (!pick.includes(c) ? (pick.length ? 'gone' : undefined) : pair?.includes(i) ? 'bad' : undefined)) })),
  }],
})

export const views: Views = {
  /** A relation is a set: shake the rows and the columns, put a copy in, and count. */
  set: view<Given>({
    make: (d) => {
      const { name, cols, rows: data } = given(d)
      const n = db('A table is a set of rows')
      const at = (cs: number[], rs: number[], tone?: Record<number, Tone>, more?: Cells): AnyPanel[] => [{ id: 'rows', kind: 'relations', tables: [{ id: 't', name, cols: cs.map((c) => cols[c]), rows: [...rs.map((r) => ({ id: `r${r}`, cells: cs.map((c) => data[r][c]), tone: tone?.[r] })), ...(more ? [{ id: 'copy', cells: cs.map((c) => more[c]), tone: 'bad' as const }] : [])] }] }]
      const [c0, r0] = [cols.map((_, i) => i), data.map((_, i) => i)]
      const size = { result: `degree ${cols.length}, cardinality ${data.length}` }
      const mixed = [...r0.filter((i) => i % 2), ...r0.filter((i) => !(i % 2))]
      n.step(`${cols.length} columns, ${data.length} rows`, 'The number of columns is the degree (arity). The number of rows is the cardinality.', at(c0, r0), size)
      n.step('Shake the rows', 'They stand in another order now. No fact was added and none was lost: it is the same relation.', at(c0, mixed), size)
      n.step('Swap two columns', 'Every value still stands under its name, so again nothing has changed.', at([0, ...c0.slice(1).reverse()], mixed), size)
      n.step('Write one row twice', 'The copy says nothing new. In a set a thing is in or it is out, never in twice.', at([0, ...c0.slice(1).reverse()], mixed, { 0: 'now' }, data[0]), size)
      n.step('The copy is not there', 'So a relation never holds two equal rows, and the cardinality stays.', at([0, ...c0.slice(1).reverse()], mixed), size)
      return n.done()
    },
  }),

  /** One empty place, three stories, and what a comparison with it says. */
  empty: view({
    controls: () => [{ kind: 'choice', key: 'test', label: 'Which students?', options: [['is', "dept_id = 'CS'"], ['not', "dept_id ≠ 'CS'"], ['null', 'dept_id = NULL'], ['isnull', 'dept_id is empty']] }],
    make: (_, input) => {
      const test = input.test ?? 'is'
      const T = COLLEGE.student
      const pick = ['1', '3', '5', '8']
      const people = T.rows.filter((r) => pick.includes(String(r[0]))).map((r) => ({ id: String(r[0]), name: String(r[1]), dept: r[2] as Value }))
      const says = (v: Value): 'true' | 'false' | 'unknown' => (test === 'isnull' ? (v === null ? 'true' : 'false') : v === null || test === 'null' ? 'unknown' : (test === 'is') === (v === 'CS') ? 'true' : 'false')
      const n = db('Comparing with an empty place')
      const at = (k: number): AnyPanel[] => [{ id: 'rows', kind: 'relations', tables: [{ id: 't', name: 'student', cols: ['roll', 'name', 'dept_id', 'the test says'], rows: people.map((p, i) => { const s = says(p.dept); return { id: p.id, cells: [Number(p.id), p.name, p.dept, i < k ? s : ''], tone: i === k - 1 ? 'now' : i < k ? (s === 'true' ? 'done' : 'gone') : undefined } }) }] }]
      n.step('Four students, one empty place', 'NULL is not a value. It says: here is none, or nobody has told us which.', at(0))
      people.forEach((p, i) => { const s = says(p.dept); n.step(`${p.name}: ${s}`, s === 'unknown' ? (p.dept === null && test !== 'null' ? 'Is an unknown department CS? It could be. It could also be another. Neither yes nor no is true.' : 'Nothing is ever equal to NULL, not even NULL. The answer is unknown.') : test === 'isnull' ? `This test asks only if the place is empty. ${p.dept === null ? 'It is.' : 'It is not.'}` : `The place holds ${say(p.dept)}, so the answer is plain.`, at(i + 1)) })
      const hit = people.filter((p) => says(p.dept) === 'true')
      n.step('Only “true” is kept', hit.length ? `${list(hit.map((p) => p.name))} ${hit.length > 1 ? 'pass' : 'passes'}. A row with the answer unknown is left out, like one with false.` : 'No row passes. To find empty places there is a test of its own: “is empty”.', at(people.length + 1), { result: many(hit.length) })
      return n.done()
    },
  }),

  /** Columns are switched off until two rows look the same. */
  unique: view<Given & { from: string[] }>({
    controls: (d) => [{ kind: 'choice', key: 'pick', label: 'Look only at', options: d.from.map((f): [string, string] => [f, f]) }],
    make: (d, input) => {
      const { name, cols, rows: data } = given(d)
      const pick = (input.pick ?? d.from[0]).split(',').map((s) => s.trim())
      const n = db(`Does ${list(pick)} tell the rows apart?`)
      const pair = twins(cols, data, pick)
      n.step(`Only ${list(pick)}`, 'Cover all other columns. Can you still say which row is which?', [seen(cols, data, pick, undefined, name)])
      if (pair) {
        n.step('Two rows look the same', `Both show ${pick.map((c) => say(data[pair[0]][cols.indexOf(c)])).join(', ')}. So ${list(pick)} cannot be a key of this table.`, [seen(cols, data, pick, pair, name)], { result: 'not a superkey' })
        return n.done()
      }
      n.step('All rows differ', `In these rows ${list(pick)} is a superkey. Does it need every part?`, [seen(cols, data, pick, undefined, name)], { result: 'superkey of these rows' })
      let spare = false
      if (pick.length > 1) for (const c of pick) {
        const less = pick.filter((x) => x !== c)
        const p = twins(cols, data, less)
        if (!p) spare = true
        n.step(p ? `Without ${c}: two look the same` : `Without ${c}: still all different`, p ? `${c} is needed.` : `${list(less)} does it alone. ${c} was not needed.`, [seen(cols, data, less, p, name)])
      }
      n.step(spare ? 'Only a superkey' : 'A candidate key of these rows', spare ? 'It carries something it can do without.' : `${pick.length > 1 ? 'No part can be left out.' : 'One column has no smaller part.'} Whether it holds for ever, only the meaning of the column can say.`, [seen(cols, data, pick, undefined, name, !spare)], { result: spare ? 'superkey, not candidate key' : 'candidate key here' })
      return n.done()
    },
  }),

  /** The reader's own rows: every smallest set of columns that tells them apart. */
  keys: view<{ tries: { name: string; lines: string[] }[] }>({
    controls: (d) => [{ kind: 'lines', key: 'rows', label: 'Rows', tries: d.tries, max: 8 }],
    make: (d, input) => {
      const data = typed(input.rows ?? d.tries[0].lines.join('\n'))
      if (data[0].length > 5) throw new Error('At most 5 columns fit here.')
      if (data.some((r) => r.some((v) => say(v).length > 9))) throw new Error('Keep each value under 10 letters.')
      const cols = data[0].map((_, i) => 'ABCDE'[i])
      const n = db('Which columns are enough?')
      const same = twins(cols, data, cols)
      if (same) {
        n.step('Two equal rows', 'A relation is a set, so one of them is not there. Change a value and try again.', [seen(cols, data, cols, same, 'R')])
        return n.done()
      }
      n.step(`${cols.length} columns, ${data.length} rows`, 'All columns together always tell the rows apart. How few are enough?', [seen(cols, data, [], undefined, 'R')])
      const keys = rowKeys(cols, data)
      const singles = cols.filter((c) => twins(cols, data, [c]))
      if (singles.length) { const c = singles[0]; n.step(`${c} alone is not enough`, `Two rows share ${say(data[twins(cols, data, [c])![0]][cols.indexOf(c)])}.${singles.length > 1 ? ` The same happens in ${list(singles.slice(1))}.` : ''}`, [seen(cols, data, [c], twins(cols, data, [c]), 'R')]) }
      keys.slice(0, 8).forEach((k) => n.step(`${k.join('')} is enough`, k.length > 1 ? 'All rows differ, and with any part of it left out two look the same.' : 'All its values differ.', [seen(cols, data, k, undefined, 'R', true)], { result: `key ${k.join('')}` }))
      n.step(`${many(keys.length, 'candidate key')} in these rows`, 'One more row can destroy any of them. Rows can refute a key, but never prove one.', [seen(cols, data, [], undefined, 'R')], { result: keys.map((k) => k.join('')).join(', ') })
      return n.done()
    },
  }),

  /** A column looks like a key until one more legal row comes. */
  refute: view<Given & { claim: string; more: { cells: Cells; why: string }[] }>({
    make: (d) => {
      const { name, cols, rows: data } = given(d)
      const n = db(`Is ${d.claim} a key?`)
      const pick = d.claim.split(',').map((s) => s.trim())
      n.step(`Today every ${d.claim} is different`, `It looks as if ${d.claim} could name a row.`, [seen(cols, data, pick, twins(cols, data, pick), name)])
      const now = [...data]
      for (const m of d.more) {
        now.push(m.cells)
        const p = twins(cols, now, pick)
        n.step(p ? 'One legal row destroys it' : 'One more row', m.why, [seen(cols, now, pick, p, name, false, p ? {} : { [now.length - 1]: 'now' })], { result: p ? `${d.claim} is not a key` : undefined })
      }
      n.step('What rows can say', 'Two equal values refute a key for ever. Different values prove nothing: they only have not met yet.', [seen(cols, now, pick, twins(cols, now, pick), name)])
      return n.done()
    },
  }),

  /** One change after another is tried on tables that point at each other. */
  change: view<Changes>({
    controls: (d) => [...(d.ops.length > 1 ? [{ kind: 'choice' as const, key: 'op', label: 'Try', options: d.ops.map((o): [string, string] => [o.name, o.name]) }] : []), ...(d.choose ? [{ kind: 'choice' as const, key: 'act', label: 'Rows that point at it', options: d.choose.map((a): [string, string] => [a, a]) }] : [])],
    make: (d, input) => play(d, input.op, d.choose ? ((input.act ?? d.choose[0]) as Action) : undefined),
  }),

  /** Two columns, the second points at the first: the reader's own rows, and one that is deleted. */
  cascade: view<{ cols: [string, string]; tries: { name: string; lines: string[]; del: Value }[] }>({
    controls: (d) => [
      { kind: 'lines', key: 'rows', label: `Rows (${d.cols.join(' ')})`, tries: d.tries.map(({ name, lines }) => ({ name, lines })), max: 8 },
      { kind: 'text', key: 'del', label: `Delete ${d.cols[0]} =`, tries: [...new Set(d.tries.map((t) => String(t.del)))], max: 6 },
      { kind: 'choice', key: 'act', label: 'On delete', options: [['cascade', 'cascade'], ['set null', 'set null'], ['restrict', 'restrict']] },
    ],
    make: (d, input) => {
      const data = typed(input.rows ?? d.tries[0].lines.join('\n'))
      if (data[0].length !== 2) throw new Error(`Write two values in each line: ${d.cols.join(' and ')}.`)
      const keys = data.map((r) => r[0])
      if (new Set(keys).size < keys.length) throw new Error(`${d.cols[0]} is the primary key: each value may stand there once.`)
      const lost = data.find((r) => r[1] !== null && !keys.includes(r[1]))
      if (lost) throw new Error(`${say(lost[1])} stands under ${d.cols[1]}, but no row has it as ${d.cols[0]}.`)
      const del = String(input.del ?? d.tries[0].del).trim()
      const key = keys.find((k) => String(k) === del)
      if (key === undefined) throw new Error(`No row has ${d.cols[0]} = ${del}.`)
      const s: Changes = { tables: [{ name: 'R', cols: [...d.cols], key: d.cols[0], rows: data }], refs: [{ from: 'R', col: d.cols[1], to: 'R' }], ops: [{ name: `Delete the row with ${d.cols[0]} = ${del}`, kind: 'delete', table: 'R', key: key! }] }
      return play(s, undefined, (input.act ?? 'cascade') as Action)
    },
  }),

  /** The values of a foreign key lie inside the key they point at: one difference is always empty, the other is not. */
  inside: view<{ a: { name: string; cols: string[]; col: string; rows: Cells[] }; b: { name: string; cols: string[]; col: string; rows: Cells[] }; more: Cells }>({
    make: (d) => {
      const n = db('Which difference is empty?')
      const [A, B] = [d.a, d.b].map((t) => (d.a.col === d.b.col ? `${t.name}.${t.col}` : t.col))
      const pro = (t: typeof d.a, rs: Cells[]): Value[] => [...new Set(rs.map((r) => r[t.cols.indexOf(t.col)]).filter((v) => v !== null))]
      const T = (t: typeof d.a, rs: Cells[], key: boolean): Relation => ({ id: t.name, name: t.name, cols: t.cols.map((c): Column => ({ name: c, mark: c === t.col ? (key ? 'key' : 'foreign') : !key && c === t.cols[0] ? 'key' : undefined })), rows: rs.map((r) => ({ id: rid(r[0]), cells: r })) })
      const set = (id: string, name: string, col: string, vs: Value[], from: (v: Value) => string | undefined, tone: (v: Value) => Tone | undefined): Relation => ({ id, name, cols: [col], rows: vs.map((v) => ({ id: rid(v), cells: [v], from: from(v), tone: tone(v) })) })
      const run = (rs: Cells[], first: boolean) => {
        const [pa, pb] = [pro(d.a, rs), pro(d.b, d.b.rows)]
        const [ab, ba] = [pa.filter((v) => !pb.includes(v)), pb.filter((v) => !pa.includes(v))]
        const base = [T(d.a, rs, false), T(d.b, d.b.rows, true)]
        const src = (t: typeof d.a, all: Cells[]) => (v: Value) => (first ? `${t.name}.${rid(all.find((r) => r[t.cols.indexOf(t.col)] === v)![0])}` : undefined)
        const show = (tone: (v: Value) => Tone | undefined, from = false): AnyPanel[] => [{ id: 'rows', kind: 'relations', tables: [...base, set('pa', `in ${d.a.name}`, d.a.col, pa, from ? src(d.a, rs) : () => undefined, tone), set('pb', `in ${d.b.name}`, d.b.col, pb, from ? src(d.b, d.b.rows) : () => undefined, tone)] }]
        return { ab, ba, show, base }
      }
      const one = run(d.a.rows, true)
      n.step('A foreign key and its key', `${d.a.name}.${d.a.col} points at ${d.b.name}.${d.b.col}. This state is legal.`, [{ id: 'rows', kind: 'relations', tables: one.base, arrows: d.a.rows.filter((r) => r[d.a.cols.indexOf(d.a.col)] !== null).map((r) => ({ id: rid(r[0]), from: `${d.a.name}.${rid(r[0])}.${d.a.col}`, to: `${d.b.name}.${rid(d.b.rows.find((q) => q[d.b.cols.indexOf(d.b.col)] === r[d.a.cols.indexOf(d.a.col)])![0])}` })) }])
      n.step('Write each value once', `On one side all values of ${A}, on the other all values of ${B}.`, one.show(() => undefined, true))
      n.step(`${A} without ${B}`, `Every value of ${A} has its row in ${d.b.name}. So nothing is left over, and that is true in every legal state.`, one.show((v) => (one.ab.includes(v) ? 'bad' : one.ba.includes(v) ? undefined : 'done')), { result: one.ab.length ? `{${one.ab.map(say).join(', ')}}` : 'empty' })
      n.step(`${B} without ${A}`, one.ba.length ? `${list(one.ba.map(say))} ${one.ba.length > 1 ? 'are' : 'is'} there, and nobody points at ${one.ba.length > 1 ? 'them' : 'it'}. That is allowed.` : 'Here nothing is left either.', one.show((v) => (one.ba.includes(v) ? 'now' : 'gone')), { result: one.ba.length ? `{${one.ba.map(say).join(', ')}}` : 'empty' })
      const two = run([...d.a.rows, d.more], false)
      n.step('One more row', `Now ${B} without ${A} is ${two.ba.length ? `{${two.ba.map(say).join(', ')}}` : 'empty as well'}. It changes with the data; ${A} without ${B} stays empty.`, two.show((v) => (two.ba.includes(v) ? 'now' : 'done')), { result: 'only one of the two is certain' })
      return n.done()
    },
  }),

  /** A schema diagram: every table is a card of its columns, and one arrow comes after another. Give the tables so that each arrow meets a neighbour. */
  schema: view<{ tables: { name: string; cols: string[]; key: string[] }[]; refs: { from: string; col: string; to: string; why: string }[] }>({
    problems: (d) => d.refs.filter((r) => !d.tables.some((t) => t.name === r.from && t.cols.includes(r.col)) || !d.tables.some((t) => t.name === r.to)).map((r) => `there is no ${r.from}.${r.col} or no ${r.to}`),
    make: (d) => {
      const n = db('A schema diagram')
      const role = (t: (typeof d.tables)[number], c: string) => [t.key.includes(c) ? 'key' : '', d.refs.some((r) => r.from === t.name && r.col === c) ? 'foreign' : ''].filter(Boolean).join(', ')
      const at = (k: number): AnyPanel[] => [{
        id: 'rows', kind: 'relations', stack: true,
        tables: d.tables.map((t) => ({ id: t.name, name: t.name, cols: ['column', 'role'], rows: t.cols.map((c) => ({ id: `c-${c}`, cells: [c, role(t, c)], tone: k >= 0 && d.refs[k].from === t.name && d.refs[k].col === c ? 'now' as const : undefined })) })),
        arrows: d.refs.slice(0, k + 1).map((r, i) => ({ id: `${r.from}-${r.col}`, from: `${r.from}.c-${r.col}`, to: `${r.to}.c-${d.tables.find((t) => t.name === r.to)!.key[0]}`, tone: i === k ? 'now' : undefined })),
      }]
      n.step('Only the headings', 'A schema diagram shows no data. Each card is one table with its columns, and says which of them are keys.', at(-1), { result: many(d.tables.length, 'table') })
      d.refs.forEach((r, i) => n.step(`${r.col} points at ${r.to}`, r.why, at(i), { result: many(i + 1, 'foreign key') }))
      return n.done()
    },
  }),
}
