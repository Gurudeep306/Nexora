/* SQL figures, part D, chapter 6: subqueries, EXISTS, division, sets (docs/gate/notes-pipeline/sql.md). A view here is drawn as "nested/<name>"; how to write one: docs/ui/sql-figures.md. */
import type { Answered } from '../../../sql/fill.ts'
import type { Cell, Rows } from '../../../sql/lens/trace.ts'
import { view, type Views } from '../../compiler/view.ts'
import { net, type Bar, type LinePanel, type Panel, type Tone } from '../../network/picture.ts'
import type { RelCell, RelPanel, RelRow, RelTable } from '../panels.ts'
import { rowIds, statement, table, tidy } from '../tables.ts'

const rows = (n: number) => (n === 0 ? 'no row' : `${n} row${n === 1 ? '' : 's'}`)
const print = (v: Cell) => v ?? 'NULL'
const BLANK = '\u00a0'

/* ------------------------------------------------- one row after another */

/** A correlated subquery: each outer row lends a value, the inner table is read with it, an answer comes back. */
interface Each extends Answered {
  /**
   * outer: the outer rows. inner: the inner table. pairs: (key of an outer row, key of an inner row) for every inner row
   * that the inner WHERE keeps. answer: (key of an outer row, what comes back, and, when it is a test, whether the row stays).
   */
  asks: { outer: string; inner: string; pairs: string; answer: string }
  names: [outer: string, inner: string]
  keys?: { outer?: string[]; inner?: string[] }
  /** Columns that may go on a phone. */
  soft?: string[]
  /** The statement on the stage, and the piece of it that borrows the value. */
  query: string
  borrow: string
  /** The column of the outer row that is lent, and the column of the inner table it is compared with. */
  lend: [outer: string, inner: string]
  /** What the last column is called. */
  back: string
  /** EXISTS: reading stops at the first row that fits. */
  stop?: boolean
  /** The outer rows to show one by one, by key; all when left out. */
  just?: string[]
  /** A step's sentence: {column} of the outer row, {n} rows that fit, {back} what came back. `none`: when nothing fits. */
  say: string
  none?: string
  start?: string
  end: string
}

const each = view<Each>({
  problems: (d) => (d.got?.outer && d.got.inner && d.got.pairs && d.got.answer && d.say && d.end ? [] : ['data needs asks.outer, inner, pairs and answer, "say" and "end"']),
  make: (d) => {
    const g = d.got!
    const f = net('The inner query, once for each row', 'SQL')
    const outer = table('o', g.outer, d.names[0], d.keys?.outer, d.soft)
    const inner = table('i', g.inner, d.names[1], d.keys?.inner, d.soft)
    const at = g.outer.cols.indexOf(d.lend[0])
    const to = g.inner.cols.indexOf(d.lend[1])
    if (at < 0 || to < 0) throw new Error(`"lend" names a column that is not there: ${d.lend.join(', ')}`)
    const fits = new Map(outer.rows.map((r) => [r.id, g.pairs.rows.filter((p) => p[0] === r.id).map((p) => print(p[1]))]))
    const answer = new Map(g.answer.rows.map((r) => [print(r[0]), r]))
    const test = g.answer.cols.length > 2
    const mark = (v: Cell) => (v === null ? 'unknown' : v === 'true' || v === 't' ? 'yes' : 'no')
    const q = (lit: string[]) => statement('q', tidy(d.query), lit)
    const told = new Set<string>()
    const left = (now?: string): RelTable => ({
      ...outer,
      cols: [...outer.cols, { id: 'back', name: d.back }],
      rows: outer.rows.map((r) => {
        const a = answer.get(r.id)!
        const known = told.has(r.id)
        const keep = known && test ? mark(a[2]) : undefined
        return {
          ...r,
          mark: keep,
          tone: r.id === now ? undefined : keep && keep !== 'yes' ? 'gone' : undefined,
          cells: [...r.cells.map((c, i): RelCell => (r.id === now && i === at ? { v: c as Cell, tone: 'now' } : c)), known ? { v: a[1], tone: r.id === now ? 'now' : undefined } : BLANK],
        }
      }),
    })
    const right = (id?: string): RelTable => {
      const hit = id === undefined ? [] : fits.get(id)!
      const first = inner.rows.findIndex((r) => hit.includes(r.id))
      return {
        ...inner,
        rows: inner.rows.map((r, k): RelRow => {
          const shown = hit.includes(r.id) && (!d.stop || k === first)
          const unread = d.stop && first >= 0 && k > first
          return { ...r, tone: id === undefined ? undefined : shown ? 'now' : unread ? 'gone' : undefined }
        }),
      }
    }
    const rel = (tables: RelTable[], links: RelPanel['links'] = []): RelPanel => ({ id: 'rel', kind: 'rel', beside: true, tables, links: links.length ? links : undefined })
    // The place inside the brackets is the last one.
    const lent = `${d.borrow}#${d.query.split(d.borrow).length - 1}`
    f.step('The inner query cannot run alone', d.start ?? `It uses ${d.borrow}, a value of the outer row. So it waits until an outer row lends one.`, [q([lent]), rel([left(), right()])])
    const shown = d.just ?? outer.rows.map((r) => r.id)
    for (const id of shown) {
      const r = outer.rows.find((x) => x.id === id)
      if (!r) throw new Error(`there is no outer row "${id}"`)
      if (!answer.has(id)) throw new Error(`"answer" has no row for ${id}`)
      const hit = fits.get(id)!
      const a = answer.get(id)!
      const say = (hit.length ? d.say : (d.none ?? d.say)).replace(/\{([^}]+)\}/g, (_, k: string) => {
        if (k === 'n') return rows(hit.length)
        if (k === 'back') return print(a[1])
        const i = g.outer.cols.indexOf(k)
        if (i < 0) throw new Error(`the outer rows have no column "${k}"`)
        return print(r.cells[i] as Cell)
      })
      told.add(id)
      const links = (d.stop ? hit.slice(0, 1) : hit).map((x) => ({ a: `o:${id}`, b: `i:${x}`, tone: 'now' as const }))
      f.step(`${print(r.cells[at] as Cell)} goes in, ${d.back} comes back: ${print(a[1])}`, say, [q([lent]), rel([left(id), right(id)], links)], { result: test ? (mark(a[2]) === 'yes' ? 'the row stays' : 'the row goes') : print(a[1]) })
    }
    for (const r of outer.rows) told.add(r.id)
    f.step('Every outer row has its own answer', d.end, [q([]), rel([left(), right()])], { result: test ? `${[...answer.values()].filter((r) => mark(r[2]) === 'yes').length} of ${rows(outer.rows.length)} stay` : undefined })
    return f.done()
  },
})

