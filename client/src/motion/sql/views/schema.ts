/*
  SQL figures, part F, chapter 9: making and changing tables (docs/gate/notes-pipeline/sql.md).
  A view here is drawn as "schema/<name>"; how to write one: docs/ui/sql-figures.md.

    form       the answers on a paper form, and the line of CREATE TABLE each becomes
    blueprint  tables as lists of columns with types and keys, read from the catalogue
    enter      the reader puts one row together; the rules look at it in PostgreSQL's order
    gate       rows arrive at a table one by one; the rule that stops one is lit
    arrows     a change runs along foreign keys, one table after another
    flow       a script, with the cells that new values are read from
    refused    a task: which of these statements does PostgreSQL refuse?
    try        the reader puts a row together, and sees which rule stops it
    types      the same values offered to one type after another: what does it keep?

  Every row, every refusal and every order of events comes from PostgreSQL's answers.
*/
import type { Answered } from '../../../sql/fill.ts'
import { statements, tokens } from '../../../sql/lens/tokens.ts'
import type { Rows } from '../../../sql/lens/trace.ts'
import { view, type Input, type Views } from '../../compiler/view.ts'
import { net, type Tone } from '../../network/picture.ts'
import type { RelCell, RelPanel, RelRow, RelTable, SqlPanel } from '../panels.ts'
import { statement, table, tidy } from '../tables.ts'

type State = NonNullable<Answered['states']>[number]
type Keys = Record<string, string[]>
/** "table:row", a line between two of them, and "table:row:column" for a cell. */
type Line = [a: string, b: string, tone?: Tone]

const rel = (tables: RelTable[], links?: Line[]): RelPanel => ({ id: 'rel', kind: 'rel', beside: true, tables, links: links?.map(([a, b, tone]) => ({ a, b, tone: tone ?? 'now' })) })
const said = (s: State) => (s.error ? `ERROR: ${s.error}` : s.said)
const plain = (c: RelCell) => (c !== null && typeof c === 'object' ? c.v : c)
/** The whole statement in red when it was refused. */
const ran = (text: string, s: State, lit: string[] = []): SqlPanel => {
  const q = statement('q', tidy(text), lit)
  return s.error && !lit.length ? { ...q, lit: [{ from: 0, to: q.text.length, tone: 'bad' }] } : q
}
const createOf = (setup: string | undefined, name: string) => {
  const found = statements(setup ?? '').find((s) => new RegExp(`^create table ${name}\\b`, 'i').test(s.text))
  if (!found) throw new Error(`"setup" has no CREATE TABLE ${name}`)
  return found.text
}

/** A table after a statement: new rows and changed cells are lit, and a row that has just gone stands in grey where it was. */
function after(id: string, was: Rows, now: Rows, key?: string[], name = id): RelTable & { fresh: string[]; gone: string[]; changed: string[] } {
  const [a, b] = [table(id, was, name, key), table(id, now, name, key)]
  const old = new Map(a.rows.map((r) => [r.id, r]))
  const here = new Set(b.rows.map((r) => r.id))
  const place = b.cols.map((c) => a.cols.findIndex((x) => x.id === c.id))
  const [fresh, gone, changed]: string[][] = [[], [], []]
  const rows: RelRow[] = b.rows.map((r) => {
    const o = old.get(r.id)
    if (!o) {
      fresh.push(r.id)
      return { ...r, tone: 'now' }
    }
    const cells = r.cells.map((c, j): RelCell => (place[j] < 0 || c !== o.cells[place[j]] ? { v: plain(c), tone: 'now' } : c))
    if (cells.some((c, j) => c !== r.cells[j])) changed.push(r.id)
    return { ...r, cells }
  })
  const same = a.cols.length === b.cols.length && place.every((p, j) => p === j)
  if (same) a.rows.forEach((r, j) => {
    if (here.has(r.id)) return
    gone.push(r.id)
    rows.splice(Math.min(j, rows.length), 0, { ...r, tone: 'gone', mark: 'no' })
  })
  return { ...b, cols: b.cols.map((c, j) => (place[j] < 0 ? { ...c, tone: 'now' as const } : c)), rows, fresh, gone, changed }
}
const softly = (t: RelTable, soft: string[] = []): RelTable => ({ ...t, cols: t.cols.map((c) => (soft.includes(c.id!) ? { ...c, soft: true } : c)) })
const bare = ({ id, name, cols, rows, more, tone }: RelTable): RelTable => ({ id, name, cols, rows, more, tone })

