/*
  SQL figures, part B, chapter 4 (docs/gate/notes-pipeline/sql.md); how to write one: docs/ui/sql-figures.md.

    joins/path    from the words of a question through the schema, one JOIN for each new table
    joins/kinds   INNER, LEFT, RIGHT and FULL on the same two tables: the reader chooses which rows are kept
    joins/climb   a table joined to itself again and again: each join goes one manager up
    joins/ways    R joined to itself: in × out at every place in the middle
    joins/bands   a number falls into a band, with closed or half-open ends
    joins/overlap two periods, and the two comparisons that say whether they meet

  Every value comes from PostgreSQL (`asks`), or from what the reader sets.
*/
import type { Answered } from '../../../sql/fill.ts'
import type { Cell, Rows } from '../../../sql/lens/trace.ts'
import { view, type Views } from '../../compiler/view.ts'
import { net, type LinePanel, type StatesPanel, type TablePanel, type Tone } from '../../network/picture.ts'
import type { RelPanel, RelTable, SqlPanel } from '../panels.ts'
import { statement, table, tidy } from '../tables.ts'

const rowsOf = (n: number) => (n === 1 ? '1 row' : `${n || 'no'} rows`)
const BLANK = '\u00a0'
type At = [col: number, row: number]

/** The lines of a statement that bring in a table: FROM first, then every JOIN. */
function sources(sql: string): { from: number; to: number }[] {
  let at = 0
  return sql.split('\n').flatMap((l) => {
    const from = at + l.length - l.trimStart().length
    at += l.length + 1
    return /^\s*(from|((left|right|full|cross|inner)\s+)?join)\b/i.test(l) ? [{ from, to: at - 1 }] : []
  })
}

/* ------------------------------------------------------------------ path */

interface Path extends Answered {
  /** `keys` lists the foreign keys: table, column, table it names, column there. */
  asks: { keys: string } & Record<string, string>
  places: Record<string, At>
  short?: Record<string, string>
  questions: {
    name: string
    /** Its query in `asks`, with FROM and each JOIN on a line of its own. */
    of: string
    /** The tables in the order of these lines. */
    path: string[]
    /** Where the facts of the question stand; the two ends of the path when left out. */
    facts?: string[]
    /** On the facts, and on the answer. */
    say: [string, string]
  }[]
}

const path = view<Path>({
  problems: (d) => {
    const out: string[] = []
    if (!d.got?.keys || !d.questions?.length) return ['data needs asks.keys and "questions"']
    for (const q of d.questions) {
      if (!d.got[q.of]) out.push(`asks has no query "${q.of}"`)
      else if (sources(tidy(d.asks[q.of])).length !== q.path.length) out.push(`"${q.name}": each table of the path needs one line that starts with FROM or JOIN`)
      for (const t of q.path) if (!d.places[t]) out.push(`"${t}" has no place`)
    }
    return out
  },
  controls: (d) => (d.questions.length > 1 ? [{ kind: 'choice', key: 'q', label: 'The question', options: d.questions.map((q, i): [string, string] => [String(i), q.name]) }] : []),
  make: (d, input) => {
    const q = d.questions[Number(input.q ?? 0)] ?? d.questions[0]
    const f = net(q.name, 'SQL')
    const text = tidy(d.asks[q.of])
    const lines = sources(text)
    const keys = d.got!.keys.rows.map(([a, ac, b, bc]) => ({ a: a!, ac: ac!, b: b!, bc: bc! })).filter((k) => k.a !== k.b && d.places[k.a] && d.places[k.b])
    const facts = q.facts ?? [q.path[0], q.path.at(-1)!]
    const here = new Set<string>()
    const used = new Set<string>()
    const map = (now: string[], way?: string): StatesPanel => ({
      id: 'map', kind: 'states', markers: [],
      boxes: Object.entries(d.places).map(([id, at]) => ({ id, short: d.short?.[id], at, tone: now.includes(id) ? 'now' : here.has(id) ? 'seen' : undefined })),
      arrows: [...new Map(keys.map((k) => [`${k.a}>${k.b}`, k])).entries()].map(([id, k]) => ({ a: k.a, b: k.b, tone: id === way ? 'now' : used.has(id) ? 'seen' : undefined })),
    })
    const sql = (now?: { from: number; to: number }, upTo = 0): SqlPanel => ({ id: 'q', kind: 'sql', beside: true, text, lit: [...lines.slice(0, upTo).map((l) => ({ ...l, tone: 'seen' as const })), ...(now ? [{ ...now, tone: 'now' as const }] : [])] })
    f.step('Where do the facts stand?', q.say[0], [map(facts), sql()])
    q.path.forEach((t, i) => {
      if (!i) {
        here.add(t)
        f.step(`Begin at ${t}`, `Each table of the path gets one line. ${q.path.length > 1 ? `${q.path.length} tables need ${q.path.length - 1} join${q.path.length > 2 ? 's' : ''}.` : 'All facts stand in one table, so there is nothing to join.'}`, [map([t]), sql(lines[0])], { result: '1 table' })
        return
      }
      const fit = keys.filter((x) => (x.a === t && here.has(x.b)) || (x.b === t && here.has(x.a)))
      const line = text.slice(lines[i].from, lines[i].to)
      const k = fit.find((x) => new RegExp(`\\b${x.ac}\\b`).test(line)) ?? fit[0]
      if (!k) throw new Error(`no foreign key leads from ${[...here].join(', ')} to ${t}`)
      here.add(t)
      f.step(`Bring in ${t}`, `The arrow is a foreign key: ${k.a}.${k.ac} names a row of ${k.b}${/\bAND\b/.test(line) ? ', together with the other columns of the key' : ''}. Its two ends are the condition after ON.`, [map([t], `${k.a}>${k.b}`), sql(lines[i], i)], { result: `${i + 1} tables` })
      used.add(`${k.a}>${k.b}`)
    })
    const got = d.got![q.of]
    f.step('Every fact is within reach', q.say[1], [map([]), sql(undefined, lines.length)], { result: rowsOf(got.rows.length) })
    return f.done()
  },
})