/* ------------------------------------------------ ANY and ALL on a line */

type Three = true | false | null
/** One comparison as SQL makes it: with NULL the answer is not known. */
export const compare = (x: number | null, op: string, y: number | null): Three =>
  x === null || y === null ? null : ({ '>': x > y, '>=': x >= y, '<': x < y, '<=': x <= y, '=': x === y, '<>': x !== y } as Record<string, boolean>)[op]
/** ANY is OR over the list, ALL is AND; over an empty list they are false and true. */
export const anyAll = (all: boolean, x: number | null, op: string, list: (number | null)[]): Three => {
  const each = list.map((y) => compare(x, op, y))
  if (each.includes(!all)) return !all
  return each.includes(null) ? null : all
}
const TRUTH = (t: Three) => (t === null ? 'unknown' : String(t))
const MARK = (t: Three) => (t === null ? 'unknown' : t ? 'yes' : 'no') as 'yes' | 'no' | 'unknown'

interface Line {
  /** Lists to choose from; NULL is null. */
  lists: { name: string; of: (number | null)[] }[]
  /** The value that is tested, at the start. */
  x: number
  /** The line goes from 0 to here. */
  max: number
  op: string
  all: boolean
  /** What the values are: "salary, in thousands". */
  unit?: string
}

const line = view<Line>({
  problems: (d) => {
    const out: string[] = []
    if (!d.lists?.length || d.lists.some((l) => l.of.length > 5)) out.push('data needs "lists", each with at most 5 values')
    if (d.lists?.some((l) => l.of.some((v) => v !== null && (v < 0 || v > d.max)))) out.push('a value lies outside the line')
    return out
  },
  controls: (d) => [
    { kind: 'number', key: 'x', label: 'x', min: 0, max: d.max, value: d.x, step: d.max > 1000 ? 100 : d.max > 40 ? 10 : 1 },
    { kind: 'choice', key: 'op', label: 'Test', options: ['>', '>=', '<', '<=', '=', '<>'].map((o) => [o, o]), value: d.op },
    { kind: 'choice', key: 'all', label: 'Word', options: [['any', 'ANY'], ['all', 'ALL']], value: d.all ? 'all' : 'any' },
    ...(d.lists.length > 1 ? [{ kind: 'choice' as const, key: 'list', label: 'List', options: d.lists.map((l, i): [string, string] => [String(i), l.name]) }] : []),
  ],
  make: (d, input) => {
    const x = Number(input.x ?? d.x)
    const op = input.op ?? d.op
    const all = (input.all ?? (d.all ? 'all' : 'any')) === 'all'
    const list = d.lists[Number(input.list ?? 0)].of
    const word = all ? 'ALL' : 'ANY'
    const f = net(`x ${op} ${word} (a list)`, 'SQL')
    const text = `${x} ${op} ${word} (${list.length ? list.map((v) => v ?? 'NULL').join(', ') : 'no row'})`
    const tick = d.max / 90
    const real = [...new Set(list.filter((v): v is number => v !== null))].sort((a, b) => a - b)
    /** Where x would make the whole test true: between two neighbours on the line nothing changes, so a try in each stretch is enough. */
    const good = (): Bar[] => {
      const cuts = [0, ...real, d.max]
      const out: Bar[] = []
      cuts.slice(1).forEach((to, i) => {
        const from = cuts[i]
        if (to <= from || anyAll(all, (from + to) / 2, op, list) !== true) return
        const last = out.at(-1)
        if (last && last.to === from && anyAll(all, from, op, list) === true) last.to = to
        else out.push({ id: `g${i}`, from, to, label: 'true here', tag: '', tone: 'done' })
      })
      for (const v of real) if (anyAll(all, v, op, list) === true && !out.some((b) => v >= b.from && v <= b.to)) out.push({ id: `p${v}`, from: Math.max(0, v - tick), to: Math.min(d.max, v + tick), label: String(v), tag: '', tone: 'done' })
      return out
    }
    const draw = (upto: number, end: boolean): LinePanel => ({
      id: 'line',
      kind: 'line',
      title: d.unit,
      max: d.max,
      ticks: [{ at: 0, label: '0' }, ...real.filter((v) => v > 0 && v < d.max).map((v) => ({ at: v, label: String(v) })), { at: d.max, label: String(d.max) }],
      rows: [
        { id: 'list', name: 'list', bars: real.map((v) => ({ id: `v${v}`, from: Math.max(0, v - tick), to: Math.min(d.max, v + tick), label: '', tone: (!end && list[upto] === v ? 'now' : 'seen') as Tone })) },
        { id: 'good', name: 'x may be', bars: end ? good() : [] },
      ],
      pointer: { at: x, label: `x = ${x}` },
    })
    const tests = (upto: number): RelPanel => ({
      id: 'tests',
      kind: 'rel',
      beside: true,
      tables: [{
        id: 't',
        name: 'one test for each value',
        cols: [{ id: 'v', name: 'list' }, { id: 't', name: 'the test' }, { id: 'a', name: 'answer' }],
        rows: list.map((v, i) => ({
          id: String(i),
          tone: i === upto ? 'now' : undefined,
          mark: i <= upto ? MARK(compare(x, op, v)) : undefined,
          cells: [v === null ? null : String(v), i <= upto ? `${x} ${op} ${v ?? 'NULL'}` : BLANK, i <= upto ? TRUTH(compare(x, op, v)) : BLANK],
        })),
        more: list.length ? undefined : 'the list has no row',
      }],
    })
    const q = (lit: string[]) => statement('q', text, lit)
    f.step(`${word}: ${all ? 'every single test must be true' : 'one true test is enough'}`, `The value ${x} is compared with each value of the list. ${all ? 'ALL joins the answers with AND.' : 'ANY joins the answers with OR.'}`, [q([word]), draw(-1, false), tests(-1)])
    list.forEach((v, i) => {
      const t = compare(x, op, v)
      const before = anyAll(all, x, op, list.slice(0, i)) === !all
      f.step(`${x} ${op} ${v ?? 'NULL'} is ${TRUTH(t)}`, before ? 'The whole test was decided before this value. It changes nothing.' : t === null ? 'NULL means not known. So nobody can say how this test ends.' : t === all ? (all ? 'This one is passed. ALL goes on to the next value.' : 'This one does not help. Another may.') : `One ${t} test decides it: the others cannot change the answer.`, [q([v === null ? 'NULL' : String(v)].map((s) => (text.indexOf(s) < text.indexOf('(') ? `${s}#2` : s))), draw(i, false), tests(i)])
    })
    const t = anyAll(all, x, op, list)
    const limit = real.length && !list.includes(null) && /[<>]=?$/.test(op) && op !== '<>' ? ` ${op} ${word} is the same as ${op} ${(op[0] === '>') === all ? 'the largest' : 'the smallest'}, here ${(op[0] === '>') === all ? real.at(-1) : real[0]}.` : ''
    const why = !list.length ? (all ? 'Nobody is on the list who could make a test false. So ALL is true.' : 'Nobody is on the list who could make a test true. So ANY is false.') : t === null ? `No test decides it, and one answer is not known. WHERE lets only true pass.` : `${all ? (t ? 'Every test is true.' : 'At least one test is false.') : t ? 'At least one test is true.' : 'No test is true.'}${limit}`
    f.step(`The whole test is ${TRUTH(t)}`, why, [q([]), draw(-1, true), tests(list.length)], { result: TRUTH(t) })
    return f.done()
  },
})

