/*
  SQL figures, part A, chapters 1 to 3: rows, conditions and values
  (docs/gate/notes-pipeline/sql.md). A view here is drawn as "rows/<name>"; how to
  write one: docs/ui/sql-figures.md.

    choices  the reader changes a clause, and the whole query is taken apart again
    names    which clause can use a name that SELECT gives with AS
    errors   broken queries, PostgreSQL's words, and the repaired query
    truth    AND, OR and NOT with an unknown side: try both and compare
    keep     one list, and which of its rows a condition, a LIMIT or a page takes
    span     a range on a line of numbers or days, and the rows inside it
    like     a LIKE pattern laid over a text, piece by piece
    sort     the first key makes frames, the second key sorts inside them
    branches a row falls through the branches of a CASE to the first that is true
    move     values on a line, and where a function puts each of them
    letters  texts with a number over each letter, and the letters a function takes
*/
import type { Answered } from '../../../sql/fill.ts'
import type { Rows } from '../../../sql/lens/trace.ts'
import { view, type Views } from '../../compiler/view.ts'
import { net, type LinePanel, type Panel, type Tone } from '../../network/picture.ts'
import { lens } from '../lens.ts'
import type { RelPanel, RelRow, RelTable, SqlPanel } from '../panels.ts'
import { statement, table, tidy } from '../tables.ts'

const BLANK = '\u00a0'
const rel = (...tables: RelTable[]): RelPanel => ({ id: 'rel', kind: 'rel', beside: true, tables })
const count = (n: number) => `${n === 0 ? 'no' : n} row${n === 1 ? '' : 's'}`
/** The rows of an answer by their place: an answer may hold one row many times. */
const answer = (r: Rows, name = 'the answer'): RelTable => {
  const t = table('out', r, name)
  return { ...t, rows: t.rows.map((x, i) => ({ ...x, id: String(i) })) }
}

/* -------------------------------------------------------------- choices */

/** `runs` holds one statement for each combination: "0-2" is the first option of the first choice with the third of the second. */
interface Choices extends Answered {
  choices: { label: string; options: string[] }[]
  /** The option of each choice when the figure opens: the first when left out. */
  open?: number[]
  rows?: number
}
const combos = (c: Choices['choices']): string[] => c.reduce<string[]>((all, x) => all.flatMap((k) => x.options.map((_, i) => (k ? `${k}-${i}` : String(i)))), [''])

const choices = view<Choices>({
  problems: (d) => {
    if (!d.choices?.length) return ['data needs "choices"']
    const none = combos(d.choices).filter((k) => !d.traces?.[k])
    return none.length ? [`"runs" has no statement for ${none.join(', ')}`] : []
  },
  controls: (d) => d.choices.map((c, i) => ({ kind: 'choice', key: `c${i}`, label: c.label, options: c.options.map((o, k): [string, string] => [String(k), o]), value: String(d.open?.[i] ?? 0) })),
  make: (d, input) => lens(d.traces![d.choices.map((_, i) => input[`c${i}`] ?? String(d.open?.[i] ?? 0)).join('-')], { rows: d.rows }),
})

/* ---------------------------------------------------------------- names */

type Clause = 'FROM' | 'WHERE' | 'GROUP BY' | 'HAVING' | 'SELECT' | 'ORDER BY'
const ORDER: Clause[] = ['FROM', 'WHERE', 'GROUP BY', 'HAVING', 'SELECT', 'ORDER BY']
/** Does the clause know a name given with AS? */
const KNOWS: Record<Clause, string> = { FROM: 'not yet', WHERE: 'not yet', 'GROUP BY': 'exception', HAVING: 'not yet', SELECT: 'made here', 'ORDER BY': 'yes' }

/** Statements that run stand in `asks`, by the place's number; those that fail stand in `script`. */
interface Names extends Answered {
  alias: string
  /** What the alias stands for. */
  means: string
  places: { name: string; clause: Clause; sql: string; why: string }[]
}