/* ----------------------------------------------------------------- kinds */

const KINDS = ['inner', 'left', 'right', 'full'] as const
type Kind = (typeof KINDS)[number]
interface Kinds extends Answered {
  /** The two tables, and one query for each kind; its first column is the key of `a`, and one of its columns the key of `b`. */
  asks: { a: string; b: string } & Record<Kind, string>
  names: [string, string]
  /** Which columns of a and b are compared; which columns of the answers hold the keys of a and b. */
  on: [string, string]
  keys: [string, string]
  /** The kind the figure opens with. */
  kind?: Kind
}

const kinds = view<Kinds>({
  problems: (d) => (d.got && d.on?.length === 2 && d.keys?.length === 2 && KINDS.every((k) => d.got![k]) ? [] : ['data needs asks.a, asks.b, a query for inner, left, right and full, "on" and "keys"']),
  controls: (d) => [{ kind: 'choice', key: 'kind', label: 'Which rows are kept', options: [['inner', 'JOIN'], ['left', 'LEFT JOIN'], ['right', 'RIGHT JOIN'], ['full', 'FULL JOIN']], value: d.kind ?? 'left' }],
  make: (d, input) => {
    const kind = (KINDS.find((k) => k === input.kind) ?? d.kind ?? 'left') as Kind
    const f = net('Which rows are kept', 'SQL')
    const [a, b] = [table('a', d.got!.a, d.names[0]), table('b', d.got!.b, d.names[1])]
    const cell = (t: RelTable, r: number, c: string) => t.rows[r].cells[t.cols.findIndex((x) => x.name === c)] as Cell
    const pairs = a.rows.flatMap((x, i) => b.rows.flatMap((y, j) => (cell(a, i, d.on[0]) !== null && cell(a, i, d.on[0]) === cell(b, j, d.on[1]) ? [[x.id, y.id]] : [])))
    const [inA, inB] = [new Set(pairs.map((p) => p[0])), new Set(pairs.map((p) => p[1]))]
    const [keepA, keepB] = [kind === 'left' || kind === 'full', kind === 'right' || kind === 'full']
    const text = tidy(d.asks[kind])
    const word = /(?:(?:left|right|full)\s+)?join/i.exec(text)![0]
    const q = statement('q', text, [word])
    const links = pairs.map(([x, y]) => ({ a: `a:${x}`, b: `b:${y}`, tone: 'now' as const }))
    const two = (tone: (t: 'a' | 'b', id: string) => Tone | undefined): RelPanel => ({ id: 'rel', kind: 'rel', beside: true, links, tables: [{ ...a, rows: a.rows.map((r) => ({ ...r, tone: tone('a', r.id) })) }, { ...b, rows: b.rows.map((r) => ({ ...r, tone: tone('b', r.id) })) }] })
    const lone = (t: 'a' | 'b', id: string) => !(t === 'a' ? inA : inB).has(id)
    f.step('Draw the partners', 'The lines are the same for every kind of join. They depend only on the condition after ON.', [q, two((t, id) => (lone(t, id) ? 'gone' : undefined))], { result: `${pairs.length} pairs` })
    const kept = [...(keepA ? a.rows.filter((r) => !inA.has(r.id)) : []), ...(keepB ? b.rows.filter((r) => !inB.has(r.id)) : [])]
    f.step(kept.length ? `${word}: rows without a line that stay` : `${word}: rows without a line go`, `${keepA && keepB ? 'Both sides are kept' : keepA ? `${d.names[0]} stands left of the word JOIN, so all its rows are kept` : keepB ? `${d.names[1]} stands right of the word JOIN, so all its rows are kept` : 'Nobody is kept without a partner'}. ${kept.length ? 'A line is not needed for that.' : 'A row needs at least one line.'}`, [q, two((t, id) => (!lone(t, id) ? undefined : (t === 'a' ? keepA : keepB) ? 'now' : 'gone'))], { result: `${kept.length} kept` })
    const got: Rows = d.got![kind]
    const [ka, kb] = d.keys.map((k) => got.cols.indexOf(k))
    if (ka < 0 || kb < 0) throw new Error(`the answers need the columns ${d.keys.join(' and ')}`)
    const out = table('out', got, 'answer')
    out.rows = got.rows.map((r, i): RelTable['rows'][number] => ({ id: `${r[ka]}-${r[kb]}-${i}`, cells: r, tone: r[ka] === null || r[kb] === null ? 'now' : undefined }))
    f.step('Write the answer', kept.length ? 'Each line gives one row. Each kept row is written too, with NULL where the partner is missing.' : 'Each line gives one row, and there is nothing else.', [q, { id: 'rel', kind: 'rel', beside: true, tables: [out] }], { result: `${pairs.length} + ${kept.length} = ${rowsOf(got.rows.length)}` })
    if (got.rows.length !== pairs.length + kept.length) throw new Error(`PostgreSQL gives ${got.rows.length} rows, the drawing ${pairs.length + kept.length}`)
    return f.done()
  },
})