/** The rows an INSERT … VALUES brings, as they are written. */
function brought(sql: string, all: string[]): Rows {
  const ts = tokens(sql)
  const at = ts.findIndex((t) => t.k === 'word' && t.v === 'values')
  if (!ts.length || ts[0].v !== 'insert' || at < 0) throw new Error(`“${sql.slice(0, 30)}” is not an INSERT … VALUES`)
  const names = ts.slice(0, at).filter((t) => t.depth === 1 && t.k === 'word').map((t) => t.v)
  const rows: (string | null)[][] = []
  let from = -1
  for (const t of ts.slice(at + 1)) {
    if (t.depth === 0 && t.k === 'word') break
    if (t.k === '(' && t.depth === 0) {
      rows.push([])
      from = t.to
    } else if (from >= 0 && ((t.k === ',' && t.depth === 1) || (t.k === ')' && t.depth === 0))) {
      const v = sql.slice(from, t.from).trim()
      rows.at(-1)!.push(/^null$/i.test(v) ? null : (/^(?:date\s+)?'([^]*)'$/i.exec(v)?.[1].replace(/''/g, "'") ?? v))
      from = t.k === ')' ? -1 : t.to
    }
  }
  return { cols: names.length ? names : all.slice(0, rows[0].length), rows }
}

/* ------------------------------------------------------------------ form */

interface Form extends Answered {
  script: string[]
  watch: Record<string, string>
  /** What stands on the paper, in the order of the lines of CREATE TABLE, and why the line reads as it does. */
  form: { field: string; answer: string; title: string; why: string }[]
  /** Columns that may go where the stage is narrow. */
  soft?: string[]
  /** The step before, the one that makes the table, and the one that puts the first row in. */
  start: string
  made: [title: string, why: string]
  filled: [title: string, why: string]
}

/* ------------------------------------------------------------- blueprint */

interface Blueprint extends Answered {
  /** Columns tbl, col, type and rule, from the catalogue; `rule` is short: "key", "→ dept", "required". */
  asks: { columns: string } & Record<string, string>
  steps: { title: string; text: string; show: string[]; lit?: string[]; links?: Line[]; result?: string }[]
}

/* ------------------------------------------------------------------ gate */

interface Gate extends Answered {
  setup: string
  /** The table the rows want to enter. */
  of: string
  script: string[]
  watch: Record<string, string>
  keys?: Keys
  start: string
  /** For each statement: the rule of CREATE TABLE it is about, the cell it looks at, a question first when there is time to think. */
  say: { title: string; why: string; rule?: string | string[]; cell?: string; think?: string }[]
}

/* ----------------------------------------------------------------- enter */

interface Enter extends Answered {
  setup: string
  /** The table the row wants to enter; `watch` asks it, and the tables a rule looks into. */
  of: string
  watch: Record<string, string>
  keys?: Keys
  /** What the reader sets, column by column: the name on the button and the value as SQL writes it. */
  choices: { col: string; label: string; options: [name: string, sql: string][] }[]
  /** For every combination, the first choice turning slowest: the INSERT, then a statement that puts the table back. */
  script: string[]
  start: string
  /** The rules in the order PostgreSQL looks at them. `error` is a piece of its message when this one says no; `line` is the rule in CREATE TABLE. */
  rules: { error: string; line: string; cell?: string; ok: string; no: string }[]
  pass: [title: string, why: string]
}
const placeOf = (d: Enter, input: Input) => d.choices.reduce((n, c) => n * c.options.length + Math.max(0, c.options.findIndex(([name]) => name === input[c.col])), 0)

/* ---------------------------------------------------------------- arrows */

interface Arrows extends Answered {
  script: string[]
  watch: Record<string, string>
  keys?: Keys
  /** Columns that may go where the stage is narrow. */
  soft?: Record<string, string[]>
  /** Which column points where: ["emp", "dept_id", "dept"]; the key is the first column there unless it is named. */
  refs: [from: string, col: string, to: string, key?: string][]
  /** Stories the reader may choose between; each a stretch of `script` that starts from its own tables. */
  stories: { name: string; /** Said over the statement: the line that makes the difference. */ line?: string; from?: number; to?: number; start: string; say: { aim: [string, string]; hit?: string[]; waves: [string, string][] }[] }[]
}

/** The lines there are now, from every value that points to the row that has it. */
function lines(refs: Arrows['refs'], tables: RelTable[]): Line[] {
  return refs.flatMap(([from, col, to, key]) => {
    const [a, b] = [tables.find((t) => t.id === from), tables.find((t) => t.id === to)]
    if (!a || !b) return []
    const i = a.cols.findIndex((c) => c.id === col)
    const j = key ? b.cols.findIndex((c) => c.id === key) : 0
    if (i < 0 || j < 0) throw new Error(`there is no line from ${from}.${col} to ${to}`)
    return a.rows.flatMap((r): Line[] => {
      const v = plain(r.cells[i])
      const end = v === null ? undefined : b.rows.find((x) => plain(x.cells[j]) === v)
      return end ? [[`${from}:${r.id}`, `${to}:${end.id}`, 'seen']] : []
    })
  })
}

