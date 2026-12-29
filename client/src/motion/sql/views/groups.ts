/*
  SQL figures, part C, chapter 5: aggregates, groups, HAVING, conditional totals,
  the fan trap and grouping sets (docs/gate/notes-pipeline/sql.md). A view here is
  drawn as "groups/<name>"; how to write one: docs/ui/sql-figures.md.

  The reader changes the values, the key or the tests, so these views add and
  count by themselves. For the case the figure opens with (and for every key,
  every grouping) `problems` holds the sums against what PostgreSQL answered.
*/
import type { Answered } from '../../../sql/fill.ts'
import type { Cell, Rows } from '../../../sql/lens/trace.ts'
import { view, type Control, type Input, type Views } from '../../compiler/view.ts'
import { net } from '../../network/picture.ts'
import type { RelPanel, RelRow, RelTable } from '../panels.ts'
import { statement } from '../tables.ts'

/* ------------------------------------------------------------ aggregates */

type Fn = 'count' | 'sum' | 'avg' | 'min' | 'max'
interface Agg {
  text: string
  fn: Fn
  /** undefined for count(*). */
  col?: string
  distinct: boolean
}
function agg(text: string): Agg {
  const m = /^(count|sum|avg|min|max)\(\s*(?:(\*)|(distinct\s+)?(\w+))\s*\)$/i.exec(text)
  if (!m || (m[2] && m[1].toLowerCase() !== 'count')) throw new Error(`"${text}" is not an aggregate this figure knows`)
  return { text, fn: m[1].toLowerCase() as Fn, col: m[4], distinct: !!m[3] }
}
const round = (x: number) => Number(x.toFixed(6))
/** A decimal as far as it says something, cut like the figures of lens.ts: 7.833…. */
const print = (x: number | null): Cell => {
  if (x === null) return null
  const v = String(round(x))
  return /\.\d{4,}$/.test(v) ? `${v.slice(0, v.indexOf('.') + 4)}…` : v
}
/** What an aggregate gives for these values (one for each row). No value at all: count is 0, everything else is NULL. */
function total(a: Agg, values: Cell[]): number | null {
  if (!a.col) return values.length
  const known = values.filter((v): v is string => v !== null)
  const xs = (a.distinct ? [...new Set(known.map(Number))] : known.map(Number))
  if (a.fn === 'count') return a.distinct ? new Set(known).size : known.length
  if (!xs.length) return null
  const sum = xs.reduce((n, x) => n + x, 0)
  return a.fn === 'sum' ? round(sum) : a.fn === 'avg' ? sum / xs.length : a.fn === 'min' ? Math.min(...xs) : Math.max(...xs)
}
const equal = (a: number | null, b: Cell) => (a === null || b === null ? a === b : Math.abs(a - Number(b)) < 1e-6)
const colOf = (r: Rows, name: string) => {
  const i = r.cols.indexOf(name)
  if (i < 0) throw new Error(`there is no column "${name}" in ${r.cols.join(', ')}`)
  return i
}
const column = (r: Rows, name: string) => { const i = colOf(r, name); return r.rows.map((x) => x[i]) }
const show = (v: Cell) => v ?? 'NULL'
const count = (n: number, what: string) => `${n} ${what}${n === 1 ? '' : 's'}`
const rel = (tables: RelTable[], links: RelPanel['links'] = []): RelPanel => ({ id: 'rel', kind: 'rel', beside: true, tables, links: links.length ? links : undefined })

/** Rows of a table that is read from the top: those behind are quiet, the one being read is lit. */
const reading = (rows: Cell[][], k: number): RelRow[] => rows.map((cells, i) => ({ id: String(i), cells, tone: i === k ? 'now' : i < k ? 'gone' : undefined }))

/* ------------------------------------------------------ run: the counters */

interface Run extends Answered {
  /** rows: one column of values. check: one row, the aggregates in the order of `show`. */
  asks: { rows: string; check: string }
  col: string
  show: string[]
  /** Other lists the reader may try: "10, 20, NULL"; '' is the empty table. */
  tries: string[]
}
const parseValues = (text: string): Cell[] => {
  if (!text.trim()) return []
  const vs = text.split(/[,\s]+/).filter(Boolean).map((v) => (/^null$/i.test(v) ? null : v))
  if (vs.length > 9) throw new Error('At most 9 values, please.')
  for (const v of vs) if (v !== null && !/^-?\d{1,5}(\.\d{1,2})?$/.test(v)) throw new Error(`“${v}” is not a number. Write numbers and NULL, with commas.`)
  return vs
}

/* ---------------------------------------------- piles: one row, one pile */

interface Piles extends Answered {
  /** rows: the table. Beside it one query for each key, named like the key: its columns, then `show`. */
  asks: { rows: string } & Record<string, string>
  table: string
  /** The condition the rows have already passed, shown in the statement. */
  where?: string
  keys: string[]
  show: string[]
}
const split = (key: string) => key.split(',').map((k) => k.trim())
interface Pile { id: string; key: Cell[]; rows: number[] }
function pilesOf(r: Rows, key: string, upTo = r.rows.length): Pile[] {
  const at = split(key).map((k) => colOf(r, k))
  const out: Pile[] = []
  r.rows.slice(0, upTo).forEach((row, i) => {
    const k = at.map((j) => row[j])
    const id = JSON.stringify(k)
    const p = out.find((x) => x.id === id)
    if (p) p.rows.push(i)
    else out.push({ id, key: k, rows: [i] })
  })
  return out
}
const valueOf = (r: Rows, a: Agg, rows: number[]) => total(a, rows.map((i) => (a.col ? r.rows[i][colOf(r, a.col)] : '')))