/* ----------------------------------------------------------------- climb */

interface Climb extends Answered {
  /** people: key, name, key of the one above. chain: key, then one name for each join. */
  asks: { people: string; chain: string }
  /** Keys the reader may begin with; the first opens. */
  starts: string[]
  /** What the one above is called: manager. */
  above?: string
}

const climb = view<Climb>({
  problems: (d) => (d.got?.people && d.got.chain && d.starts?.length ? [] : ['data needs asks.people, asks.chain and "starts"']),
  controls: (d) => [{ kind: 'choice', key: 'at', label: 'Start at', options: d.starts.map((id): [string, string] => [id, String(d.got!.people.rows.find((r) => r[0] === id)?.[1])]) }],
  make: (d, input) => {
    const people = d.got!.people.rows
    const above = d.above ?? 'manager'
    const nameOf = new Map(people.map((r) => [r[0]!, r[1]!]))
    const up = new Map(people.map((r) => [r[0]!, r[2]]))
    // The tree: a leaf takes the next column, everybody else stands over the middle one of the people below.
    const at = new Map<string, At>()
    let free = 0
    const put = (id: string, row: number): number => {
      const below = people.filter((r) => r[2] === id).map((r) => put(r[0]!, row + 1))
      const col = below.length ? below[Math.floor((below.length - 1) / 2)] : free++
      at.set(id, [col, row])
      return col
    }
    for (const r of people) if (r[2] === null) put(r[0]!, 0)
    const start = d.starts.includes(input.at) ? input.at : d.starts[0]
    const text = tidy(d.asks.chain)
    const lines = sources(text)
    const chain = d.got!.chain
    const row = chain.rows.find((r) => r[0] === start)
    if (!row) throw new Error(`the chain has no row for ${start}`)
    const f = net(`Up from ${nameOf.get(start)}`, 'SQL')
    const been: string[] = []
    let here: string | null = start
    lines.forEach((l, i) => {
      if (i && here !== null) here = up.get(here) ?? null
      if (here !== null) been.push(here)
      const v = row[i + 1]
      if ((here === null ? null : nameOf.get(here)) !== v) throw new Error(`the drawing is at ${here}, PostgreSQL says ${v}`)
      const tree: StatesPanel = {
        id: 'tree', kind: 'states', markers: [],
        boxes: people.map((r) => ({ id: r[1]!, at: at.get(r[0]!)!, tone: r[0] === here ? 'now' : been.includes(r[0]!) ? 'seen' : undefined })),
        arrows: people.filter((r) => r[2] !== null).map((r) => ({ a: r[1]!, b: nameOf.get(r[2]!)!, tone: been.includes(r[0]!) && been.includes(r[2]!) ? (r[2] === here && been.at(-2) === r[0] ? 'now' : 'seen') : undefined })),
      }
      const q: SqlPanel = { id: 'q', kind: 'sql', beside: true, text, lit: [...lines.slice(0, i).map((x) => ({ ...x, tone: 'seen' as const })), { ...l, tone: 'now' as const }] }
      const line = table('line', { cols: chain.cols.slice(1), rows: [row.slice(1).map((c, k) => (k <= i ? c : BLANK))] })
      line.rows = line.rows.map((r) => ({ id: 'one', cells: r.cells.map((c, k) => (k === i ? { v: c as Cell, tone: 'now' as const } : c)) }))
      const show = [tree, q, { id: 'rel', kind: 'rel' as const, tables: [line] }]
      const last = nameOf.get(been.at(-1)!)
      if (!i) f.step(`One row: ${v}`, `The table is read once, under the name e. The row knows only the number of its ${above}, not the name.`, show, { result: v! })
      else if (v !== null) f.step(`Join ${i}: one step up, to ${v}`, `The same table is read again under a new name. Its row is found through the ${above} number of the row before.`, show, { result: v })
      else f.step(been.length + 1 > i + 0 && row[i] !== null ? `Join ${i}: nobody is above ${last}` : `Join ${i}: still nobody`, row[i] !== null ? `The ${above} number of ${last} is NULL, so there is no partner. LEFT JOIN keeps the row and writes NULL.` : 'The row before was made of NULLs, and NULL never has a partner.', show, { result: 'NULL' })
    })
    return f.done()
  },
})