function runArrows(d: Arrows, input: Input) {
  const run = d.stories.find((r) => r.name === input.run) ?? d.stories[0]
  const [first, last] = [run.from ?? 0, run.to ?? d.script.length]
  const names = Object.keys(d.watch)
  const f = net('A change runs along the arrows', 'SQL')
  const at = (k: number) => names.map((w) => table(w, d.states![k].tables[w], w, d.keys?.[w], d.soft?.[w]))
  const shown = (sql: string, s?: State): SqlPanel => {
    const head = run.line ? `-- ${run.line}\n` : ''
    const q = statement('q', head + tidy(sql))
    return { ...q, lit: s?.error ? [{ from: head.length, to: q.text.length, tone: 'bad' }] : [] }
  }
  const light = (ts: RelTable[], rows: Map<string, Tone>) => ts.map((t) => ({ ...t, rows: t.rows.map((r) => ({ ...r, tone: rows.get(`${t.id}:${r.id}`) ?? r.tone })) }))
  f.step('The arrows before', run.start, [shown(d.script[first]), rel(at(first), lines(d.refs, at(first)))])
  for (let k = first; k < last; k++) {
    const say = run.say[k - first]
    const st = d.states![k + 1]
    const was = at(k)
    const old = lines(d.refs, was)
    const diffs = names.map((w) => after(w, d.states![k].tables[w], st.tables[w], d.keys?.[w]))
    const touched = new Set(diffs.flatMap((t) => [...t.gone, ...t.changed, ...t.fresh].map((r) => `${t.id}:${r}`)))
    /** The rows the statement names itself: the ones a changed row does not hang on. */
    const own = [...touched].filter((r) => !old.some(([a, b]) => a === r && b !== r && touched.has(b)))
    let wave = say.hit ?? own
    const seen = new Set(wave)
    // An INSERT that is refused shows the row that wanted to enter.
    const want = st.error && /^\s*insert/i.test(d.script[k]) ? /into\s+(\w+)/i.exec(d.script[k])![1] : undefined
    const tried = want === undefined ? was : was.map((t) => {
      if (t.id !== want) return t
      const row = brought(d.script[k], t.cols.map((c) => c.id!))
      return { ...t, rows: [...t.rows, ...row.rows.map((r, i): RelRow => ({ id: `new${i}`, tone: 'bad', mark: 'no', cells: t.cols.map((c) => r[row.cols.indexOf(c.id!)] ?? null) }))] }
    })
    f.step(say.aim[0], say.aim[1], [shown(d.script[k]), rel(light(was, new Map(wave.map((r) => [r, 'now']))), old.map(([a, b]) => [a, b, wave.includes(b) || wave.includes(a) ? 'now' : 'seen']))])
    if (st.error) {
      const [title, why] = say.waves[0]
      f.step(title, why, [shown(d.script[k], st), rel(light(tried, new Map(wave.map((r) => [r, 'bad']))), old.map(([a, b]) => [a, b, wave.includes(b) ? 'bad' : 'seen']))], { result: said(st) })
      continue
    }
    // One table after another: what hangs on the rows of the last wave comes next.
    const done = new Set<string>()
    const looks = (now: Set<string>): RelTable[] => names.map((w, i) => {
      const [a, b] = [was[i], diffs[i]]
      const soft = new Set(d.soft?.[w])
      const pick = (id: string) => (done.has(`${w}:${id}`) || now.has(`${w}:${id}`) ? b : a).rows.find((r) => r.id === id)
      const rows = b.rows.flatMap((r): RelRow[] => {
        const x = pick(r.id)
        if (!x) return []
        if (now.has(`${w}:${r.id}`)) return [x]
        return [done.has(`${w}:${r.id}`) && x.tone !== 'gone' ? { ...x, tone: undefined, cells: x.cells.map((c) => (c !== null && typeof c === 'object' ? { ...c, tone: 'seen' as const } : c)) } : x]
      })
      return bare({ ...b, cols: b.cols.map((c) => ({ ...c, soft: soft.has(c.id!) || undefined })), rows })
    })
    for (const [i, [title, why]] of say.waves.entries()) {
      if (i > 0) {
        const next = [...touched].filter((r) => !seen.has(r) && old.some(([a, b]) => a === r && wave.includes(b)))
        if (!next.length) throw new Error(`“${title}”: nothing more hangs on ${wave.join(', ')}`)
        wave.forEach((r) => done.add(r))
        wave = next
        next.forEach((r) => seen.add(r))
      }
      const now = new Set(wave)
      const ts = looks(now)
      const there = (r: string) => ts.some((t) => t.rows.some((x) => `${t.id}:${x.id}` === r))
      // A line that this wave ran along is still seen; one that has lost its value is not.
      const left = lines(d.refs, ts).map(([a, b]): Line => [a, b, now.has(a) || now.has(b) ? 'now' : 'seen'])
      const ranAlong = old.filter(([a, b]) => now.has(a) && seen.has(b) && there(a) && there(b)).map(([a, b]): Line => [a, b, 'now'])
      const all = new Map([...left, ...ranAlong].map((l) => [`${l[0]}>${l[1]}`, l]))
      f.step(title, why, [shown(d.script[k]), rel(ts, [...all.values()])], { result: i === say.waves.length - 1 ? said(st) : undefined })
    }
    if (seen.size < touched.size) throw new Error(`the statement also changed ${[...touched].filter((r) => !seen.has(r)).join(', ')}: add a wave`)
  }
  return f.done()
}