/* ------------------------------------------------ lights: CASE and pivot */

type When = [col: string, op: '=' | '>=' | '>' | '<' | '<=' | '<>', value: string]
/** Numbers as numbers, everything else (names, dates written 2027-01-16) as text. */
function compares(v: string, op: When[1], to: string): boolean {
  const n = v.trim() !== '' && to.trim() !== '' && !Number.isNaN(Number(v)) && !Number.isNaN(Number(to))
  const c = n ? Math.sign(Number(v) - Number(to)) : v < to ? -1 : v > to ? 1 : 0
  return op === '=' ? c === 0 : op === '<>' ? c !== 0 : op === '>' ? c > 0 : op === '>=' ? c >= 0 : op === '<' ? c < 0 : c <= 0
}
interface Lights extends Answered {
  /** rows: the table. answer: the finished table, ordered by its first column. */
  asks: { rows: string; answer: string }
  table: string
  sql: string
  /** The column that chooses the row of the answer; none when there is one row for all. */
  by?: string
  /** Counters: a heading, and the rows that light it (all rows when left out). */
  counters: { name: string; when?: When }[]
  /** What a lit counter adds: this column, or 1. */
  add?: string
  /** What a counter shows when it was never lit. */
  never: 'NULL' | '0'
}
const holds = (r: Rows, row: Cell[], w?: When) => {
  if (!w) return true
  const v = row[colOf(r, w[0])]
  return v !== null && compares(v, w[1], w[2])
}
const lightKeys = (d: Lights): Cell[] => (d.by ? [...new Set(column(d.got!.rows, d.by))].sort((a, b) => String(a).localeCompare(String(b))) : ['all'])
function lit(d: Lights, upTo: number): (number | null)[][] {
  const r = d.got!.rows
  return lightKeys(d).map((k) => d.counters.map((c) => {
    const hits = r.rows.slice(0, upTo).filter((row) => (!d.by || row[colOf(r, d.by)] === k) && holds(r, row, c.when))
    const vs = hits.map((row) => (d.add ? row[colOf(r, d.add)] : '1')).filter((v) => v !== null)
    return vs.length ? round(vs.reduce((n, v) => n + Number(v), 0)) : d.never === '0' ? 0 : null
  }))
}

/* ------------------------------ query: the clauses in the order they run */

interface Query extends Answered {
  /** rows: the table that FROM gives. check: what PostgreSQL answers to the query the figure opens with. */
  asks: { rows: string; check: string }
  table: string
  /** Choices for WHERE, GROUP BY and HAVING; null is "without it". A HAVING names an aggregate in place of a column. */
  where?: (When | null)[]
  keys: string[]
  having?: (When | null)[]
  show: string[]
  /** The choices it opens with: places in where, keys and having. */
  open?: [number, number, number]
  /** Columns that may go on a phone. */
  soft?: string[]
}
interface Build extends Query {
  ask: string
  clue?: string
}
const literal = (v: string) => (/^-?\d+(\.\d+)?$/.test(v) ? v : `'${v}'`)
const condition = (w: When) => `${w[0]} ${w[1]} ${literal(w[2])}`
const pickOf = (d: Query, input: Input) => {
  const at = (k: string, i: number) => Number(input[k] ?? d.open?.[i] ?? 0)
  return { where: d.where?.[at('where', 0)] ?? undefined, key: d.keys[at('key', 1)], having: d.having?.[at('having', 2)] ?? undefined }
}
/** The query for one choice, one clause on a line. Exported: the tests ask PostgreSQL every one of them. */
export function queryText(d: Query, input: Input = {}): string {
  const { where, key, having } = pickOf(d, input)
  return [`SELECT ${[key, ...d.show].join(', ')}`, `FROM ${d.table}`, where && `WHERE ${condition(where)}`, `GROUP BY ${key}`, having && `HAVING ${condition(having)}`].filter(Boolean).join('\n')
}
/** What each clause leaves: the rows after WHERE, the groups, and which of them HAVING keeps. */
export function queryStages(d: Query, input: Input = {}) {
  const { where, key, having } = pickOf(d, input)
  const r = d.got!.rows
  const mark = r.rows.map((row) => (!where ? ('yes' as const) : row[colOf(r, where[0])] === null ? ('unknown' as const) : holds(r, row, where) ? ('yes' as const) : ('no' as const)))
  const left: Rows = { cols: r.cols, rows: r.rows.filter((_, i) => mark[i] === 'yes') }
  const groups = pilesOf(left, key).map((p) => {
    const test = having ? valueOf(left, agg(having[0]), p.rows) : null
    return { ...p, values: d.show.map((t) => valueOf(left, agg(t), p.rows)), test, ok: !having || (test !== null && compares(String(test), having[1], having[2])) }
  })
  return { where, key, having, r, mark, left, groups }
}
/** The finished rows as one text each, in a fixed order: to compare two answers. */
const answerOf = (d: Query, input: Input) => queryStages(d, input).groups.filter((g) => g.ok).map((g) => [...g.key, ...g.values.map((v) => (v === null ? null : String(round(v))))])
const flat = (rows: Cell[][]) => rows.map((r) => JSON.stringify(r)).sort().join('|')