/* ------------------------------------------------------------- for all */

/** Division: for each one, the list of what is needed is crossed off; whoever has nothing left over passes. */
interface Division extends Answered {
  /** need: what is required (its key first). who: the candidates (key first). have: (key of a candidate, key of a thing). answer: the keys PostgreSQL gives for the whole question. */
  asks: { need: string; who: string; have: string; answer: string }
  names: [need: string, who: string]
  /** The column of `who` a step calls the candidate by. */
  called: string
  /** Also nothing else than the list: the same set. */
  only?: boolean
  query?: string
  /** Pieces of the query: what is needed, and what is there. */
  lit?: [string, string]
  start: string
  end: string
}

const division = view<Division>({
  problems: (d) => (d.got?.need && d.got.who && d.got.have && d.got.answer && d.start && d.end ? [] : ['data needs asks.need, who, have and answer, "start" and "end"']),
  make: (d) => {
    const g = d.got!
    const f = net('Cross the list off', 'SQL')
    const need = table('need', g.need, d.names[0])
    const who = table('who', g.who, d.names[1])
    const ids = need.rows.map((r) => r.id)
    const has = new Map(who.rows.map((r) => [r.id, g.have.rows.filter((h) => h[0] === r.id).map((h) => print(h[1]))]))
    const lacks = (id: string) => ids.filter((x) => !has.get(id)!.includes(x))
    const extra = (id: string) => (d.only ? has.get(id)!.filter((x) => !ids.includes(x)) : [])
    const pass = (id: string) => !lacks(id).length && !extra(id).length
    const mine = who.rows.filter((r) => pass(r.id)).map((r) => r.id).sort().join()
    const theirs = g.answer.rows.map((r) => print(r[0])).sort().join()
    if (mine !== theirs) throw new Error(`crossing off gives ${mine || 'nobody'}, PostgreSQL gives ${theirs || 'nobody'}`)
    const at = g.who.cols.indexOf(d.called)
    const told = new Set<string>()
    const left = (now?: string): RelTable => ({
      ...who,
      cols: [...who.cols, { id: 'rest', name: 'left over' }],
      rows: who.rows.map((r) => {
        const known = told.has(r.id)
        const rest = [...lacks(r.id), ...extra(r.id).map((x) => `+${x}`)].join(' ')
        return { ...r, tone: r.id === now ? 'now' : known && !pass(r.id) ? 'gone' : undefined, mark: known ? (pass(r.id) ? 'yes' : 'no') : undefined, cells: [...r.cells, known ? rest || 'nothing' : BLANK] }
      }),
    })
    const right = (id?: string): RelTable => ({
      ...need,
      rows: need.rows.map((r) => ({ ...r, tone: id === undefined ? undefined : lacks(id).includes(r.id) ? 'bad' : 'gone', mark: id === undefined || lacks(id).includes(r.id) ? undefined : 'yes' })),
    })
    const q = (k?: 0 | 1): Panel[] => (d.query ? [statement('q', tidy(d.query), d.lit && k !== undefined ? [d.lit[k]] : [])] : [])
    const rel = (tables: RelTable[]): RelPanel => ({ id: 'rel', kind: 'rel', beside: !!d.query, tables })
    f.step('The list of what is needed', d.start, [...q(0), rel([left(), right()])], { result: `${ids.length} needed` })
    for (const r of who.rows) {
      const [l, e] = [lacks(r.id), extra(r.id)]
      const name = print(r.cells[at] as Cell)
      told.add(r.id)
      f.step(
        pass(r.id) ? `${name}: nothing is left over` : l.length ? `${name}: ${l.join(', ')} ${l.length === 1 ? 'is' : 'are'} left over` : `${name}: ${e.join(', ')} is too much`,
        !ids.length && pass(r.id) ? 'The list has no line. Nothing can be missing.' : `${has.get(r.id)!.length ? `${name} has ${has.get(r.id)!.join(', ')}.` : `${name} has nothing, so nothing is crossed off.`} ${pass(r.id) ? 'Every line of the list is crossed off, so there is none without a tick.' : l.length ? 'A line without a tick is enough to fail.' : 'The whole list is there, and something else as well.'}`,
        [...q(1), rel([left(r.id), right(r.id)])],
        { result: pass(r.id) ? 'passes' : 'does not pass' },
      )
    }
    f.step(d.only ? 'Nothing left over on either side: the same set' : 'An empty rest means: every one', d.end, [...q(), rel([left(), right()])], { result: `${rows(g.answer.rows.length)}` })
    return f.done()
  },
})