/* ------------------------------------------------------------------ flow */

interface Flow extends Answered {
  script: string[]
  watch: Record<string, string>
  keys?: Keys
  soft?: Record<string, string[]>
  start: string
  say: {
    title: string
    why: string
    lit?: string[]
    /** Only these tables, in this order. */
    show?: string[]
    /** Shown first: what the statement reads, before anything is written. `cells` are "table:row:column" or "table:row". */
    read?: { title: string; why: string; lit?: string[]; cells: string[]; links?: Line[] }
    /** Where a new value comes from: { "t:1:x": "t:1:y" }. */
    from?: Record<string, string>
    links?: Line[]
    marks?: Record<string, 'yes' | 'no' | 'unknown'>
  }[]
}

/* --------------------------------------------------------------- refused */

interface Refused extends Answered {
  setup: string
  of: string
  script: string[]
  watch: Record<string, string>
  keys?: Keys
  /** Why each of them is refused, or not. */
  why: string[]
  clue?: string
}
/* ------------------------------------------------------------------- try */

interface Try extends Answered {
  /** The CREATE TABLE whose rules are read, and the table. */
  create: string
  of: string
  /** What the reader chooses: each option sets the values of some columns. */
  fields: { key: string; label: string; options: { name: string; set: Record<string, string | null> }[] }[]
  /** Which columns name a row of a table in `asks`. */
  keysOf?: Keys
  /** Columns that may go where the stage is narrow. */
  soft?: Record<string, string[]>
  /** The columns of the new row in order; one that no field sets has its value here. */
  row: [col: string, value?: string][]
  start: string
  /** The rules in the order PostgreSQL asks them. A word in braces, as {pid}, is the value of that column. */
  stages: {
    title: string
    ok: string
    /** `con`: the constraint, or the column of a NOT NULL. `lit`: its piece of the CREATE text, "piece#2" for the second one. */
    rules: { con: string; lit: string; bad: string }[]
    /** The rows it looks at: a query of `asks`, and which of its columns must equal which of the new row. */
    look?: { of: string; match: Record<string, string>; /** Said when one of the values is NULL. */ skip?: string }
  }[]
  taken: [title: string, why: string]
  /** `verdicts` gives k (the names of the options, joined by |), con and msg, in the reader's place. */
  asks: { verdicts: string } & Record<string, string>
}