/* ------------------------------------------------------------------ ways */

interface Ways extends Answered {
  /** r: the arrows, from and to. v: the two-step ways, from and to, as PostgreSQL joins them. */
  asks: { r: string; v: string }
  places: Record<string, At>
  /** Arrows that came later, "a>b": only ways that use one are shown. */
  added?: string[]
}

const ways = view<Ways>({
  problems: (d) => (d.got?.r && d.got.v && d.places ? [] : ['data needs asks.r, asks.v and "places"']),
  make: (d) => {
    const f = net('Two steps, one row', 'SQL')
    const r = d.got!.r.rows.map(([a, b]) => [a!, b!] as const)
    const fresh = new Set(d.added ?? [])
    const isNew = (a: string, b: string) => fresh.has(`${a}>${b}`)
    const map = (now: (a: string, b: string) => boolean, mid?: string): StatesPanel => ({
      id: 'map', kind: 'states', markers: [],
      boxes: Object.entries(d.places).map(([id, at]) => ({ id, at, tone: id === mid ? 'now' : undefined })),
      arrows: r.map(([a, b]) => ({ a, b, tone: now(a, b) ? 'now' : isNew(a, b) ? 'seen' : undefined })),
    })
    const found: { row: [string, string]; k: number }[] = []
    const out = (k: number): RelPanel => {
      const t = table('v', { cols: d.got!.v.cols, rows: found.map((x) => x.row) }, 'answer', d.got!.v.cols)
      t.rows = t.rows.map((x, i) => ({ ...x, tone: found[i].k === k ? 'now' : undefined }))
      return { id: 'rel', kind: 'rel', beside: true, tables: [t] }
    }
    f.step(fresh.size ? 'New arrows arrive' : 'Each row is an arrow', fresh.size ? 'Only ways that use a new arrow can be new. Look at both ends of each of them.' : 'A row (a, b) leads from a to b. The join looks for a second arrow that begins where the first one ends.', [map((a, b) => isNew(a, b)), out(-1)], { result: `${r.length} arrows` })
    let k = 0
    let none = 0
    for (const mid of Object.keys(d.places)) {
      const [ins, outs] = [r.filter((x) => x[1] === mid), r.filter((x) => x[0] === mid)]
      const pairs = ins.flatMap((i) => outs.filter((o) => !fresh.size || isNew(...i) || isNew(...o)).map((o) => [i, o] as const))
      if (!pairs.length) {
        none++
        continue
      }
      k++
      for (const [i, o] of pairs) found.push({ row: [i[0], o[1]], k })
      const [a, b] = [new Set(pairs.map((p) => p[0].join('>'))), new Set(pairs.map((p) => p[1].join('>')))]
      f.step(`Change at ${mid}`, `${a.size} in, ${b.size} out${a.size * b.size === pairs.length ? `: ${a.size} × ${b.size} = ${pairs.length}` : `: ${pairs.length} of these use a new arrow`}. The place in the middle joins them, and is not printed.`, [map((x, y) => a.has(`${x}>${y}`) || b.has(`${x}>${y}`), mid), out(k)], { result: rowsOf(found.length) })
    }
    f.step(none ? 'No other place joins two arrows' : 'All places are done', `${none ? `At the other ${none === 1 ? 'place' : `${none} places`} nothing arrives, or nothing ${fresh.size ? 'new ' : ''}goes on. ` : 'Every place has been looked at. '}The answer is complete.`, [map(() => false), out(-1)], { result: rowsOf(found.length) })
    const bag = (x: (string | null)[][]) => x.map((y) => y.join('>')).sort().join()
    if (bag(found.map((x) => x.row)) !== bag(d.got!.v.rows)) throw new Error(`the drawing finds ${bag(found.map((x) => x.row))}, PostgreSQL ${bag(d.got!.v.rows)}`)
    return f.done()
  },
})