function queryLesson(d: Query, input: Input) {
  const { where, key, having, r, mark, left, groups } = queryStages(d, input)
  const names = split(key)
  const text = queryText(d, input)
  const f = net('The clauses in the order they run', 'SQL')
  const q = (...on: string[]) => statement('q', text, on)
  const cols = r.cols.map((c) => ({ name: c, soft: d.soft?.includes(c) && !names.includes(c) && c !== where?.[0] ? true : undefined }))
  const lit = (on: string[]) => cols.map((c) => (on.includes(c.name) ? { ...c, tone: 'seen' as const } : c))
  const whole = (extra: Partial<RelTable> = {}): RelTable => ({ id: 'w', name: d.table, cols, rows: r.rows.map((cells, i) => ({ id: String(i), cells })), ...extra })
  const ids = r.rows.flatMap((_, i) => (mark[i] === 'yes' ? [String(i)] : []))
  f.step(`FROM: the whole table ${d.table}`, 'SELECT is written first, but it does not run first. The query begins with all rows of its table.', [q(`FROM ${d.table}`), rel([whole()])], { result: count(r.rows.length, 'row') })
  if (where) {
    const gone = r.rows.length - ids.length
    const dunno = mark.filter((m) => m === 'unknown').length
    f.step('WHERE asks every single row', `There are no groups yet, so only the values of the row itself can be asked. ${gone ? `${count(gone, 'row')} go${gone === 1 ? 'es' : ''} now and will be in no total.` : 'Every row passes.'}${dunno ? ' NULL makes the test unknown, and unknown does not pass.' : ''}`, [q(`WHERE ${condition(where)}`), rel([whole({ cols: lit([where[0]]), rows: r.rows.map((cells, i) => ({ id: String(i), cells, mark: mark[i], tone: mark[i] === 'yes' ? undefined : 'gone' })) })])], { result: `${ids.length} of ${count(r.rows.length, 'row')}` })
  }
  if (!groups.length) {
    f.step('No row is left, so there is no group', 'GROUP BY opens a group only for a value it meets. The answer has no rows at all.', [q(`GROUP BY ${key}`), rel([whole({ rows: [] })])], { result: 'no rows' })
    return f.done()
  }
  const big = Math.max(...groups.map((g) => g.rows.length))
  f.step(`GROUP BY: ${count(groups.length, 'different value')} of ${names.join(' and ')}`.slice(0, 60), `Rows with equal ${names.join(' and equal ')} come together in one frame. The largest group has ${count(big, 'row')}. Nothing is counted yet.`, [q(`GROUP BY ${key}`), rel([whole({ name: 'in groups', cols: lit(names), rows: groups.flatMap((g) => g.rows.map((i) => ({ id: ids[i], cells: left.rows[i], group: g.id }))) })])], { result: count(groups.length, 'group') })
  const extra = having && !d.show.includes(having[0]) ? having[0] : undefined
  const heads = [...d.show, ...(extra ? [extra] : [])]
  const table = (rows: typeof groups, o: { marks?: boolean; from?: boolean; all?: boolean }): RelTable => ({
    id: 'g',
    name: o.all ? 'one row for each group' : 'answer',
    cols: [...names.map((c) => ({ name: c })), ...(o.all ? heads : d.show).map((c) => ({ name: c, tone: o.marks && c === having?.[0] ? ('seen' as const) : undefined }))],
    rows: rows.map((g) => ({
      id: g.id,
      cells: [
        ...g.key.map((v, i): RelRow['cells'][number] => (o.from ? { v, from: `w:${ids[g.rows[0]]}:${names[i]}` } : v)),
        ...[...g.values, ...(extra && o.all ? [g.test] : [])].map((v): RelRow['cells'][number] => (o.from ? { v: print(v), tone: 'now' } : print(v))),
      ],
      ...(o.marks ? { mark: g.ok ? ('yes' as const) : ('no' as const), tone: g.ok ? undefined : ('gone' as const) } : {}),
    })),
  })
  f.step('Each group is folded to one row', `${heads.join(' and ')} ${heads.length > 1 ? 'are' : 'is'} worked out inside each frame. After this the single rows are gone: a group has its key and its totals, nothing else.`, [q(...d.show, ...(extra ? [extra] : [])), rel([table(groups, { from: true, all: true })])], { result: `${count(ids.length, 'row')}, ${count(groups.length, 'group')}` })
  const stay = groups.filter((g) => g.ok)
  if (having) f.step('HAVING asks every group', `Now a group is one row and its total exists, so it can be tested. ${stay.length === groups.length ? 'Every group passes.' : `${count(groups.length - stay.length, 'group')} go${groups.length - stay.length === 1 ? 'es' : ''}, with all rows inside.`}`, [q(`HAVING ${condition(having)}`), rel([table(groups, { marks: true, all: true })])], { result: `${stay.length} of ${count(groups.length, 'group')}` })
  f.step(stay.length ? 'SELECT writes the columns of the answer' : 'No group passed: the answer is empty', `${count(r.rows.length, 'row')} at the start${where ? `, ${ids.length} after WHERE` : ''}, ${count(groups.length, 'group')}${having ? `, ${stay.length} after HAVING` : ''}.${extra ? ` ${extra} was needed for the test only.` : ''} Change a clause and watch which step becomes different.`, [q(`SELECT ${[key, ...d.show].join(', ')}`), rel([{ ...table(stay, {}), tone: 'done' }])], { result: count(stay.length, 'row') })
  return f.done()
}
const queryProblems = (d: Query) => {
  if (!d.got?.rows || !d.got.check || !d.keys?.length || !d.show?.length || !d.table) return ['data needs asks.rows, asks.check, "table", "keys" and "show"']
  const [have, want] = [answerOf(d, {}), d.got.check.rows.map((r) => r.map((v, i) => (v === null || i < r.length - d.show.length ? v : String(round(Number(v))))))]
  return flat(have) === flat(want) ? [] : [`the figure finds ${flat(have)}, but PostgreSQL gives ${flat(want)}`]
}
/** A clause and its choices, for the buttons and for the gaps of a task. */
const clauses = (d: Query) => [
  { key: 'where', label: 'WHERE', of: d.where?.map((w) => (w ? condition(w) : 'no WHERE')) },
  { key: 'key', label: 'GROUP BY', of: d.keys },
  { key: 'having', label: 'HAVING', of: d.having?.map((w) => (w ? condition(w) : 'no HAVING')) },
].flatMap((c, i) => (c.of && c.of.length > 1 ? [{ key: c.key, label: c.label, of: c.of, open: d.open?.[i] ?? 0 }] : []))