/* ---------------------------------------------------------------- sets */

const OPS = ['UNION', 'INTERSECT', 'EXCEPT', 'UNION ALL', 'INTERSECT ALL', 'EXCEPT ALL'] as const
type Op = (typeof OPS)[number]
/** How often a row stands in the answer, when it comes m times on the left and n times on the right. */
export const copies = (op: Op, m: number, n: number): number =>
  ({ UNION: m + n ? 1 : 0, INTERSECT: m && n ? 1 : 0, EXCEPT: m && !n ? 1 : 0, 'UNION ALL': m + n, 'INTERSECT ALL': Math.min(m, n), 'EXCEPT ALL': Math.max(m - n, 0) })[op]

interface Sets extends Answered {
  /** a and b: the two answers, sorted. Then one query for each operation offered, by its name: "UNION ALL". */
  asks: { a: string; b: string } & Record<string, string>
  names: [string, string]
  op: Op
  end?: Partial<Record<Op, string>>
}
const RULE: Record<Op, [string, string]> = {
  UNION: ['one of each value on either side', 'UNION asks only whether a value is there at all. So every value stands once.'],
  INTERSECT: ['one of each value on both sides', 'INTERSECT keeps a value when both sides have it, and writes it once.'],
  EXCEPT: ['one of each value only on the left', 'A single copy on the right removes all copies on the left.'],
  'UNION ALL': ['m + n copies', 'UNION ALL compares nothing. It puts one list under the other.'],
  'INTERSECT ALL': ['the smaller of m and n', 'INTERSECT ALL makes pairs, one from each side. Each pair gives one row.'],
  'EXCEPT ALL': ['m − n copies, never below 0', 'EXCEPT ALL makes pairs and throws them away. What found no partner on the left stays.'],
}