/* ----------------------------------------------------------------- bands */

interface Bands extends Answered {
  /** lowest, highest, name: the ends as the table holds them, from low to high. */
  asks: { bands: string }
  max: number
  /** The value the figure opens with, and one press. */
  value: number
  step?: number
  what: string
  /** The table's name in the drawing. */
  table?: string
}

const bands = view<Bands>({
  problems: (d) => (d.got?.bands?.cols.length === 3 && d.max && d.what ? [] : ['data needs asks.bands with three columns, "max", "value" and "what"']),
  controls: (d) => [
    { kind: 'number', key: 'x', label: d.what, min: 0, max: d.max, value: d.value, step: d.step },
    { kind: 'choice', key: 'end', label: 'The condition', options: [['between', 'BETWEEN low AND high'], ['open', 'from low to the next low']] },
  ],
  make: (d, input) => {
    const x = Number(input.x ?? d.value)
    const open = input.end === 'open'
    const got = d.got!.bands
    const bs = got.rows.map(([lo, hi, name]) => ({ lo: Number(lo), hi: Number(hi), name: name! }))
    // Half-open: a band ends where the next one begins, the last one at the end of the line.
    const end = (i: number) => (open ? (bs[i + 1]?.lo ?? Infinity) : bs[i].hi)
    const fits = bs.map((b, i) => x >= b.lo && (open ? x < end(i) : x <= end(i)))
    const hit = fits.flatMap((y, i) => (y ? [i] : []))
    const f = net(`${d.what} ${x}`, 'SQL')
    const line = (k: number, done: boolean): LinePanel => ({
      id: 'line', kind: 'line', max: d.max, ticks: bs.map((b) => ({ at: b.lo, label: String(b.lo) })),
      rows: [{ id: 'b', name: 'band', bars: bs.map((b, i) => ({ id: b.name, from: b.lo, to: Math.min(end(i), d.max), label: b.name, tone: done && fits[i] ? 'done' : i === k ? 'now' : undefined })) }],
      pointer: { at: x, label: String(x) },
    })
    const rel = (k: number): RelPanel => {
      const t = table('bands', got, d.table ?? 'bands', [got.cols[2]])
      t.rows = t.rows.map((r, i) => ({ ...r, tone: i === k ? 'now' : i < k && !fits[i] ? 'gone' : undefined, mark: i <= k ? (fits[i] ? 'yes' : 'no') : undefined }))
      return { id: 'rel', kind: 'rel', tables: [t] }
    }
    f.step(`Where does ${x} fall?`, 'No row of the table holds this number. The band is found by comparing with its two ends.', [line(-1, false), rel(-1)])
    bs.forEach((b, i) => {
      const ask = open ? `${x} >= ${b.lo}${end(i) === Infinity ? '' : ` AND ${x} < ${end(i)}`}` : `${x} BETWEEN ${b.lo} AND ${b.hi}`
      f.step(`Band ${b.name}: ${fits[i] ? 'yes' : 'no'}`, `${ask} is ${fits[i] ? 'true, so this pair stays' : 'false, so this pair goes'}. The join asks this of every band.`, [line(i, false), rel(i)])
    })
    f.step(hit.length === 1 ? `One band: ${bs[hit[0]].name}` : hit.length ? `${hit.length} bands` : 'No band at all', hit.length === 1 ? 'Exactly one band fits, so the row comes once.' : hit.length ? 'The bands overlap, so the row comes more than once.' : `${x} lies between two bands. An inner join loses the row without a word. Compare with the next low end instead.`, [line(-1, true), rel(bs.length)], { result: rowsOf(hit.length) })
    return f.done()
  },
})

