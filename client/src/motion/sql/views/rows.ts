/*
  SQL figures, part A, chapters 1 to 3: rows, conditions and values
  (docs/gate/notes-pipeline/sql.md). A view here is drawn as "rows/<name>"; how to
  write one: docs/ui/sql-figures.md.

    choices  the reader changes a clause, and the whole query is taken apart again
    names    which clause can use a name that SELECT gives with AS
    errors   broken queries, PostgreSQL's words, and the repaired query
    truth    AND, OR and NOT with an unknown side: try both and compare
*/
import type { Answered } from '../../../sql/fill.ts'
import type { Rows } from '../../../sql/lens/trace.ts'
import { view, type Views } from '../../compiler/view.ts'
import { net, type Panel, type Tone } from '../../network/picture.ts'
import { lens } from '../lens.ts'
import type { RelPanel, RelRow, RelTable, SqlPanel } from '../panels.ts'
import { table, tidy } from '../tables.ts'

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

export const views: Views = { choices, names, errors, truth }