/* -------------------------------------------------------- fan: a fan trap */

interface Fan extends Answered {
  /** a, b: two lists that hang on one row, each a name and an amount. check: the two wrong sums of the first case. */
  asks: { a: string; b: string; check: string }
  one: string
  names: [string, string]
  /** How many rows of each the figure opens with. */
  open: [number, number]
  wrong: string
  right: string
}
const sum = (rows: Cell[][]) => round(rows.reduce((n, r) => n + Number(r[1]), 0))

/* ------------------------------------------------ levels: grouping sets */

interface Levels extends Answered {
  /** base: the rows. One query for each way of grouping: the keys, the total, then grouping(keys) as the last column, finest first. */
  asks: { base: string } & Record<string, string>
  /** Name of the query in asks, and how it is written after GROUP BY. */
  ways: [name: string, text: string][]
  /** What the rows are called. */
  table: string
  value: string
}

export const views: Views = {
  /** Values run into the counters, one row at a time. The reader may write the values. */
  run: view<Run>({
    problems: (d) => {
      if (!d.got?.rows || !d.got.check || !d.show?.length || !d.tries) return ['data needs asks.rows, asks.check, "col", "show" and "tries"']
      const values = column(d.got.rows, d.col)
      return d.show.flatMap((t, i) => (equal(total(agg(t), values), d.got!.check.rows[0]?.[i] ?? null) ? [] : [`${t} is ${total(agg(t), values)} here, but PostgreSQL says ${d.got!.check.rows[0]?.[i]}`]))
    },
    controls: (d) => [{ kind: 'text', key: 'values', label: `Values of ${d.col}`, tries: [column(d.got!.rows, d.col).map(show).join(', '), ...d.tries], max: 60, empty: 'no rows' }],
    make: (d, input) => {
      const values = parseValues(input.values)
      const aggs = d.show.map(agg)
      const f = net('Counters that read a column', 'SQL')
      const rows = values.map((v, i): Cell[] => [String(i + 1), v])
      const source = (k: number): RelTable => ({ id: 'v', name: 'rows', cols: [{ name: 'row', soft: true }, { name: d.col, tone: k < values.length && k >= 0 ? 'seen' : undefined }], rows: reading(rows, k) })
      const at = (n: number) => aggs.map((a) => total(a, values.slice(0, n)))
      const counters = (n: number, lit: Set<number>): RelTable => ({ id: 'c', name: 'counters', cols: [{ name: 'aggregate' }, { name: 'so far' }], rows: at(n).map((x, i) => ({ id: String(i), cells: [aggs[i].text, lit.has(i) ? { v: print(x), tone: 'now' } : print(x)] })) })
      f.step(values.length ? 'Before the first row' : 'There is no row at all', values.length ? 'A counter that counts starts at 0. The others have seen no value yet, so they do not know: NULL.' : 'Nothing will be read, so this is already the answer. Counting gives 0. A sum, an average, a smallest or a largest value of nothing is NULL, not 0.', [rel([source(-1), counters(0, new Set())])], values.length ? {} : { result: '1 row, although the table has none' })
      /** What the value does, in numbers: the average as a division, a new smallest or largest. */
      const story = (v: Cell, k: number): string => {
        const known = values.slice(0, k + 1).filter((x) => x !== null)
        const [was, now] = [at(k), at(k + 1)]
        const says = aggs.flatMap((a, i) => {
          if (a.fn === 'avg' && !a.distinct) return [`The average is ${print(total(agg(`sum(${a.col})`), known))} ÷ ${known.length} = ${print(now[i])}.`]
          if (a.fn !== 'min' && a.fn !== 'max') return []
          const word = a.fn === 'min' ? 'smallest' : 'largest'
          return was[i] !== now[i] && was[i] !== null ? [`${v} is the new ${word} value.`] : []
        })
        return known.length === 1 ? 'The first value. From now on nothing is unknown any more.' : says.join(' ') || 'The value goes to every counter that uses it.'
      }
      values.forEach((v, k) => {
        const copy = v !== null && values.slice(0, k).some((x) => x !== null && Number(x) === Number(v))
        // A counter takes part when it uses the value, even if its number stays (a second 71 for max).
        const uses = new Set(aggs.flatMap((a, i) => (!a.col || (v !== null && !(a.distinct && copy)) ? [i] : [])))
        const quiet = aggs.filter((_, i) => !uses.has(i))
        const [title, why] = v === null
          ? ['Row ' + (k + 1) + ': the value is NULL', `${aggs.some((a) => !a.col) ? 'count(*) counts rows, and this is a row. ' : ''}All others pass over it: what is not known cannot be added or compared.`]
          : copy && quiet.length
            ? [`Row ${k + 1}: ${v}, for the second time`, `The counters with DISTINCT have seen ${v} already and pass over it. The others take it again.`]
            : [`Row ${k + 1}: ${v}`, story(v, k)]
        f.step(title, why, [rel([source(k), counters(k + 1, uses)], [...uses].map((i) => ({ a: `v:${k}`, b: `c:${i}`, tone: 'now' as const })))])
      })
      if (values.length) f.step('All rows are read: one row comes out', `${count(values.length, 'row')} went in. The counters stand beside each other as the columns of a single row.`, [rel([source(values.length), { ...counters(values.length, new Set()), tone: 'now' }])], { result: '1 row' })
      return f.done()
    },
  }),

  /** Each row looks for the pile of its key, or opens a new one. The reader chooses the key. */
  piles: view<Piles>({
    problems: (d) => {
      if (!d.got?.rows || !d.keys?.length || !d.show?.length) return ['data needs asks.rows, "keys", "show", and one query in asks for each key']
      return d.keys.flatMap((key) => {
        const want = d.got![key]
        if (!want) return [`asks has no query "${key}"`]
        const have = pilesOf(d.got!.rows, key)
        if (have.length !== want.rows.length) return [`${key}: ${have.length} piles, but PostgreSQL gives ${want.rows.length} rows`]
        const n = split(key).length
        return want.rows.flatMap((w) => {
          const p = have.find((x) => x.id === JSON.stringify(w.slice(0, n)))
          return p && d.show.every((t, i) => equal(valueOf(d.got!.rows, agg(t), p.rows), w[n + i])) ? [] : [`${key}: the pile ${w.slice(0, n).join(', ')} differs from PostgreSQL`]
        })
      })
    },
    controls: (d) => (d.keys.length > 1 ? [{ kind: 'choice', key: 'key', label: 'GROUP BY', options: d.keys.map((k) => [k, k]) }] : []),
    make: (d, input) => {
      const key = input.key ?? d.keys[0]
      const r = d.got!.rows
      const names = split(key)
      const aggs = d.show.map(agg)
      const used = new Set([...names, ...aggs.map((a) => a.col)])
      const f = net('Rows find their pile', 'SQL')
      const q = statement('q', `SELECT ${[key, ...d.show].join(', ')}\nFROM ${d.table}${d.where ? `\nWHERE ${d.where}` : ''}\nGROUP BY ${key}`, [`GROUP BY ${key}`])
      // What names the row, and what is used: nothing else is needed on the stage.
      const at = r.cols.flatMap((c, i) => (i < 2 || used.has(c) ? [i] : []))
      const source = (k: number): RelTable => ({ id: 's', name: d.table, cols: at.map((i) => ({ name: r.cols[i], soft: !used.has(r.cols[i]), tone: names.includes(r.cols[i]) ? 'seen' : undefined })), rows: reading(r.rows.map((x) => at.map((i) => x[i])), k) })
      const piles = (n: number, now?: string, fresh?: boolean): RelTable => ({
        id: 'p',
        name: 'piles',
        cols: [...names.map((c) => ({ name: c, tone: 'seen' as const })), ...aggs.map((a) => ({ name: a.text }))],
        rows: pilesOf(r, key, n).map((p) => ({
          id: p.id,
          cells: [
            ...p.key.map((v, i): RelRow['cells'][number] => (p.id === now && fresh ? { v, from: `s:${n - 1}:${names[i]}` } : v)),
            ...aggs.map((a): RelRow['cells'][number] => { const v = print(valueOf(r, a, p.rows)); return p.id === now ? { v, tone: 'now' } : v }),
          ],
        })),
      })
      f.step(`One pile for each ${names.join(' and ')}`, `The table is read once, from the top. Each row goes to the pile with its own ${names.join(' and ')}. No pile is there yet.`, [q, rel([source(-1), piles(0)])])
      let before = 0
      r.rows.forEach((row, k) => {
        const p = pilesOf(r, key, k + 1)
        const mine = JSON.stringify(names.map((c) => row[colOf(r, c)]))
        const fresh = p.length > before
        before = p.length
        const what = names.map((c) => show(row[colOf(r, c)])).join(', ')
        const why = !fresh ? 'The pile is there already. Its counters go on; no new row of the answer is made.' : what.includes('NULL') ? 'NULL is equal to nothing, but for GROUP BY all NULLs belong together. They get a pile of their own.' : 'No pile has this value yet, so a new one is opened. This is one more row in the answer.'
        f.step(clip(`${show(row[0])}: ${fresh ? 'a new pile' : 'to the pile'} ${what}`), why, [q, rel([source(k), piles(k + 1, mine, fresh)], [{ a: `s:${k}`, b: `p:${mine}`, tone: 'now' }])], { result: count(p.length, 'pile') })
      })
      f.step('Each pile is one row of the answer', `${count(r.rows.length, 'row')} went in, ${count(before, 'different value')} came by, ${count(before, 'row')} come${before === 1 ? 's' : ''} out. The single rows can no longer be seen.`, [q, rel([source(r.rows.length), { ...piles(r.rows.length), tone: 'now' }])], { result: count(before, 'row') })
      return f.done()
    },
  }),

  /** Each row lights the counters whose condition is true for it: CASE, FILTER, and the pivot table. */
  lights: view<Lights>({
    problems: (d) => {
      if (!d.got?.rows || !d.got.answer || !d.counters?.length || !d.sql) return ['data needs asks.rows, asks.answer, "sql", "table" and "counters"']
      const [have, want] = [lit(d, d.got.rows.rows.length), d.got.answer.rows]
      const from = d.by ? 1 : 0
      return have.length === want.length && have.every((r, i) => r.every((v, j) => equal(v, want[i][from + j]))) ? [] : [`the counters end at ${JSON.stringify(have)}, but PostgreSQL gives ${JSON.stringify(want)}`]
    },
    make: (d) => {
      const r = d.got!.rows
      const keys = lightKeys(d)
      const conds = new Set(d.counters.flatMap((c) => (c.when ? [c.when[0]] : [])))
      const f = net('Which counter does this row light?', 'SQL')
      const q = (marks: string[] = []) => statement('q', d.sql, marks)
      const source = (k: number): RelTable => ({ id: 's', name: d.table, cols: r.cols.map((c) => ({ name: c, soft: c !== d.by && c !== d.add && !conds.has(c) })), rows: reading(r.rows, k) })
      const target = (n: number, on: (i: number, j: number) => boolean): RelTable => ({
        id: 't',
        name: 'answer',
        cols: [...(d.by ? [{ name: d.by }] : []), ...d.counters.map((c) => ({ name: c.name }))],
        rows: lit(d, n).map((vs, i) => ({ id: String(i), cells: [...(d.by ? [keys[i]] : []), ...vs.map((v, j) => (on(i, j) ? { v: print(v), tone: 'now' as const } : print(v)))] })),
      })
      f.step(d.by ? 'One row for each value, one column for each case' : 'Several counters, one pass', `Every row is read once. A counter takes the row only if its own condition is true. ${d.never === '0' ? 'A counter that is never lit stays 0.' : 'A box that nothing falls into stays NULL.'}`, [q(), rel([source(-1), target(0, () => false)])])
      r.rows.forEach((row, k) => {
        const i = d.by ? keys.indexOf(row[colOf(r, d.by)]) : 0
        const hit = new Set(d.counters.flatMap((c, j) => (holds(r, row, c.when) ? [j] : [])))
        const names = [...hit].map((j) => d.counters[j].name)
        const adds = d.add ? show(row[colOf(r, d.add)]) : '1'
        const title = hit.size ? `${show(row[0])}: ${adds} for ${d.by ? `${show(row[colOf(r, d.by)])}, ` : ''}${names.join(', ').replace(/, ([^,]*)$/, ' and $1')}` : `${show(row[0])} lights no counter`
        const asked = d.counters.flatMap((c) => (c.when ? [{ w: c.when, v: row[colOf(r, c.when[0])], yes: holds(r, row, c.when) }] : [])).slice(0, 4)
        const lost = asked.some((a) => a.v === null)
        const why = lost ? 'Compared with NULL every condition is unknown. Unknown is not true, so only a counter without a condition moves.' : asked.length ? `${asked.map((a) => `${a.v} ${a.w[1]} ${a.w[2]} is ${a.yes}`).join(', ')}. ${asked.every((a) => !a.yes) ? 'No condition is true.' : ''}`.trim() : 'No counter asks a question, so all of them take the row.'
        f.step(clip(title), why, [q(), rel([source(k), target(k + 1, (a, b) => a === i && hit.has(b))], hit.size ? [{ a: `s:${k}`, b: `t:${i}`, tone: 'now' }] : [])])
      })
      f.step('One pass gave all the numbers', `The table was read once, not ${d.counters.length} times. No condition of a counter stands in WHERE: there it would take rows away from all of them.`, [q(), rel([source(r.rows.length), { ...target(r.rows.length, () => false), tone: 'now' }])], { result: count(keys.length, 'row') })
      return f.done()
    },
  }),

  /** One query, clause by clause in the order it runs, with the table after each. The reader chooses the clauses. */
  query: view<Query>({
    problems: queryProblems,
    controls: (d) => clauses(d).map((c) => ({ kind: 'choice', key: c.key, label: c.label, options: c.of.map((t, i): [string, string] => [String(i), t]), value: String(c.open) })),
    make: queryLesson,
  }),

  /** The answer is given, the clauses are missing. A wrong choice is run, so the reader sees where it goes another way. */
  build: view<Build>({
    problems: queryProblems,
    task: (d) => {
      const cs = clauses(d)
      const place = (given: Input): Input => Object.fromEntries(cs.map((c) => [c.key, String(c.of.indexOf(given[c.key]))]))
      const want = answerOf(d, {})
      const heads = [...split(pickOf(d, {}).key), ...d.show]
      const wide = heads.map((h, i) => Math.max(h.length, ...want.map((r) => show(r[i]).length)))
      const line = (r: Cell[]) => r.map((v, i) => show(v).padEnd(wide[i])).join('  ').trimEnd()
      return {
        ask: d.ask,
        clue: d.clue,
        lines: [line(heads), ...want.map(line)],
        gaps: cs.map((c) => ({ key: c.key, label: c.label, options: c.of })),
        answer: Object.fromEntries(cs.map((c) => [c.key, c.of[c.open]])),
        check: (given) => {
          const have = answerOf(d, place(given))
          if (flat(have) === flat(want)) return { ok: true, say: `Yes. PostgreSQL gives the same ${count(want.length, 'row')}.`, show: queryLesson(d, place(given)) }
          const same = have.length === want.length
          return { ok: false, say: `Not this one: it gives ${count(have.length, 'row')}${same ? ' too, but with other values' : `, and ${want.length} ${want.length === 1 ? 'is' : 'are'} wanted`}. Watch it run and find the step.`, show: queryLesson(d, place(given)) }
        },
      }
    },
  }),

  /** Two lists hang on one row. Joined at once they multiply each other; added up first they do not. */
  fan: view<Fan>({
    problems: (d) => {
      if (!d.got?.a || !d.got.b || !d.got.check || d.open?.length !== 2) return ['data needs asks.a, asks.b, asks.check, "names", "one", "open", "wrong" and "right"']
      const [a, b] = [d.got.a.rows.slice(0, d.open[0]), d.got.b.rows.slice(0, d.open[1])]
      const [x, y] = [sum(a) * b.length, sum(b) * a.length]
      return equal(x, d.got.check.rows[0][0]) && equal(y, d.got.check.rows[0][1]) ? [] : [`the joined sums are ${x} and ${y}, but PostgreSQL gives ${d.got.check.rows[0].join(' and ')}`]
    },
    controls: (d) => d.names.map((n, i): Control => ({ kind: 'number', key: i ? 'b' : 'a', label: `Rows of ${n}`, min: 1, max: d.got![i ? 'b' : 'a'].rows.length, value: d.open[i] })),
    make: (d, input) => {
      const [a, b] = [d.got!.a.rows.slice(0, Number(input.a)), d.got!.b.rows.slice(0, Number(input.b))]
      const [ca, cb] = [d.got!.a.cols, d.got!.b.cols]
      const [na, nb] = d.names
      const f = net('Two lists on one row', 'SQL')
      const side = (id: 'a' | 'b'): RelTable => ({ id, name: d.names[id === 'a' ? 0 : 1], cols: (id === 'a' ? ca : cb).map((c) => ({ name: c })), rows: (id === 'a' ? a : b).map((cells, i) => ({ id: String(i), cells })) })
      const [w, r] = [statement('q', d.wrong), statement('q', d.right)]
      const n = a.length * b.length
      const [ta, tb] = [sum(a), sum(b)]
      const bad = n > 1 && (a.length > 1 || b.length > 1)
      f.step(`Two lists belong to ${d.one}`, `The true totals: ${ta} in ${na}, ${tb} in ${nb}. Nothing says which row of one list belongs to which row of the other.`, [w, rel([side('a'), side('b')])], { result: `${ta} and ${tb}` })
      f.step('A join pairs every row with every row', `All of them belong to ${d.one}, so each row of ${na} fits each row of ${nb}.`, [w, rel([side('a'), side('b')], a.flatMap((_, i) => b.map((_, j) => ({ a: `a:${i}`, b: `b:${j}`, tone: 'now' as const }))))], { result: `${a.length} × ${b.length} = ${count(n, 'row')}` })
      f.step(bad ? 'Amounts are written again and again' : 'One row beside one row', bad ? `Red amounts are copies. Each amount of ${na} stands here ${b.length === 1 ? 'once' : `${b.length} times`}, each amount of ${nb} ${a.length === 1 ? 'once' : `${a.length} times`}.` : 'With one row on each side nothing is repeated. This is why the mistake is not seen while the data is small.', [w, rel([{ id: 'j', name: 'after the joins', cols: [ca[0], `${na}.${ca[1]}`, cb[0], `${nb}.${cb[1]}`].map((c, i) => ({ id: `c${i}`, name: c, soft: i % 2 === 0 })), rows: a.flatMap((x, i) => b.map((y, j) => ({ id: `${i}-${j}`, cells: [x[0], { v: x[1], from: `a:${i}:${ca[1]}`, tone: j ? ('bad' as const) : undefined }, y[0], { v: y[1], from: `b:${j}:${cb[1]}`, tone: i ? ('bad' as const) : undefined }] }))) }])], { result: count(n, 'row') })
      const res = (x: number, y: number, tone: 'bad' | 'done'): RelTable => ({ id: 'r', name: 'answer', cols: [{ name: `sum of ${na}` }, { name: `sum of ${nb}` }], rows: [{ id: '0', cells: [{ v: print(x), tone: x === ta ? undefined : tone }, { v: print(y), tone: y === tb ? undefined : tone }] }] })
      f.step(bad ? 'The sums add the copies too' : 'The sums are right, by luck', bad ? `${ta} × ${b.length} = ${ta * b.length}, and ${tb} × ${a.length} = ${tb * a.length}. There is no error message. Only somebody who knows the true totals would notice.` : 'Add one row to either list, and one of the two sums becomes wrong.', [w, rel([res(ta * b.length, tb * a.length, 'bad')])], { result: `${ta * b.length} and ${tb * a.length}` })
      const fold = (id: 'a' | 'b', v: number): RelTable => ({ id: `f${id}`, name: `${id === 'a' ? na : nb}, added up`, cols: [{ name: 'total' }], rows: [{ id: '0', cells: [{ v: print(v), tone: 'now', from: `r:0:sum of ${id === 'a' ? na : nb}` }] }] })
      f.step('The repair: total first, then join', `Each list is added up alone, before it meets the other. Then ${d.one} has one row on each side.`, [r, rel([fold('a', ta), fold('b', tb)], [{ a: 'fa:0', b: 'fb:0', tone: 'now' }])], { result: '1 × 1 = 1 row' })
      f.step('Now both totals are true', 'One row met one row, so nothing could be copied, whatever the lists hold.', [r, rel([{ ...res(ta, tb, 'done'), tone: 'now' }])], { result: `${ta} and ${tb}` })
      return f.done()
    },
  }),

  /** One set of rows folded several times, the results under each other: ROLLUP, CUBE, GROUPING SETS. */
  levels: view<Levels>({
    problems: (d) => {
      if (!d.got?.base || !d.ways?.length || d.ways.some(([w]) => !d.got![w])) return ['data needs asks.base, "value", "ways", and one query in asks for each way']
      const base = d.got.base
      return d.ways.flatMap(([w]) => {
        const g = d.got![w]
        const n = g.cols.length - 2
        return g.rows.flatMap((row) => {
          const bits = Number(row[n + 1])
          const own = base.rows.filter((b) => g.cols.slice(0, n).every((c, i) => bits & (1 << (n - 1 - i)) || b[colOf(base, c)] === row[i]))
          return equal(total(agg(`sum(${d.value})`), own.map((b) => b[colOf(base, d.value)])), row[n]) ? [] : [`${w}: the row ${row.join(', ')} is not the sum of its rows`]
        })
      })
    },
    controls: (d) => (d.ways.length > 1 ? [{ kind: 'choice', key: 'way', label: 'GROUP BY', options: d.ways }] : []),
    make: (d, input) => {
      const [way, text] = d.ways.find(([w]) => w === (input.way ?? d.ways[0][0]))!
      const [base, g] = [d.got!.base, d.got![way]]
      const n = g.cols.length - 2
      const keys = g.cols.slice(0, n)
      const f = net('One table, folded several times', 'SQL')
      const q = statement('q', `SELECT ${keys.join(', ')}, sum(${d.value})\nFROM ${d.table}\nGROUP BY ${text}`, [`GROUP BY ${text}`])
      const levels = [...new Set(g.rows.map((r) => Number(r[n + 1])))]
      const kept = (bits: number) => keys.filter((_, i) => !(bits & (1 << (n - 1 - i))))
      const id = (r: Cell[]) => r.slice(0, n).map(show).join('/') + `/${r[n + 1]}`
      const table = (upTo: number): RelTable => ({
        id: 'g',
        name: 'answer',
        cols: [...keys.map((c) => ({ name: c })), { name: `sum(${d.value})` }],
        rows: g.rows.filter((r) => levels.indexOf(Number(r[n + 1])) <= upTo).map((r) => {
          const bits = Number(r[n + 1])
          const fresh = levels.indexOf(bits) === upTo
          return { id: id(r), group: String(bits), tone: fresh ? 'seen' : undefined, cells: [...r.slice(0, n).map((v, i): RelRow['cells'][number] => (bits & (1 << (n - 1 - i)) ? { v, tone: 'gone' } : v)), fresh ? { v: r[n], tone: 'now' } : r[n]] }
        }),
      })
      f.step('The rows, before any grouping', `They will be grouped ${count(levels.length, 'time').replace('1 time', 'once')}, each time from the start and each time by other columns.`, [q, rel([{ id: 'b', name: d.table, cols: base.cols.map((c) => ({ name: c })), rows: base.rows.map((cells, i) => ({ id: String(i), cells })) }])], { result: count(base.rows.length, 'row') })
      levels.forEach((bits, k) => {
        const [by, own] = [kept(bits), g.rows.filter((r) => Number(r[n + 1]) === bits).length]
        const gone = keys.filter((c) => !by.includes(c))
        f.step(by.length ? `Grouping ${k + 1}: by ${by.join(' and ')}` : `Grouping ${k + 1}: by nothing, the grand total`, `${!gone.length ? 'This is the plain GROUP BY you know: one row for each pair that occurs.' : by.length ? `${gone.join(' and ')} ${gone.length > 1 ? 'are' : 'is'} not used here, so ${gone.length > 1 ? 'their columns show' : 'its column shows'} NULL. This NULL means “all of them”.` : 'All rows are one group. No column is used, so all of them show NULL.'} ${k ? 'The new rows stand under the ones before.' : ''}`.trim(), [q, rel([table(k)])], { result: `${k ? '+ ' : ''}${count(own, 'row')}` })
      })
      f.step('One answer, all the levels', `The same as ${count(levels.length, 'query')} with UNION ALL between them, but the table is read once.`.replace('querys', 'queries'), [q, rel([{ ...table(levels.length), tone: 'now' }])], { result: count(g.rows.length, 'row') })
      return f.done()
    },
  }),
}
/** Titles of steps hold 60 letters. */
function clip(t: string) {
  return t.length > 60 ? `${t.slice(0, 59).trimEnd()}…` : t
}