/* --------------------------------------------------------------- overlap */

interface Overlap extends Answered {
  /** One row for each booking: name, start, end, as numbers. */
  asks: { rows: string }
  max: number
  unit: string
  /** What is booked: room, platform. */
  place?: string
  /** The reader's own booking. */
  from: number
  to: number
}

const overlap = view<Overlap>({
  problems: (d) => (d.got?.rows?.cols.length === 3 && d.max && d.unit ? [] : ['data needs asks.rows with three columns, "max", "unit", "from" and "to"']),
  controls: (d) => [
    { kind: 'number', key: 'from', label: 'New: starts', min: 0, max: d.max - 1, value: d.from },
    { kind: 'number', key: 'to', label: 'New: ends', min: 1, max: d.max, value: d.to },
  ],
  make: (d, input) => {
    const s = Number(input.from ?? d.from)
    // A period lasts at least one unit: an end before the start is moved behind it.
    const e = Math.max(Number(input.to ?? d.to), s + 1)
    const rows = d.got!.rows.rows.map(([name, a, b]) => ({ name: name!, a: Number(a), b: Number(b) }))
    const f = net('Do they meet?', 'SQL')
    const meets = rows.map((r) => r.a < e && s < r.b)
    const line = (k: number): LinePanel => ({
      id: 'line', kind: 'line', max: d.max, ticks: Array.from({ length: Math.floor(d.max / 2) + 1 }, (_, i) => ({ at: i * 2, label: String(i * 2) })),
      rows: [
        ...rows.map((r, i) => ({ id: r.name, name: r.name, bars: [{ id: `b${r.name}`, from: r.a, to: r.b, label: `${r.a} to ${r.b}`, tag: '', tone: (i === k ? 'now' : i < k && meets[i] ? 'bad' : undefined) as Tone | undefined }] })),
        { id: 'new', name: 'new', bars: [{ id: 'bnew', from: s, to: e, label: `${s} to ${e}`, tag: '', tone: 'seen' as const }] },
      ],
    })
    const tab = (k: number): TablePanel => ({
      id: 'tab', kind: 'table', cols: ['old', 'old start < new end', 'new start < old end', 'meet?'],
      rows: rows.map((r, i) => ({ id: r.name, tone: i === k ? 'now' : undefined, cells: i <= k ? [r.name, `${r.a} < ${e}: ${r.a < e ? 'yes' : 'no'}`, `${s} < ${r.b}: ${s < r.b ? 'yes' : 'no'}`, meets[i] ? 'yes' : 'no'] : [r.name, BLANK, BLANK, BLANK] })),
    })
    f.step(`A new booking from ${s} to ${e}`, `${Number(input.to ?? d.to) <= s ? `A booking must end after ${s}, so the shortest one is drawn. ` : `Times are in ${d.unit}. `}Each period must begin before the other one ends: that is the whole test.`, [line(-1), tab(-1)])
    rows.forEach((r, i) => f.step(`${r.name}: ${meets[i] ? 'they meet' : 'free'}`, meets[i] ? 'Both comparisons are true: each begins before the other ends.' : r.a >= e ? `The new one is over at ${e}, before ${r.name} begins. One “no” is enough.` : `${r.name} is over at ${r.b}, before the new one begins. One “no” is enough.`, [line(i), tab(i)]))
    const n = meets.filter(Boolean).length
    f.step(`The ${d.place ?? 'room'} is ${n ? 'taken' : 'free'}`, n ? 'Each “yes” is one row of the join. The booking must be refused.' : 'No row comes out of the join, so the booking may be written.', [line(rows.length), tab(rows.length)], { result: rowsOf(n) })
    return f.done()
  },
})

export const views: Views = { path, kinds, climb, ways, bands, overlap }