const failed = (d: Answered, sql: string) => {
  const i = d.script?.indexOf(sql) ?? -1
  return i < 0 ? undefined : d.states?.[i + 1]
}
/** The word an error points at. */
const wrong = (sql: string, at: number | undefined): { from: number; to: number; tone: Tone }[] =>
  at === undefined ? [] : [{ from: at, to: at + (/^(?:[\w.]+|"[^"]*"|'[^']*'|\S)/.exec(sql.slice(at))?.[0].length ?? 1), tone: 'bad' }]

/** Where each clause of a flat statement stands. */
const clauses = (sql: string): Map<Clause, [number, number]> => {
  const at = ORDER.map((c) => ({ c, i: sql.search(new RegExp(`^${c}\\b`, 'm')) })).filter((x) => x.i >= 0).sort((a, b) => a.i - b.i)
  return new Map(at.map((x, k) => [x.c, [x.i, x.i + sql.slice(x.i, at[k + 1]?.i).trimEnd().length]]))
}

const names = view<Names>({
  problems: (d) => (d.places ?? []).flatMap((p, i) => {
    const bad = failed(d, p.sql)
    if (!bad && !d.got?.[String(i)]) return [`place ${i} is neither in "asks" nor in "script"`]
    if (bad && !bad.error) return [`place ${i} stands in "script" but runs without an error`]
    if (!clauses(p.sql).has(p.clause)) return [`place ${i} has no line that begins with ${p.clause}`]
    return !bad && KNOWS[p.clause] === 'not yet' ? [`place ${i}: PostgreSQL finds the name in ${p.clause}`] : []
  }),
  controls: (d) => (d.places.length < 2 ? [] : [{ kind: 'choice', key: 'at', label: `Use ${d.alias} in`, options: d.places.map((p, i): [string, string] => [String(i), p.name]) }]),
  make: (d, input) => {
    const i = Number(input.at ?? 0)
    const p = d.places[i]
    const f = net('Which clause knows the name?', 'SQL')
    const at = clauses(p.sql)
    const here = ORDER.filter((c) => at.has(c))
    const bad = failed(d, p.sql)
    const seen: Clause[] = []
    const board = (now: Clause, tone: Tone): RelTable => ({
      id: 'k',
      name: 'in running order',
      cols: [{ id: 'c', name: 'clause' }, { id: 'n', name: `knows ${d.alias}` }],
      rows: here.map((c): RelRow => ({ id: c, tone: c === now ? tone : undefined, cells: [c, seen.includes(c) ? KNOWS[c] : BLANK] })),
    })
    const q = (now: Clause, tone: Tone, more: SqlPanel['lit'] = []): SqlPanel => ({
      id: 'q', kind: 'sql', text: p.sql,
      lit: more.length ? more : [...seen.filter((c) => c !== now).map((c) => ({ from: at.get(c)![0], to: at.get(c)![1], tone: 'seen' as const })), { from: at.get(now)![0], to: at.get(now)![1], tone }],
    })
    for (const c of here) {
      seen.push(c)
      const uses = c === p.clause
      if (uses && bad) {
        f.step(`${c} asks for ${d.alias}`, p.why, [q(c, 'bad', wrong(p.sql, bad.at)), rel(board(c, 'bad'))], { result: `ERROR: ${bad.error}` })
        return f.done()
      }
      const [title, why] = uses && c !== 'SELECT'
        ? [`${c} finds ${d.alias}`, p.why]
        : c === 'FROM' ? ['FROM runs first', `The columns of the table are known from here on. ${d.alias} is written further up, but nothing has been worked out yet.`]
          : c === 'SELECT' ? [`SELECT makes ${d.alias}`, `Now ${d.means} is worked out for each row and gets its name. Every clause that runs later can use it.`]
            : [`${c} needs only columns of the table`, `So it does not matter that ${d.alias} does not exist yet.`]
      f.step(title, why, [q(c, 'now'), rel(board(c, 'now'))])
    }
    const got = d.got![String(i)]
    f.step('It runs', `Each clause used only names that it knows.`, [q(here.at(-1)!, 'seen'), rel(answer(got))], { result: count(got.rows.length) })
    return f.done()
  },
})

/* --------------------------------------------------------------- errors */

/** `script` holds the broken statements, `asks` the repaired ones by their number. */
interface Broken extends Answered {
  broken: { name: string; /** What PostgreSQL's words mean. */ means: string; /** What was changed. */ say: string }[]
}

const errors = view<Broken>({
  problems: (d) => (d.broken ?? []).flatMap((b, i) => (!d.script?.[i] || !d.states?.[i + 1].error ? [`"${b.name}": statement ${i} of "script" must fail`] : !d.got?.[String(i)] ? [`"${b.name}": asks has no "${i}"`] : [])),
  controls: (d) => (d.broken.length < 2 ? [] : [{ kind: 'choice', key: 'q', label: 'Broken query', options: d.broken.map((b, i): [string, string] => [String(i), b.name]) }]),
  make: (d, input) => {
    const i = Number(input.q ?? 0)
    const [b, st, sql, fix] = [d.broken[i], d.states![i + 1], d.script![i], tidy(d.asks![String(i)])]
    const f = net('Reading an error message', 'SQL')
    const line = st.at === undefined ? 0 : sql.slice(0, st.at).split('\n').length
    f.step('Something is wrong here', 'Read the statement. Can you see it before PostgreSQL says it?', [{ id: 'q', kind: 'sql', text: sql }])
    f.step(st.at === undefined ? 'What PostgreSQL says' : `It points at line ${line}`, b.means, [{ id: 'q', kind: 'sql', text: sql, lit: st.at === undefined ? [{ from: 0, to: sql.length, tone: 'bad' }] : wrong(sql, st.at) }], { result: `ERROR: ${st.error}` })
    // What is new in the repaired statement: from the first letter that differs to the last.
    let from = 0
    while (from < fix.length && fix[from] === sql[from]) from++
    let end = 0
    while (end < fix.length - from && end < sql.length - from && fix.at(-1 - end) === sql.at(-1 - end)) end++
    while (from > 0 && /\w/.test(fix[from - 1])) from--
    let to = fix.length - end
    while (to < fix.length && /\w/.test(fix[to])) to++
    f.step('Repaired', b.say, [{ id: 'q', kind: 'sql', text: fix, lit: to > from ? [{ from, to, tone: 'now' }] : [] }, rel(answer(d.got![String(i)]))], { result: count(d.got![String(i)].rows.length) })
    return f.done()
  },
})

/* ---------------------------------------------------------------- truth */

type Three = 'true' | 'false' | 'unknown'
const THREE: Three[] = ['true', 'false', 'unknown']
/** asks.all: PostgreSQL's own answers, (p, q, p AND q, p OR q) for all nine pairs, as true, false and unknown. */
interface Truths extends Answered {
  asks: { all: string }
  open?: [Three, 'AND' | 'OR', Three]
}

const truth = view<Truths>({
  problems: (d) => (d.got?.all.rows.length === 9 ? [] : ['asks.all must give nine rows: p, q, p AND q, p OR q']),
  controls: (d) => [
    { kind: 'choice', key: 'p', label: 'Left', options: THREE.map((t) => [t, t]), value: d.open?.[0] ?? 'unknown' },
    { kind: 'choice', key: 'op', label: 'Word', options: [['AND', 'AND'], ['OR', 'OR']], value: d.open?.[1] ?? 'AND' },
    { kind: 'choice', key: 'q', label: 'Right', options: THREE.map((t) => [t, t]), value: d.open?.[2] ?? 'false' },
  ],
  make: (d, input) => {
    const [p, op, q] = [(input.p ?? d.open?.[0] ?? 'unknown') as Three, (input.op ?? d.open?.[1] ?? 'AND') as 'AND' | 'OR', (input.q ?? d.open?.[2] ?? 'false') as Three]
    const rows = d.got!.all.rows
    const says = (a: Three, b: Three) => rows.find((r) => r[0] === a && r[1] === b)![op === 'AND' ? 2 : 3] as Three
    const f = net('Three answers: true, false, unknown', 'SQL')
    const each = (t: Three): Three[] => (t === 'unknown' ? ['true', 'false'] : [t])
    const pairs = each(p).flatMap((a) => each(q).map((b) => [a, b, says(a, b)] as const))
    const open = p === 'unknown' || q === 'unknown'
    const all = new Set(pairs.map((x) => x[2]))
    const end = says(p, q)
    if ((all.size > 1 ? 'unknown' : [...all][0]) !== end) throw new Error(`trying both does not give PostgreSQL's ${end}`)
    const tryIt = (done: boolean): RelTable => ({
      id: 't',
      name: open ? 'if it were known' : 'both are known',
      cols: [{ id: 'p', name: 'left' }, { id: 'o', name: BLANK }, { id: 'q', name: 'right' }, { id: 'r', name: 'gives' }],
      rows: pairs.map(([a, b, r], i): RelRow => ({ id: String(i), cells: [p === 'unknown' ? { v: a, tone: 'seen' } : a, op, q === 'unknown' ? { v: b, tone: 'seen' } : b, done ? { v: r, tone: 'now' } : BLANK] })),
    })
    const grid = (): RelTable => ({
      id: 'g',
      name: `${op}, all nine`,
      cols: [{ id: 'h', name: op }, ...THREE.map((t) => ({ id: t, name: t }))],
      rows: THREE.map((a): RelRow => ({ id: a, cells: [a, ...THREE.map((b) => (a === p && b === q ? { v: says(a, b), tone: 'now' as const } : says(a, b)))] })),
    })
    const head = (t: string): Panel => ({ id: 'q', kind: 'sql', text: t })
    const ask = `${p} ${op} ${q}`
    if (open) f.step('Unknown is true or false, nobody knows which', `So write down every case that is possible: ${pairs.length} here.`, [head(ask), rel(tryIt(false))])
    f.step(open ? 'Work out each case' : `${op} of two known answers`, op === 'AND' ? 'AND is true only when both sides are true.' : 'OR is true as soon as one side is true.', [head(ask), rel(tryIt(true))])
    if (open) f.step(all.size > 1 ? 'The cases disagree' : 'All cases agree', all.size > 1 ? 'The answer depends on the value that nobody knows. So it is not known either.' : `Whatever the missing value is, the answer is ${end}. The other side has decided alone.`, [head(ask), rel(tryIt(true))], { result: `${ask} is ${end}` })
    f.step('Its place among all nine', op === 'AND' ? 'One false is enough for false. Without a false, one unknown is enough for unknown.' : 'One true is enough for true. Without a true, one unknown is enough for unknown.', [head(ask), rel(grid())], { result: end })
    return f.done()
  },
})

/* ----------------------------------------------------------------- keep */

/** asks.all: the whole list. asks "0", "1" …: what each statement takes; its first column (or `key`) names the rows of the list. */
interface Keep extends Answered {
  key?: string[]
  /** What stands over the list. */
  over: string
  start: string
  soft?: string[]
  variants: { name: string; sql: string; why: string; /** Rows that are read before the last one is found; the others are not touched. */ read?: number }[]
  label: string
}

const keep = view<Keep>({
  problems: (d) => [...(!d.got?.all ? ['data needs asks.all'] : []), ...(d.variants ?? []).flatMap((_, i) => (d.got?.[String(i)] ? [] : [`asks has no "${i}"`]))],
  controls: (d) => (d.variants.length < 2 ? [] : [{ kind: 'choice', key: 'v', label: d.label, options: d.variants.map((v, i): [string, string] => [String(i), v.name]) }]),
  make: (d, input) => {
    const i = Number(input.v ?? 0)
    const v = d.variants[i]
    const f = net('Which rows are taken', 'SQL')
    const all = table('all', d.got!.all, d.over, d.key, d.soft)
    const took = new Set(table('t', d.got![String(i)], '', d.key?.filter((k) => d.got![String(i)].cols.includes(k))).rows.map((r) => r.id))
    for (const k of took) if (!all.rows.some((r) => r.id === k)) throw new Error(`the row ${k} of "${v.name}" is not in the list`)
    const q = statement('q', tidy(v.sql))
    f.step(count(all.rows.length).replace(/^./, (x) => x.toUpperCase()), d.start, [q, rel(all)])
    f.step(`${v.name}: ${count(took.size)}`.slice(0, 60), v.why, [q, rel({ ...all, rows: all.rows.map((r, n) => ({ ...r, tone: took.has(r.id) ? 'now' : v.read && n < v.read ? 'seen' : 'gone', mark: took.has(r.id) ? 'yes' : v.read && n >= v.read ? undefined : 'no' })) })], { result: v.read ? `${v.read} read, ${took.size} kept` : count(took.size) })
    return f.done()
  },
})

/* ----------------------------------------------------------------- span */

/** asks.points: (name of a row, its place on the line as a number, more columns to show). asks "0", "1" …: the names each statement keeps. */
interface Span extends Answered {
  from: number
  to: number
  ticks: [at: number, label: string][]
  start: string
  label: string
  /** What stands on the line. */
  what: string
  /** `bars`: the stretches the condition covers, from and to. */
  variants: { name: string; sql: string; bars: [number, number][]; why: string; end: string }[]
}

const span = view<Span>({
  problems: (d) => [...(!d.got?.points ? ['data needs asks.points'] : []), ...(d.variants ?? []).flatMap((_, i) => (d.got?.[String(i)] ? [] : [`asks has no "${i}"`]))],
  controls: (d) => (d.variants.length < 2 ? [] : [{ kind: 'choice', key: 'v', label: d.label, options: d.variants.map((v, i): [string, string] => [String(i), v.name]) }]),
  make: (d, input) => {
    const i = Number(input.v ?? 0)
    const v = d.variants[i]
    const f = net('A range on a line', 'SQL')
    const size = d.to - d.from
    const { cols, rows } = d.got!.points
    const kept = new Set(d.got![String(i)].rows.map((r) => r[0]))
    const at = rows.map((r) => Number(r[1]))
    const line = (bars: boolean, done: boolean): LinePanel => ({
      id: 'l', kind: 'line', max: size, ticks: d.ticks.map(([x, label]) => ({ at: x - d.from, label })),
      rows: [
        { id: 'p', name: d.what, bars: rows.map((r, k) => ({ id: `p${r[0]}`, from: Math.max(0, at[k] - d.from - size * 0.005), to: Math.min(size, at[k] - d.from + size * 0.005), label: '', tone: !done ? undefined : kept.has(r[0]) ? 'now' : 'gone' })) },
        { id: 'c', name: 'the condition', bars: bars ? v.bars.map(([a, b], k) => ({ id: `c${k}`, from: Math.max(0, a - d.from), to: Math.min(size, b - d.from), label: '', tone: 'seen' as const })) : [] },
      ],
    })
    const list = (done: boolean): RelTable => {
      const t = table('r', { cols: cols.filter((_, c) => c !== 1), rows: rows.map((r) => r.filter((_, c) => c !== 1)) })
      return { ...t, rows: t.rows.map((r, k) => (done ? { ...r, tone: kept.has(rows[k][0]) ? undefined : 'gone', mark: kept.has(rows[k][0]) ? 'yes' : 'no' } : r)) }
    }
    const q = statement('q', tidy(v.sql))
    f.step('Every row has its place on the line', d.start, [q, line(false, false), rel(list(false))])
    f.step('The condition covers a part of it', v.why, [q, line(true, false), rel(list(false))])
    f.step(`${count(kept.size)} inside`.replace(/^./, (x) => x.toUpperCase()), v.end, [q, line(true, true), rel(list(true))], { result: `${kept.size} of ${rows.length}` })
    return f.done()
  },
})

/* ----------------------------------------------------------------- like */

/** The pieces of a pattern: %, a run of _, or letters. A backslash takes the meaning from the next sign. */
export function pieces(pattern: string): { k: 'any' | 'one' | 'text'; v: string; n: number }[] {
  const out: { k: 'any' | 'one' | 'text'; v: string; n: number }[] = []
  for (let i = 0; i < pattern.length; i++) {
    const c = pattern[i]
    const last = out.at(-1)
    if (c === '%') {
      if (last?.k !== 'any') out.push({ k: 'any', v: '%', n: 0 })
    } else if (c === '_') {
      if (last?.k === 'one') Object.assign(last, { v: `${last.v}_`, n: last.n + 1 })
      else out.push({ k: 'one', v: '_', n: 1 })
    } else {
      const t = c === '\\' ? pattern[++i] : c
      if (t === undefined) throw new Error('A pattern cannot end with a backslash.')
      if (last?.k === 'text') Object.assign(last, { v: last.v + t, n: last.n + 1 })
      else out.push({ k: 'text', v: t, n: 1 })
    }
  }
  return out
}
/** What each piece covers; when it does not fit, the pieces that did before the first that could not. */
export function cover(ps: ReturnType<typeof pieces>, text: string): { ok: boolean; parts: string[] } {
  let best: string[] = []
  const go = (i: number, at: number, parts: string[]): string[] | undefined => {
    if (parts.length > best.length) best = parts
    if (i === ps.length) return at === text.length ? parts : undefined
    const p = ps[i]
    if (p.k === 'any') {
      for (let to = at; to <= text.length; to++) {
        const r = go(i + 1, to, [...parts, text.slice(at, to)])
        if (r) return r
      }
      return undefined
    }
    const part = text.slice(at, at + p.n)
    return part.length === p.n && (p.k === 'one' || part === p.v) ? go(i + 1, at + p.n, [...parts, part]) : undefined
  }
  const r = go(0, 0, [])
  return r ? { ok: true, parts: r } : { ok: false, parts: best }
}

/** asks.names: the texts, one column. asks "0", "1" …: those each pattern of `tries` finds, by PostgreSQL. */
interface Like extends Answered {
  tries: string[]
  column: string
  /** The text to look at closely when the figure opens; the first when left out. */
  look?: string
}
const seen = (t: string) => (t === '' ? 'nothing' : t.replace(/ /g, '·'))

const like = view<Like>({
  problems: (d) => {
    if (!d.got?.names) return ['data needs asks.names']
    const names = d.got.names.rows.map((r) => r[0])
    return d.tries.flatMap((p, i) => {
      const ours = names.filter((n) => n !== null && cover(pieces(p), n).ok)
      const theirs = d.got![String(i)]?.rows.map((r) => r[0])
      return !theirs ? [`asks has no "${i}"`] : ours.length === theirs.length && ours.every((n) => theirs.includes(n)) ? [] : [`PostgreSQL finds others with ${p}`]
    })
  },
  controls: (d) => [
    { kind: 'text', key: 'p', label: 'Pattern', tries: d.tries, max: 16, empty: 'an empty pattern' },
    { kind: 'choice', key: 'n', label: 'Look at', options: d.got!.names.rows.map((r): [string, string] => [r[0]!, r[0]!]), value: d.look ?? d.got!.names.rows[0][0]! },
  ],
  make: (d, input) => {
    const pattern = input.p ?? d.tries[0]
    const text = input.n ?? d.look ?? d.got!.names.rows[0][0]!
    const ps = pieces(pattern)
    if (!ps.length) throw new Error('An empty pattern fits only an empty text.')
    if (ps.length > 9) throw new Error('Please a pattern with fewer pieces.')
    const c = cover(ps, text)
    const f = net('A pattern laid over a text', 'SQL')
    const names = d.got!.names.rows.map((r) => r[0]!)
    const q: Panel = { id: 'q', kind: 'sql', text: `WHERE ${d.column} LIKE '${pattern.replace(/'/g, "''")}'` }
    const board = (n: number, bad = false): RelTable => ({
      id: 'b', name: seen(text),
      cols: [{ id: 'p', name: 'piece' }, { id: 'm', name: 'wants' }, { id: 't', name: 'covers' }],
      rows: ps.map((p, i): RelRow => ({
        id: String(i),
        tone: i === n - 1 ? (bad ? 'bad' : 'now') : undefined,
        cells: [seen(p.v), p.k === 'any' ? 'any letters' : p.k === 'one' ? `${p.n} letter${p.n > 1 ? 's' : ''}` : 'these letters', i < n ? (bad && i === n - 1 ? 'no' : seen(c.parts[i])) : BLANK],
      })),
    })
    f.step('Take the pattern apart', '% stands for any number of letters, also for none. One _ stands for exactly one letter. Every other sign stands for itself.', [q, rel(board(0))])
    c.parts.forEach((part, i) => {
      const p = ps[i]
      f.step(p.k === 'any' ? `% covers ${part ? `“${seen(part)}”` : 'nothing'}`.slice(0, 60) : `${seen(p.v)} is found`, p.k === 'any' ? (i === ps.length - 1 ? 'It is the last piece, so it takes the whole rest.' : 'It takes as many letters as are needed for the pieces after it to fit.') : p.k === 'one' ? 'Any letter will do, a blank too. Only their number counts.' : 'The same letters stand there. Small and capital must agree as well.', [q, rel(board(i + 1))])
    })
    if (!c.ok) {
      const over = c.parts.length === ps.length
      f.step(over ? 'Letters are left over' : `${seen(ps[c.parts.length].v)} does not fit`, over ? 'The pattern is used up, the text is not. LIKE always wants the whole text.' : 'There is no way to lay the pieces so that this one fits as well.', [q, rel(over ? board(ps.length) : board(c.parts.length + 1, true))], { result: 'false' })
    }
    const hit = names.map((n) => cover(ps, n).ok)
    f.step('The same for every row', c.ok ? 'The whole text is covered, so the row stays. Each of the others is judged in the same way.' : 'This row goes. Each of the others is judged in the same way.', [q, rel({ id: 'n', cols: [{ id: 'n', name: d.column }], rows: names.map((n, i): RelRow => ({ id: n, cells: [n], tone: n === text ? 'seen' : hit[i] ? undefined : 'gone', mark: hit[i] ? 'yes' : 'no' })) })], { result: `${hit.filter(Boolean).length} of ${count(names.length)}` })
    return f.done()
  },
})

/* ----------------------------------------------------------------- move */

/** asks.points: (name of a row, its place on the line as a number, more columns to show). asks "0", "1" …: (name, the place afterwards, what is printed). */
interface Move extends Answered {
  from: number
  to: number
  ticks: [at: number, label: string][]
  start: string
  label: string
  /** `title` stands over the second step when “name moves them” does not fit. */
  variants: { name: string; title?: string; sql: string; why: string; end: string }[]
}

const move = view<Move>({
  problems: (d) => {
    const names = d.got?.points?.rows.map((r) => r[0]).join('|')
    if (names === undefined) return ['data needs asks.points']
    return (d.variants ?? []).flatMap((_, i) => (!d.got![String(i)] ? [`asks has no "${i}"`] : d.got![String(i)].rows.map((r) => r[0]).join('|') !== names ? [`asks "${i}" must give the rows of asks.points in the same order`] : []))
  },
  controls: (d) => (d.variants.length < 2 ? [] : [{ kind: 'choice', key: 'v', label: d.label, options: d.variants.map((v, i): [string, string] => [String(i), v.name]) }]),
  make: (d, input) => {
    const i = Number(input.v ?? 0)
    const v = d.variants[i]
    const f = net('Values that move on a line', 'SQL')
    const size = d.to - d.from
    const { cols, rows } = d.got!.points
    const goal = d.got![String(i)].rows
    const put = (x: string | null) => Math.min(size, Math.max(0, Number(x) - d.from))
    const dot = (id: string, at: number, tone?: Tone) => ({ id, from: Math.max(0, at - size * 0.007), to: Math.min(size, at + size * 0.007), label: '', tone })
    const line = (moved: boolean): LinePanel => ({
      id: 'l', kind: 'line', max: size, ticks: d.ticks.map(([x, label]) => ({ at: x - d.from, label })),
      rows: rows.map((r, k) => {
        const [a, b] = [put(r[1]), put(goal[k][1])]
        return { id: `p${r[0]}`, name: r[0]!, bars: !moved ? [dot(`a${k}`, a)] : [...(Math.abs(a - b) > size * 0.02 ? [{ id: `w${k}`, from: Math.min(a, b), to: Math.max(a, b), label: '', tone: 'seen' as const }] : []), dot(`b${k}`, b, 'now')] }
      }),
    })
    const shown = cols.map((_, c) => c).filter((c) => c !== 1)
    const list = (done: boolean): RelTable => {
      const t = table('r', { cols: [...shown.map((c) => cols[c]), d.got![String(i)].cols[2]], rows: rows.map((r, k) => [...shown.map((c) => r[c]), goal[k][2]]) })
      return { ...t, rows: t.rows.map((r) => ({ ...r, cells: r.cells.map((c, j) => (j < shown.length ? c : done ? { v: c as string | null, tone: 'now' as const } : BLANK)) })) }
    }
    const q = statement('q', tidy(v.sql))
    f.step('Each value has its place', d.start, [q, line(false), rel(list(false))])
    f.step((v.title ?? `${v.name} moves them`).slice(0, 60), v.why, [q, line(true), rel(list(false))])
    f.step('What is printed', v.end, [q, line(true), rel(list(true))], { result: count(rows.length) })
    return f.done()
  },
})

/* -------------------------------------------------------------- letters */

/** asks "0", "1" …: (the text, the number of the first letter taken, how many, what is printed). */
interface Letters extends Answered {
  start: string
  label: string
  column: string
  variants: { name: string; sql: string; why: string; end: string }[]
}

const letters = view<Letters>({
  problems: (d) =>
    (d.variants ?? []).flatMap((v, i) => {
      const r = d.got?.[String(i)]
      return !r ? [`asks has no "${i}"`] : r.rows.some((x) => x[0] === null || Number(x[1]) < 0) ? [`${v.name}: a text or a place is missing`] : []
    }),
  controls: (d) => (d.variants.length < 2 ? [] : [{ kind: 'choice', key: 'v', label: d.label, options: d.variants.map((v, i): [string, string] => [String(i), v.name]) }]),
  make: (d, input) => {
    const i = Number(input.v ?? 0)
    const v = d.variants[i]
    const f = net('Letters by their number', 'SQL')
    const { cols, rows } = d.got![String(i)]
    const wide = Math.max(...rows.map((r) => [...r[0]!].length))
    const board = (lit: boolean): RelTable => ({
      id: 'b', name: d.column,
      cols: Array.from({ length: wide }, (_, k) => ({ id: String(k + 1), name: String(k + 1) })),
      rows: rows.map((r): RelRow => ({
        id: r[0]!,
        cells: Array.from({ length: wide }, (_, k) => {
          const c = [...r[0]!][k]
          const inside = lit && k + 1 >= Number(r[1]) && k + 1 < Number(r[1]) + Number(r[2])
          return c === undefined ? BLANK : inside ? { v: seen(c), tone: 'now' as const } : seen(c)
        }),
      })),
    })
    const out: RelTable = { id: 'o', name: 'the answer', cols: [{ id: 'x', name: cols[3] }], rows: rows.map((r) => ({ id: r[0]!, cells: [r[3]] })) }
    const q = statement('q', tidy(v.sql))
    f.step('Every letter has a number', d.start, [q, rel(board(false))])
    f.step(`${v.name}`.slice(0, 60), v.why, [q, rel(board(true))])
    f.step('What is printed', v.end, [q, rel(board(true), out)], { result: count(rows.length) })
    return f.done()
  },
})

/* ----------------------------------------------------------------- sort */

/** asks: "start" the rows as stored; "0a", "1a" … sorted by the first key only; "0b" … by both. The first column names a row. */
interface Sort extends Answered {
  key?: string[]
  soft?: string[]
  variants: { name: string; /** The column of the first key, and of the second. */ by: [string, string]; one: string; two: string }[]
  sql: string
}

const sort = view<Sort>({
  problems: (d) => (d.got?.start ? (d.variants ?? []).flatMap((_, i) => ['a', 'b'].filter((x) => !d.got![`${i}${x}`]).map((x) => `asks has no "${i}${x}"`)) : ['data needs asks.start']),
  controls: (d) => (d.variants.length < 2 ? [] : [{ kind: 'choice', key: 'v', label: 'ORDER BY', options: d.variants.map((v, i): [string, string] => [String(i), v.name]) }]),
  make: (d, input) => {
    const i = Number(input.v ?? 0)
    const v = d.variants[i]
    const g = d.got!
    const f = net('Sorting by two keys', 'SQL')
    const t = (r: Rows, lit: string[], framed: boolean): RelTable => {
      const x = table('w', r, undefined, d.key, d.soft)
      const at = r.cols.indexOf(v.by[0])
      let n = 0
      return {
        ...x,
        cols: x.cols.map((c) => ({ ...c, soft: v.by.includes(c.name) ? undefined : c.soft, tone: lit.includes(c.name) ? 'seen' : undefined })),
        rows: x.rows.map((row, k) => { if (k && r.rows[k][at] !== r.rows[k - 1][at]) n++; return framed ? { ...row, group: String(n) } : row }),
      }
    }
    const text = `${tidy(d.sql)}\nORDER BY ${v.name}`
    const [one, two] = [v.name.split(', ')[0], v.name.split(', ')[1]]
    f.step('As they are stored', 'No order is promised here. Another day the rows may stand in another order.', [{ id: 'q', kind: 'sql', text }, rel(t(g.start, [], false))])
    f.step(`First key: ${one}`, v.one, [statement('q', text, [`ORDER BY ${one}`]), rel(t(g[`${i}a`], [v.by[0]], true))])
    f.step(`Second key: ${two}`, v.two, [{ id: 'q', kind: 'sql', text, lit: [{ from: text.length - two.length, to: text.length, tone: 'now' }] }, rel(t(g[`${i}b`], [v.by[1]], true))])
    f.step('The finished order', 'The first key decides. The second one speaks only where the first is equal.', [{ id: 'q', kind: 'sql', text }, rel(t(g[`${i}b`], [], false))], { result: count(g.start.rows.length) })
    return f.done()
  },
})

/* ------------------------------------------------------------- branches */

/** asks "0", "1" …: for each row its columns, then `hit` (the number of the branch, from 1; one more than there are for ELSE) and `label`. */
interface Branches extends Answered {
  variants: { name: string; branches: [when: string, then: string][]; end: string }[]
  /** The columns of the row that are tested. */
  tested: string[]
}

const branches = view<Branches>({
  problems: (d) => (d.variants ?? []).flatMap((_, i) => (!d.got?.[String(i)] ? [`asks has no "${i}"`] : ['hit', 'label'].filter((c) => !d.got![String(i)].cols.includes(c)).map((c) => `asks "${i}" has no column ${c}`))),
  controls: (d) => (d.variants.length < 2 ? [] : [{ kind: 'choice', key: 'v', label: 'Branches', options: d.variants.map((v, i): [string, string] => [String(i), v.name]) }]),
  make: (d, input) => {
    const i = Number(input.v ?? 0)
    const v = d.variants[i]
    const r = d.got![String(i)]
    const [hitAt, labelAt] = [r.cols.indexOf('hit'), r.cols.indexOf('label')]
    const f = net('A row falls through the branches', 'SQL')
    const plain: Rows = { cols: r.cols.filter((_, k) => k !== hitAt && k !== labelAt), rows: r.rows.map((x) => x.filter((_, k) => k !== hitAt && k !== labelAt)) }
    const base = table('r', plain)
    const left = (now: number): RelTable => ({
      ...base,
      cols: [...base.cols, { id: 'label', name: 'label' }],
      rows: base.rows.map((x, k) => ({ ...x, tone: k === now ? 'seen' : undefined, cells: [...x.cells.map((c, j) => (k === now && d.tested.includes(plain.cols[j]) ? { v: c as string | null, tone: 'now' as const } : c)), k < now ? r.rows[k][labelAt] : k === now ? { v: r.rows[k][labelAt], tone: 'now' as const } : BLANK] })),
    })
    const right = (hit?: number): RelTable => ({
      id: 'b',
      cols: [{ id: 'w', name: 'WHEN' }, { id: 't', name: 'THEN' }],
      rows: v.branches.map(([w, t], k): RelRow => ({ id: String(k), cells: [w, t], tone: hit === undefined || k > hit ? undefined : k === hit ? 'now' : 'gone', mark: hit === undefined || k > hit ? undefined : k === hit ? 'yes' : 'no' })),
    })
    f.step('Each row starts at the top', 'It asks one branch after the other and stops at the first that is true.', [rel(left(-1), right())])
    base.rows.forEach((x, k) => {
      const hit = Number(r.rows[k][hitAt]) - 1
      const last = v.branches[hit]
      if (!last) throw new Error(`the row ${x.id} reaches no branch; write the ELSE line as a branch`)
      const elsewhere = /^ELSE/.test(last[0])
      f.step(`${x.id}: ${r.rows[k][labelAt] ?? 'NULL'}`.slice(0, 60), elsewhere ? 'No branch is true, so the ELSE line gives the answer.' : hit ? `${hit === 1 ? 'The first branch is' : `The first ${hit} branches are`} not true, the next one is. Those below are not asked any more.` : 'The first branch is true already. The others are not asked.', [{ ...rel(left(k), right(hit)), links: [{ a: `r:${x.id}`, b: `b:${hit}`, tone: 'now' }] }])
    })
    f.step('One label for every row', v.end, [rel(left(base.rows.length), right())], { result: count(base.rows.length) })
    return f.done()
  },
})

export const views: Views = { choices, names, errors, truth, keep, span, like, move, letters, sort, branches }