function runTry(d: Try, input: Input) {
  const picked = d.fields.map((x) => x.options.find((o) => o.name === input[x.key]) ?? x.options[0])
  const set: Record<string, string | null> = Object.assign({}, ...picked.map((o) => o.set))
  const row = d.row.map(([col, v]): [string, string | null] => [col, col in set ? set[col] : (v ?? null)])
  const value = (c: string) => row.find((r) => r[0] === c)?.[1] ?? null
  const say = (t: string) => t.replace(/\{(\w+)\}/g, (_, c) => value(c) ?? 'NULL')
  const verdict = d.got!.verdicts.rows.find((r) => r[0] === picked.map((o) => o.name).join('|'))
  if (!verdict) throw new Error(`PostgreSQL was not asked about ${picked.map((o) => o.name).join(', ')}`)
  const [, con, msg] = verdict
  const create = tidy(d.create)
  const insert = `INSERT INTO ${d.of}\nVALUES (${row.map(([, v]) => (v === null ? 'NULL' : /^\d+$/.test(v) ? v : `'${v}'`)).join(', ')})`
  const f = net('One row, and every rule', 'SQL')
  const paper = (cols: string[], tone?: Tone): RelTable => ({ id: 'new', name: 'the new row', cols: [{ id: 'c', name: 'column' }, { id: 'v', name: 'value' }], rows: row.map(([c, v]) => ({ id: c, cells: [c, cols.includes(c) ? { v, tone } : v] })) })
  f.step('The row asks to come in', d.start, [statement('q', insert), rel([paper([])])])
  for (const s of d.stages) {
    const bad = s.rules.find((r) => r.con === con)
    const tone: Tone = bad ? 'bad' : 'now'
    // Only the lines of CREATE TABLE that hold these rules.
    const own = create.split('\n').filter((l) => s.rules.some((r) => l.includes(r.lit.replace(/#\d+$/, '')))).map((l) => l.trim()).join('\n')
    const text = statement('q', own, s.rules.filter((r) => r !== bad).map((r) => r.lit), bad ? 'seen' : 'now')
    if (bad) text.lit!.push(...statement('q', own, [bad.lit], 'bad').lit!)
    const tables: RelTable[] = []
    const links: Line[] = []
    let why = bad ? bad.bad : s.ok
    if (s.look) {
      const mine = Object.values(s.look.match)
      const none = mine.some((c) => value(c) === null)
      const t = table(s.look.of, d.got![s.look.of], s.look.of, d.keysOf?.[s.look.of], d.soft?.[s.look.of])
      const at = Object.entries(s.look.match).map(([c, m]) => [t.cols.findIndex((x) => x.id === c), m] as const)
      if (at.some(([i]) => i < 0)) throw new Error(`${s.look.of} has not the columns ${Object.keys(s.look.match).join(', ')}`)
      const hit = none ? undefined : t.rows.find((r) => at.every(([i, m]) => r.cells[i] === value(m)))
      if (none && !bad && s.look.skip) why = s.look.skip
      tables.push(paper(mine, none ? 'seen' : tone), { ...t, rows: t.rows.map((r) => (r === hit ? { ...r, tone, mark: bad ? 'no' : 'yes' } : r)) })
      if (hit) mine.forEach((m) => links.push([`new:${m}`, `${s.look!.of}:${hit.id}`, tone]))
    } else tables.push(paper(row.map((r) => r[0]).filter((c) => !bad || c === bad.con || bad.lit.includes(c)), bad ? 'bad' : 'seen'))
    f.step(bad ? `${s.title}: stopped` : s.title, say(why), [text, rel(tables, links)], { result: bad ? `ERROR: ${msg}` : undefined })
    if (bad) return f.done()
  }
  if (con) throw new Error(`no stage has the rule ${con}`)
  const home = d.got![d.of]
  const t = table(d.of, home, d.of, d.keysOf?.[d.of], d.soft?.[d.of])
  f.step(d.taken[0], say(d.taken[1]), [statement('q', insert), rel([{ ...t, rows: [...t.rows, { id: 'fresh', tone: 'done', cells: home.cols.map((c): RelCell => value(c)) }] }])], { result: 'INSERT 1' })
  return f.done()
}

/* ----------------------------------------------------------------- types */

interface Types extends Answered {
  /** `kept` gives type, wrote, kept and msg: every value offered to every type, in the reader's order. */
  asks: { kept: string }
  start: string
  /** For each type: the line of a CREATE TABLE, and one sentence for each value. */
  types: { name: string; line: string; say: string[] }[]
}

function runTypes(d: Types, input: Input) {
  const t = d.types.find((x) => x.name === input.type) ?? d.types[0]
  const rows = d.got!.kept.rows.filter((r) => r[0] === t.name)
  if (rows.length !== t.say.length) throw new Error(`${t.name} was offered ${rows.length} values and has ${t.say.length} sentences`)
  const f = net('What a type keeps', 'SQL')
  const at = (k: number): RelTable => ({
    id: 'kept',
    name: '',
    cols: [{ id: 'wrote', name: 'you write' }, { id: 'kept', name: 'the column keeps' }],
    rows: rows.map(([, wrote, kept, msg], i): RelRow => {
      const bad = i <= k && msg !== null
      return { id: String(i), tone: i === k ? (bad ? 'bad' : 'now') : undefined, mark: i > k ? undefined : bad ? 'no' : 'yes', cells: [wrote, i > k ? '\u00a0' : bad ? 'refused' : kept] }
    }),
  })
  f.step(`A column of type ${t.name}`, d.start, [statement('q', t.line), rel([at(-1)])])
  rows.forEach(([, wrote, , msg], k) => f.step(`${wrote}: ${msg === null ? 'kept' : 'refused'}`, t.say[k], [statement('q', t.line, [t.name], msg === null ? 'now' : 'bad'), rel([at(k)])], { result: msg === null ? undefined : `ERROR: ${msg}` }))
  return f.done()
}

const TAKEN = 'goes through'
const REFUSED = 'refused'

export const views: Views = {
  form: view<Form>({
    problems: (d) => (d.states?.length === 3 && d.form?.length ? [] : ['data needs "form", "watch" and a "script" of CREATE TABLE and one INSERT']),
    make: (d) => {
      const f = net('From a form to a table', 'SQL')
      const text = tidy(d.script[0])
      const own = text.split('\n').slice(1, 1 + d.form.length)
      const name = Object.keys(d.watch)[0]
      const paper = (k: number): RelTable => ({ id: 'form', name: 'on paper', cols: [{ name: 'field' }, { name: 'answer' }], rows: d.form.map((x, i) => ({ id: String(i), cells: [x.field, x.answer], tone: i === k ? 'now' : i < k ? 'seen' : undefined })) })
      const line = (k: number): SqlPanel => {
        const lit: SqlPanel['lit'] = []
        let from = text.indexOf('\n') + 1
        own.forEach((l, i) => {
          if (i <= k) lit.push({ from: from + l.search(/\S/), to: from + l.replace(/,\s*$/, '').length, tone: i === k ? 'now' : 'seen' })
          from += l.length + 1
        })
        return { id: 'q', kind: 'sql', text, lit }
      }
      f.step('The form on paper', d.start, [line(-1), rel([paper(-1)])])
      d.form.forEach((x, k) => f.step(x.title, x.why, [line(k), rel([paper(k)])]))
      f.step(d.made[0], d.made[1], [line(-1), rel([table(name, d.states![1].tables[name], name, undefined, d.soft)])], { result: said(d.states![1]) })
      f.step(d.filled[0], d.filled[1], [statement('q', tidy(d.script[1])), rel([softly(bare(after(name, d.states![1].tables[name], d.states![2].tables[name])), d.soft)])], { result: said(d.states![2]) })
      return f.done()
    },
  }),

  blueprint: view<Blueprint>({
    problems: (d) => (d.got?.columns?.cols.join() === 'tbl,col,type,rule' && d.steps?.length ? [] : ['asks.columns gives tbl, col, type and rule, and there are "steps"']),
    make: (d) => {
      const f = net('The plan of the tables', 'SQL')
      const all = d.got!.columns.rows
      const plan = (t: string, lit: string[]): RelTable => {
        const rows = all.filter((r) => r[0] === t)
        if (!rows.length) throw new Error(`the catalogue has no table ${t}`)
        return { id: t, name: t, cols: [{ name: 'column' }, { name: 'type', soft: true }, { name: 'rule' }], rows: rows.map((r) => ({ id: r[1]!, cells: [r[1], r[2], r[3] ?? ''], tone: lit.includes(`${t}:${r[1]}`) ? 'now' : undefined })) }
      }
      for (const s of d.steps) f.step(s.title, s.text, [rel(s.show.map((t) => plan(t, s.lit ?? [])), s.links)], { result: s.result })
      return f.done()
    },
  }),

  gate: view<Gate>({
    problems: (d) => (d.states && d.of && d.start && d.say?.length === d.script.length ? [] : ['data needs "setup", "of", "script", "watch", "start" and one entry of "say" for each statement']),
    make: (d) => {
      const f = net('Rows at the gate', 'SQL')
      const create = tidy(createOf(d.setup, d.of))
      const now = (k: number) => d.states![k].tables[d.of]
      const rules = (r: Gate['say'][number], tone: Tone): SqlPanel => ({ ...statement('q', create, r.rule === undefined ? [] : [r.rule].flat(), tone) })
      f.step('The rules and the table', d.start, [statement('q', create), rel([table(d.of, now(0), d.of, d.keys?.[d.of])])])
      d.script.forEach((sql, k) => {
        const [say, st] = [d.say[k], d.states![k + 1]]
        const rows = brought(sql, now(k).cols)
        if (say.cell && !rows.cols.includes(say.cell)) throw new Error(`the row has no column "${say.cell}"`)
        const want = (tone?: Tone): RelTable => ({
          id: 'in',
          name: rows.rows.length > 1 ? 'these want in' : 'this wants in',
          cols: rows.cols.map((c) => ({ name: c })),
          rows: rows.rows.map((r, i) => ({ id: `${k}.${i}`, mark: tone ? (st.error ? 'no' : 'yes') : undefined, tone: tone === 'bad' && !say.cell ? 'bad' : undefined, cells: r.map((v, j) => (rows.cols[j] === say.cell ? { v, tone: tone ?? 'now' } : v)) })),
        })
        if (say.think) f.step(`Row ${k + 1} arrives`, say.think, [statement('q', create), rel([want(), table(d.of, now(k), d.of, d.keys?.[d.of])])])
        const t = after(d.of, now(k), now(k + 1), d.keys?.[d.of])
        if (say.think) {
          const come = t.rows.filter((r) => t.fresh.includes(r.id))
          come.forEach((r, i) => (r.cells = r.cells.map((c, j) => (rows.cols.includes(t.cols[j].id!) ? { v: plain(c), from: `in:${k}.${i}:${t.cols[j].id}` } : c))))
        }
        f.step(say.title, say.why, [rules(say, st.error ? 'bad' : 'now'), rel([want(st.error ? 'bad' : 'done'), bare(t)])], { result: said(st) })
      })
      return f.done()
    },
  }),

  enter: view<Enter>({
    problems: (d) => {
      const n = d.choices?.reduce((x, c) => x * c.options.length, 1)
      if (!d.states || !d.of || !d.rules?.length || !n || d.script.length !== 2 * n) return [`data needs "setup", "of", "watch", "choices", "rules" and a "script" with an INSERT and its way back for each of the ${n} combinations`]
      return d.script.flatMap((sql, k) => {
        const e = d.states![k + 1].error
        if (k % 2) return e || JSON.stringify(d.states![k + 1].tables) !== JSON.stringify(d.states![0].tables) ? [`statement ${k + 1} does not put the table back`] : []
        return e && !d.rules.some((r) => e.includes(r.error)) ? [`“${sql}”: no rule fits the error “${e}”`] : []
      })
    },
    controls: (d) => d.choices.map((c) => ({ kind: 'choice', key: c.col, label: c.label, options: c.options.map(([n]) => [n, n]) })),
    make: (d, input) => {
      const f = net('One row, and the rules', 'SQL')
      const k = 2 * placeOf(d, input)
      const [was, st] = [d.states![0], d.states![k + 1]]
      const create = tidy(createOf(d.setup, d.of))
      const row = brought(d.script[k], was.tables[d.of].cols)
      const others = Object.keys(d.watch).filter((w) => w !== d.of).map((w) => table(w, was.tables[w], w, d.keys?.[w]))
      const want = (cell?: string, tone?: Tone): RelTable => ({ id: 'in', name: 'this wants in', cols: row.cols.map((c) => ({ name: c })), rows: row.rows.map((r) => ({ id: 'new', mark: tone === 'bad' ? 'no' : tone === 'done' ? 'yes' : undefined, cells: r.map((v, j) => (row.cols[j] === cell ? { v, tone: tone ?? 'now' } : v)) })) })
      const base = () => table(d.of, was.tables[d.of], d.of, d.keys?.[d.of])
      f.step('A row arrives', d.start, [statement('q', create), rel([want(), base(), ...others])])
      for (const [i, r] of d.rules.entries()) {
        const no = !!st.error?.includes(r.error)
        f.step(no ? `Rule ${i + 1} says no` : `Rule ${i + 1} says yes`, no ? r.no : r.ok, [statement('q', create, [r.line], no ? 'bad' : 'now'), rel([want(r.cell, no ? 'bad' : 'now'), base(), ...others])], no ? { result: said(st) } : {})
        if (no) return f.done()
      }
      const t = after(d.of, was.tables[d.of], st.tables[d.of], d.keys?.[d.of])
      for (const r of t.rows) if (t.fresh.includes(r.id)) r.cells = r.cells.map((c, j) => (row.cols.includes(t.cols[j].id!) ? { v: plain(c), tone: 'now', from: `in:new:${t.cols[j].id}` } : c))
      f.step(d.pass[0], d.pass[1], [statement('q', create), rel([want(undefined, 'done'), bare(t), ...others])], { result: said(st) })
      return f.done()
    },
  }),

  arrows: view<Arrows>({
    problems: (d) => (d.states && d.refs?.length && d.stories?.length ? [] : ['data needs "script", "watch", "refs" and "stories"']),
    controls: (d) => (d.stories.length > 1 ? [{ kind: 'choice', key: 'run', label: 'The rule', options: d.stories.map((r) => [r.name, r.name]) }] : []),
    make: runArrows,
  }),

  flow: view<Flow>({
    problems: (d) => (d.states && d.start && d.say?.length === d.script.length ? [] : ['data needs "script", "watch", "start" and one entry of "say" for each statement']),
    make: (d) => {
      const f = net('What a script does', 'SQL')
      const names = Object.keys(d.watch)
      const narrow = (t: RelTable): RelTable => softly(t, d.soft?.[t.id])
      const at = (k: number, show = names) => show.map((w) => narrow(table(w, d.states![k].tables[w], w, d.keys?.[w])))
      f.step('Before', d.start, [statement('q', tidy(d.script[0])), rel(at(0, d.say[0].show))])
      d.script.forEach((sql, k) => {
        const [say, st] = [d.say[k], d.states![k + 1]]
        if (say.read) {
          const cells = new Set(say.read.cells)
          const lit = at(k, say.show).map((t) => ({ ...t, rows: t.rows.map((r) => ({ ...r, tone: cells.delete(`${t.id}:${r.id}`) ? ('now' as const) : undefined, cells: r.cells.map((c, j): RelCell => (cells.delete(`${t.id}:${r.id}:${t.cols[j].id}`) ? { v: plain(c), tone: 'now' } : c)) })) }))
          if (cells.size) throw new Error(`there is no ${[...cells].join(', ')} to read`)
          f.step(say.read.title, say.read.why, [statement('q', tidy(sql), say.read.lit), rel(lit, say.read.links)])
        }
        const from = new Map(Object.entries(say.from ?? {}))
        const marks = new Map(Object.entries(say.marks ?? {}))
        const tables = (say.show ?? names).map((w) => {
          const t = after(w, d.states![k].tables[w], st.tables[w], d.keys?.[w])
          for (const r of t.rows) {
            const m = marks.get(`${w}:${r.id}`)
            if (m) r.mark = m
            r.cells = r.cells.map((c, j) => {
              const id = `${w}:${r.id}:${t.cols[j].id}`
              const source = from.get(id)
              if (!source) return c
              from.delete(id)
              return { v: plain(c), tone: 'now', from: source }
            })
          }
          return narrow(bare(t))
        })
        if (from.size) throw new Error(`there is no cell ${[...from.keys()].join(', ')}`)
        f.step(say.title, say.why, [ran(sql, st, say.lit), rel(tables, say.links)], { result: said(st) })
      })
      return f.done()
    },
  }),

  try: view<Try>({
    problems: (d) => (d.got?.verdicts?.cols.join() === 'k,con,msg' && d.got[d.of] && d.fields?.length && d.stages?.length ? [] : ['data needs "create", "of", "fields", "row", "stages", and asks.verdicts (k, con, msg) and the table itself in "asks"']),
    controls: (d) => d.fields.map((x) => ({ kind: 'choice', key: x.key, label: x.label, options: x.options.map((o) => [o.name, o.name]) })),
    make: runTry,
  }),

  types: view<Types>({
    problems: (d) => (d.got?.kept?.cols.join() === 'type,wrote,kept,msg' && d.types?.length ? [] : ['data needs "types", "start" and asks.kept (type, wrote, kept, msg)']),
    controls: (d) => [{ kind: 'choice', key: 'type', label: 'The type', options: d.types.map((t) => [t.name, t.name]) }],
    make: runTypes,
  }),

  refused: view<Refused>({
    problems: (d) => (d.states && d.why?.length === d.script.length ? [] : ['data needs "setup", "of", "script", "watch" and one sentence of "why" for each statement']),
    task: (d) => {
      const right = d.script.map((_, k) => (d.states![k + 1].error ? REFUSED : TAKEN))
      const show = () => {
        const f = net('What PostgreSQL says', 'SQL')
        d.script.forEach((sql, k) => {
          const st = d.states![k + 1]
          f.step(`Statement ${k + 1}: ${right[k]}`, d.why[k], [ran(sql, st), rel([bare(after(d.of, d.states![k].tables[d.of], st.tables[d.of], d.keys?.[d.of]))])], { result: said(st) })
        })
        return f.done()
      }
      return {
        ask: `The statements run one after another. Which go through, and which does the database refuse?`,
        lines: [...tidy(createOf(d.setup, d.of)).split('\n'), '', ...d.script.map((s, k) => `${k + 1}  ${tidy(s).replace(/\s+/g, ' ')}`)],
        clue: d.clue,
        gaps: d.script.map((_, k) => ({ key: String(k), label: `Statement ${k + 1}`, options: [TAKEN, REFUSED] })),
        answer: Object.fromEntries(right.map((r, k) => [String(k), r])),
        check: (given) => {
          const wrong = right.findIndex((r, k) => given[String(k)] !== r)
          return wrong < 0 ? { ok: true, say: 'All of them right. Watch it run once more.', show: show() } : { ok: false, say: `Statement ${wrong + 1} is ${right[wrong] === REFUSED ? 'refused' : 'not refused'}. ${d.why[wrong]}`, show: show() }
        },
      }
    },
  }),
}