const sets = view<Sets>({
  problems: (d) => {
    if (!d.got?.a || !d.got.b) return ['data needs asks.a and asks.b']
    const ops = OPS.filter((o) => d.got![o])
    if (!ops.includes(d.op)) return ['"op" is one of the operations in "asks"']
    // What the view says must be what PostgreSQL says, for every operation offered.
    const count = (r: Rows) => r.rows.reduce((m, x) => m.set(JSON.stringify(x), (m.get(JSON.stringify(x)) ?? 0) + 1), new Map<string, number>())
    const [a, b] = [count(d.got.a), count(d.got.b)]
    return ops.flatMap((o) => {
      const c = count(d.got![o])
      return [...new Set([...a.keys(), ...b.keys()])].filter((k) => copies(o, a.get(k) ?? 0, b.get(k) ?? 0) !== (c.get(k) ?? 0)).map((k) => `${o}: ${k} comes ${c.get(k) ?? 0} times`)
    })
  },
  controls: (d) => [{ kind: 'choice', key: 'op', label: 'Operation', options: OPS.filter((o) => d.asks[o]).map((o) => [o, o]), value: d.op }],
  make: (d, input) => {
    const g = d.got!
    const op = (input.op ?? d.op) as Op
    const f = net(`${op}, value by value`, 'SQL')
    const [a, b] = [table('a', g.a, d.names[0], g.a.cols), table('b', g.b, d.names[1], g.b.cols)]
    const base = (r: Rows) => rowIds(r, r.cols).map((id) => id.replace(/\+\d+$/, ''))
    const [ka, kb] = [base(g.a), base(g.b)]
    const values = [...new Set([...ka, ...kb])].sort((x, y) => x.localeCompare(y, 'en', { numeric: true }))
    const count = (ks: string[], v: string) => ks.filter((k) => k === v).length
    const m = (v: string) => count(ka, v)
    const n = (v: string) => count(kb, v)
    const nth = (ks: string[], i: number) => ks.slice(0, i).filter((k) => k === ks[i]).length
    const all = op.endsWith('ALL')
    /** Does this copy go into the answer? */
    const stays = (side: 0 | 1, i: number) => {
      const [ks, v] = side ? [kb, kb[i]] : [ka, ka[i]]
      const k = nth(ks, i)
      if (op === 'UNION ALL') return true
      if (op === 'UNION') return k === 0 && (side === 0 || !m(v))
      if (side) return false
      return op === 'INTERSECT ALL' ? k < n(v) : op === 'EXCEPT ALL' ? k >= n(v) : k < copies(op, m(v), n(v))
    }
    const text = `SELECT ${g.a.cols.join(', ')} FROM ${d.names[0]}\n${op}\nSELECT ${g.b.cols.join(', ')} FROM ${d.names[1]}`
    const q = statement('q', text, [`\n${op}\n`])
    const two = (tone: (side: 0 | 1, i: number) => Tone | undefined, links?: RelPanel['links']): RelPanel => ({
      id: 'rel', kind: 'rel', beside: true, links,
      tables: [a, b].map((t, s) => ({ ...t, rows: t.rows.map((r, i) => ({ ...r, tone: tone(s as 0 | 1, i) })) })),
    })
    f.step('Two finished lists', `Both queries have run: ${rows(ka.length)} and ${rows(kb.length)}.${new Set(ka).size < ka.length || new Set(kb).size < kb.length ? ' Equal rows are still there as often as they come.' : ''}`, [q, two(() => undefined)], { result: `${ka.length} and ${kb.length} rows` })
    const pairs = values.flatMap((v) => {
      const [x, y] = [ka.flatMap((k, i) => (k === v ? [i] : [])), kb.flatMap((k, i) => (k === v ? [i] : []))]
      return all ? x.slice(0, y.length).map((i, j) => [i, y[j]]) : x.length && y.length ? [[x[0], y[0]]] : []
    })
    if (op !== 'UNION ALL') f.step(all ? 'Pair the copies off, one by one' : 'Which values are on both sides?', all ? 'One copy on the left takes one copy on the right. Nobody is used twice.' : 'Without ALL only the value counts, not how often it comes.', [q, two((s, i) => (pairs.some((p) => p[s] === i) ? 'now' : undefined), pairs.map(([i, j]) => ({ a: `a:${a.rows[i].id}`, b: `b:${b.rows[j].id}`, tone: 'now' as const })))], { result: `${pairs.length} pair${pairs.length === 1 ? '' : 's'}` })
    f.step(`${op} keeps ${RULE[op][0]}`, RULE[op][1], [q, two((s, i) => (stays(s, i) ? 'done' : 'gone'))])
    const out: RelTable = {
      id: 'out', name: 'answer', cols: a.cols.map((c) => ({ ...c, tone: undefined })),
      rows: [a, b].flatMap((t, s) => t.rows.flatMap((r, i) => (stays(s as 0 | 1, i) ? [{ id: `${t.id}${r.id}`, cells: r.cells.map((c, k): RelCell => ({ v: c as Cell, from: `${t.id}:${r.id}:${t.cols[k].id}` })) }] : []))),
    }
    if (out.rows.length !== g[op].rows.length) throw new Error(`${op}: ${out.rows.length} rows on the stage, ${g[op].rows.length} from PostgreSQL`)
    const tally: RelTable = {
      id: 'tally', name: 'how often', cols: [{ id: 'v', name: 'value' }, { id: 'm', name: 'm' }, { id: 'n', name: 'n' }, { id: 'r', name: 'answer', tone: 'now' }],
      rows: values.map((v) => ({ id: v, cells: [v === 'NULL' ? null : v, String(m(v)), String(n(v)), String(copies(op, m(v), n(v)))] })),
    }
    f.step(`The answer has ${rows(out.rows.length)}`, d.end?.[op] ?? `m is how often a value stands in the first list, n in the second. The last column follows the rule: ${RULE[op][0]}.`, [q, { id: 'rel', kind: 'rel', beside: true, tables: [out, tally] }], { result: rows(out.rows.length) })
    return f.done()
  },
})

export const views: Views = { each, line, division, sets }
