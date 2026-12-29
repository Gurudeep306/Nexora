/*
  SQL figures, part E, chapters 7 and 8: windows and recursion (docs/gate/notes-pipeline/sql.md). A view here is drawn as
  "windows/<name>"; how to write one: docs/ui/sql-figures.md. Every row, frame, sum and round is PostgreSQL's (sql/fill.ts).

    beside   GROUP BY folds the rows, OVER writes the total beside each of them
    slide    one row after another: its frame, and the value worked out from it
    curve    the values and their moving average as two lines
    rounds   a recursive query: the working table is read, the result grows
    tree     the same recursion seen on the tree or the map it walks
*/
import type { Answered } from '../../../sql/fill.ts'
import type { Cell, Rows, Stage } from '../../../sql/lens/trace.ts'
import { view, type Views } from '../../compiler/view.ts'
import { net, type PlotPanel, type StatesPanel, type Tone } from '../../network/picture.ts'
import type { RelCell, RelPanel, RelRow, RelTable } from '../panels.ts'
import { statement, tidy } from '../tables.ts'

const BLANK = '\u00a0'
const n = (k: number, what = 'row') => `${k === 0 ? 'no' : k} ${what}${k === 1 ? '' : 's'}`
const print = (v: Cell) => (v === null ? 'NULL' : v)
const rel = (tables: RelTable[]): RelPanel => ({ id: 'rel', kind: 'rel', beside: true, tables })
const clip = (t: string, most: number) => (t.length > most ? `${t.slice(0, most - 1).trimEnd()}…` : t)
type Of<K extends Stage['op']> = Extract<Stage, { op: K }>
const stage = <K extends Stage['op']>(d: Answered, op: K) => d.trace?.stages.filter((s): s is Of<K> => s.op === op) ?? []

/* ---------------------------------------------------------------- beside */

interface Beside extends Answered {
  /** rows: the rows with the part first and the total last. groups: one row for each part, the total last. */
  asks: { rows: string; groups: string }
  /** The two statements in the reader's words. */
  group: string
  over: string
  /** The name of the total. */
  total: string
}

const beside = view<Beside>({
  problems: (d) => (d.got?.rows && d.got.groups && d.group && d.over ? [] : ['data needs asks.rows, asks.groups, "group", "over" and "total"']),
  make: (d) => {
    const f = net('Fold the rows, or keep them', 'SQL')
    const { rows, groups } = d.got!
    const last = rows.cols.length - 1
    const g = (r: Cell[]) => print(r[0])
    const plain = (total: boolean, tone?: Tone): RelTable => ({
      id: 'rows',
      name: 'every row',
      cols: [...rows.cols.slice(0, last).map((c) => ({ id: c, name: c })), ...(total ? [{ id: 'total', name: d.total, tone: 'now' as const }] : [])],
      rows: rows.rows.map((r, i) => ({ id: String(i), group: g(r), tone, cells: [...r.slice(0, last), ...(total ? [{ v: r[last], tone: 'now' as const, from: `groups:${g(r)}:total` }] : [])] })),
    })
    const folded = (tone?: Tone): RelTable => ({
      id: 'groups',
      name: 'one row a group',
      cols: groups.cols.map((c, i) => ({ id: i === groups.cols.length - 1 ? 'total' : c, name: c })),
      rows: groups.rows.map((r) => ({ id: g(r), tone, cells: r.map((v, i): RelCell => (v === null ? null : { v, from: `rows:${rows.rows.findIndex((x) => g(x) === g(r))}:${i ? rows.cols[last - 1] : rows.cols[0]}` })) })),
    })
    const [a, b] = [tidy(d.group), tidy(d.over)]
    f.step('The rows, sorted into parts', 'Rows with an equal value in the first column stand in one frame. So far both ways are the same.', [statement('q', a), rel([plain(false)])], { result: n(rows.rows.length) })
    f.step('GROUP BY folds each part into one row', 'The total is there, but the single rows are gone. Nobody can print a name beside the total any more.', [statement('q', a, ['GROUP BY']), rel([plain(false, 'gone'), folded('now')])], { result: `${rows.rows.length} rows become ${groups.rows.length}` })
    f.step('OVER writes the total beside every row', 'The same totals are worked out. Then each row gets the total of its own part, and no row is lost.', [statement('q', b, ['OVER']), rel([plain(true), folded()])], { result: `${n(rows.rows.length)} stay ${rows.rows.length}` })
    return f.done()
  },
})

/* ----------------------------------------------------------------- slide */

interface Slide extends Answered {
  /** The columns of the answer that hold the windows, in the order they are written; the last ones when left out. */
  windows?: string[]
  /** The column that names a row in the titles; the first when left out. */
  key?: string
  /** With several windows: what the reader chooses between, one name each. */
  choose?: string[]
  /** The piece of the statement to light, for each window; the whole call when left out. */
  lit?: string[]
  /** The column the function works on, when the statement does not name it plainly: sum(sum(x)). */
  arg?: string
}

const PLACE = ['row_number', 'rank', 'dense_rank', 'ntile', 'percent_rank', 'cume_dist']

/** Why a row gets its place, from the places of its part. */
function place(fn: string, all: string[], at: number): string {
  const [v, was] = [all[at], all[at - 1]]
  const of = all.length
  if (fn === 'row_number') return `It is row ${at + 1} in the order. Whether it is equal to its neighbour does not matter.`
  if (fn === 'ntile') return `Bucket ${v} has room for ${n(all.filter((x) => x === v).length)}. This is number ${all.slice(0, at + 1).filter((x) => x === v).length} of them.`
  const last = all.lastIndexOf(v) + 1
  if (fn === 'cume_dist') return `${n(last)} of ${of} stand up to here${last > at + 1 ? ', its equals too' : ''}: ${last} / ${of}.`
  if (at && v === was) return 'It is equal to the row before, so it gets the same.'
  if (fn === 'percent_rank') return `${at || 'None'} of the other ${of - 1} stand${at === 1 ? 's' : ''} before it: ${at} / ${of - 1}.`
  if (!at) return 'Nothing stands before it.'
  if (fn === 'dense_rank') return `A new value, so the next number after ${was}.`
  return Number(v) - Number(was) > 1 ? `${n(at)} stand before it, so its place is ${v}. The equal rows have used up the places between.` : `${n(at)} stand${at === 1 ? 's' : ''} before it, so its place is ${v}.`
}

const slide = view<Slide>({
  problems: (d) => {
    const w = stage(d, 'window')
    if (!w.length) return ['data needs "db" and "sql" with a window function']
    const cols = stage(d, 'select')[0].cols
    const out = (d.windows ?? []).filter((c) => !cols.includes(c)).map((c) => `the answer has no column "${c}"`)
    if (d.windows && d.windows.length !== w.length) out.push(`the statement has ${w.length} windows, "windows" names ${d.windows.length}`)
    if (d.key && !cols.includes(d.key)) out.push(`the answer has no column "${d.key}"`)
    if (d.choose && d.choose.length !== w.length) out.push(`"choose" needs ${w.length} names`)
    return out
  },
  controls: (d) => (d.choose ? [{ kind: 'choice', key: 'w', label: 'The frame', options: d.choose.map((c, i) => [String(i), c]) }] : []),
  make: (d, input) => {
    const f = net('A frame for every row', 'SQL')
    const all = stage(d, 'window')
    const k = Number(input.w ?? 0)
    const w = all[k]
    const s = stage(d, 'select')[0]
    const names = d.windows ?? s.cols.slice(-all.length)
    const shown = s.cols.map((c, i) => ({ c, i })).filter(({ c }) => !names.includes(c))
    const vCol = s.cols.indexOf(names[k])
    const row = new Map(s.of.map((u, i) => [u, s.rows[i]]))
    const order = w.parts.flatMap((p) => p.rows)
    const partOf = new Map(w.parts.flatMap((p) => p.rows.map((u) => [u, p.rows] as const)))
    const keyAt = d.key ? s.cols.indexOf(d.key) : shown[0].i
    const arg = d.arg ?? /^\w+\s*\(\s*(?:\w+\.)?(\w+)/.exec(w.text)?.[1]
    const argAt = arg ? s.cols.indexOf(arg) : -1
    // A bare number says nothing in a title: "pay_id 3", but "Asha".
    const name = (u: number) => { const v = print(row.get(u)![keyAt]); return /^\d{1,4}$/.test(v) ? `${s.cols[keyAt]} ${v}` : v }
    const text = tidy(d.sql!)
    const q = statement('q', text, [d.lit?.[k] ?? w.text])
    const table = (done: Set<number>, now?: number, seen: Set<number> = new Set(), source?: number): RelTable => ({
      id: 'w',
      cols: [...shown.map(({ c, i }) => ({ id: c, name: c, tone: i === argAt && now !== undefined ? ('seen' as const) : undefined })), { id: 'value', name: names[k] }],
      rows: order.map((u): RelRow => {
        const r = row.get(u)!
        const v: RelCell = u === now ? { v: r[vCol], tone: 'now', from: source !== undefined && argAt >= 0 ? `w:${source}:${s.cols[argAt]}` : undefined } : done.has(u) ? r[vCol] : BLANK
        return {
          id: String(u),
          group: w.partition.length ? String(w.parts.findIndex((p) => p.rows.includes(u))) : undefined,
          tone: u === now ? 'now' : seen.has(u) ? 'seen' : undefined,
          cells: [...shown.map(({ i }) => r[i]), v],
        }
      }),
    })
    const sorted = w.order.length ? `ORDER BY puts ${w.partition.length ? 'each part' : 'the rows'} in order: ${clip(w.order.join(', '), 40)}.` : 'No order is written, so the order says nothing here.'
    f.step(w.partition.length ? `Parts by ${clip(w.partition.join(', '), 30)}${w.order.length ? ', each in order' : ''}` : 'All rows are one part', `${w.partition.length ? 'No row ever looks into another part.' : 'There is no PARTITION BY, so every row may see all the others.'} ${sorted}`, [q, rel([table(new Set())])], { result: n(order.length) })
    const done = new Set<number>()
    for (const u of order) {
      const part = partOf.get(u)!
      const at = part.indexOf(u)
      const v = print(row.get(u)![vCol])
      if (w.fn === 'lag' || w.fn === 'lead') {
        const by = Number(/,\s*(\d+)/.exec(w.text)?.[1] ?? 1)
        const src = part[at + (w.fn === 'lag' ? -by : by)]
        const way = `${n(by)} ${w.fn === 'lag' ? 'back' : 'ahead'}`
        f.step(src === undefined ? `${name(u)}: nothing stands ${way}` : `${name(u)}: reach ${way}, to ${name(src)}`, src === undefined ? `This is the ${w.fn === 'lag' ? 'beginning' : 'end'} of the part. ${v === 'NULL' ? 'The answer is NULL: not known.' : `The third argument stands in: ${v}.`}` : `The value ${v} is read there and written here. Both rows stay where they are.`, [q, rel([table(done, u, new Set(src === undefined ? [] : [src]), src)])], { result: v })
      } else if (PLACE.includes(w.fn)) {
        f.step(`${name(u)} gets ${v}`, place(w.fn, part.map((x) => print(row.get(x)![vCol])), at), [q, rel([table(done, u, new Set(part.slice(0, at)))])], { result: v })
      } else {
        const frame = w.frames[u]
        const vals = argAt >= 0 ? frame.map((x) => row.get(x)![argAt]) : []
        const nums = vals.filter((x): x is string => x !== null)
        const after = frame.some((x) => part.indexOf(x) > at)
        const nth = Number(/,\s*(\d+)/.exec(w.text)?.[1] ?? 1)
        const asked = /following/i.test(w.frame ?? '')
        const why = !frame.length
          ? 'No row lies in this frame, so there is nothing to work with.'
          : w.fn === 'sum' && nums.length
            ? nums.length === 1 ? `Only one value: ${v}.` : `${nums.join(' + ')} = ${v}.`
            : w.fn === 'avg' && nums.length
              ? nums.length === 1 ? `Only one value: ${v}.` : `(${nums.join(' + ')}) / ${nums.length} = ${v}.`
              : w.fn === 'first_value'
                ? `The first row of the frame is ${name(frame[0])}.`
                : w.fn === 'last_value'
                  ? `The last row of the frame is ${name(frame.at(-1)!)}.`
                  : w.fn === 'nth_value'
                    ? v === 'NULL' ? `The frame has only ${n(frame.length)}, so row ${nth} is not in it: NULL.` : `Row ${nth} of the frame is ${name(frame[nth - 1])}.`
                  : w.fn === 'count'
                    ? frame.length < 5 && !vals.some((x) => x === null) ? `Counted: ${frame.map(name).join(', ')}.` : `Counted: ${n(vals.length ? nums.length : frame.length)}.`
                    : nums.length ? `Among ${nums.join(', ')} it is ${v}.` : `The value is ${v}.`
        const more = after && w.order.length && !asked ? ' A row that is equal in the order comes in at the same moment.' : !frame.includes(u) && frame.length ? ' The row itself is not in its frame.' : ''
        const src = w.fn === 'first_value' ? frame[0] : w.fn === 'last_value' ? frame.at(-1) : w.fn === 'nth_value' ? frame[nth - 1] : undefined
        const sees = w.order.length || w.frame ? `the frame holds ${n(frame.length)}` : w.partition.length ? `its part has ${n(frame.length)}` : `it sees all ${n(frame.length)}`
        f.step(`${name(u)}: ${sees}`, clip(why + more, 260), [q, rel([table(done, u, new Set(frame), src)])], { result: `${names[k]} ${v}` })
      }
      done.add(u)
    }
    return f.done()
  },
})

/* ----------------------------------------------------------------- curve */

interface Curve extends Answered {
  /** Three columns: what stands under the axis, the value, the value of the window (NULL where there is none). */
  asks: { rows: string }
  names: [value: string, smooth: string]
  y: { label: string; min: number; max: number; ticks?: number[] }
  x: string
  /** How many rows a frame holds, for the step that shows one. */
  size: number
  say: [string, string, string]
}

const curve = view<Curve>({
  problems: (d) => (d.got?.rows && d.names?.length === 2 && d.say?.length === 3 && d.y && d.size ? [] : ['data needs asks.rows, two "names", three sentences in "say", "x", "y" and "size"']),
  make: (d) => {
    const f = net('The values and their average', 'SQL')
    const { rows } = d.got!.rows
    const pts = (i: number) => rows.flatMap((r, x): [number, number][] => (r[i] === null ? [] : [[x + 1, Number(r[i])]]))
    const [raw, soft] = [pts(1), pts(2)]
    const plot = (upTo: number, frame?: number): PlotPanel => ({
      id: 'plot',
      kind: 'plot',
      x: { label: d.x, min: 1, max: rows.length, ticks: rows.map((_, i) => i + 1) },
      y: d.y,
      lines: [{ id: 'raw', name: d.names[0], points: raw, tone: 'seen', dash: true }, ...(upTo ? [{ id: 'soft', name: frame === undefined ? d.names[1] : undefined, points: soft.filter(([x]) => x <= upTo), tone: 'now' as const }] : [])],
      points: frame === undefined ? [] : [...raw.filter(([x]) => x <= frame && x > frame - d.size).map(([x, y]) => ({ id: `r${x}`, x, y, tone: 'seen' as const })), { id: 'mean', x: frame, y: soft.find(([x]) => x === frame)![1], tone: 'now' as const }],
    })
    const mid = Math.max(d.size, Math.ceil(rows.length / 2))
    f.step('The values jump up and down', d.say[0], [plot(0)])
    f.step(`One frame of ${d.size}: its average`, d.say[1], [plot(mid, mid)], { result: `${rows[mid - 1][0]}: ${rows[mid - 1][2]}` })
    f.step('The frame has slid to the end', d.say[2], [plot(rows.length)])
    return f.done()
  },
})

/* ---------------------------------------------------------------- rounds */

interface Rounds extends Answered {
  /** The first query, the part that repeats, and the query that reads the result: pieces of the statement. */
  parts?: [start: string, repeat: string, outer?: string]
  /** One sentence for a round, by its number, in place of the usual one. */
  say?: Record<string, string>
  /** Show what the query after the recursion makes of the result. */
  answer?: boolean
}
/** A few rows as words: (2, 4) and (3, 8). */
const words = (rows: Cell[][]) => rows.map((r) => (r.length > 1 ? `(${r.map(print).join(', ')})` : print(r[0]))).join(' and ')
const loose = (id: string, r: Rows, name: string, tone: (i: number) => Tone | undefined = () => undefined, from?: (i: number, c: string) => string | undefined): RelTable => ({
  id,
  name,
  cols: r.cols.map((c) => ({ id: c, name: c })),
  rows: r.rows.map((cells, i) => ({ id: String(i), tone: tone(i), cells: from ? cells.map((v, k) => (v === null ? null : { v, from: from(i, r.cols[k]) })) : cells })),
})

const rounds = view<Rounds>({
  problems: (d) => {
    const s = stage(d, 'rounds')
    if (s.length !== 1) return ['data needs "db" and "sql" with one WITH RECURSIVE']
    return s[0].rounds.length > 11 ? [`${s[0].rounds.length} rounds make too many steps; choose a query with at most 10`] : []
  },
  make: (d) => {
    const f = net('Round by round', 'SQL')
    const s = stage(d, 'rounds')[0]
    const text = tidy(d.sql!)
    const q = (k: number) => statement('q', text, d.parts?.[k] ? [d.parts[k]!] : [])
    let all: Cell[][] = []
    const show = (read: Cell[][], fresh: Cell[][]) => {
      const was = all.length
      all = [...all, ...fresh]
      return rel([loose('work', { cols: s.cols, rows: read }, 'working table', () => 'seen'), loose('all', { cols: s.cols, rows: all }, `result: ${s.name}`, (i) => (i >= was ? 'now' : undefined))])
    }
    s.rounds.forEach((r, k) => {
      const read = k ? s.rounds[k - 1] : []
      f.step(
        k ? `Round ${k}: read ${n(read.length)}, find ${n(r.length)}` : `The start gives ${n(r.length)}`,
        d.say?.[k] ?? (k > 1 && words([...read, ...r]).length < 90 ? `It reads only what was new: ${words(read)}. From that comes ${words(r)}.` : k ? 'The part after UNION reads the working table, never the whole result. What it finds goes into the result, and is the next working table.' : 'The part before UNION runs once. Its rows go into the result, and they are the first working table.'),
        [q(k ? 1 : 0), show(read, r)],
        { result: `${n(all.length)} so far` },
      )
    })
    const last = s.rounds.at(-1)!
    f.step(`Round ${s.rounds.length}: read ${n(last.length)}, find nothing`, d.say?.stop ?? `${s.all ? 'No row comes out' : 'No new row comes out'}, so the next working table is empty. That ends the recursion.`, [q(1), show(last, [])], { result: 'it stops' })
    if (d.answer) f.step('The query after it reads the finished result', d.say?.answer ?? `From here on ${s.name} is a table like any other.`, [q(2), rel([loose('out', d.trace!.result, 'the answer', () => 'now')])], { result: n(d.trace!.result.rows.length) })
    return f.done()
  },
})

/* ------------------------------------------------------------------ tree */

interface Tree extends Answered {
  /** edges: two columns, from and to, by the names that stand in the boxes. */
  asks: { edges: string }
  /** The column of the recursion that names a box. */
  node: string
  /** Places for a map with cycles: [column, row]. A tree is placed by itself. */
  at?: Record<string, [number, number]>
  /** Shorter names for a narrow stage; the first three letters when left out. */
  short?: Record<string, string>
  /** Columns of the recursion to show; all when left out. */
  cols?: string[]
  say?: Record<string, string>
  /** What a round is called: "Level". */
  round?: string
  /** The first query and the part that repeats, to show the statement and light them. */
  parts?: [start: string, repeat: string]
}

/** Children under the middle of their parent; whole columns, so that the panel can place them. */
function places(edges: [string, string][]): Record<string, [number, number]> {
  const kids = new Map<string, string[]>()
  for (const [a, b] of edges) kids.set(a, [...(kids.get(a) ?? []), b])
  const below = new Set(edges.map(([, b]) => b))
  const out: Record<string, [number, number]> = {}
  let next = 0
  const put = (x: string, row: number): number => {
    const at = (kids.get(x) ?? []).map((y) => put(y, row + 1))
    const col = at.length ? Math.round((at[0] + at.at(-1)!) / 2) : (next += 2) - 2
    out[x] = [col, row]
    return col
  }
  for (const root of new Set(edges.map(([a]) => a))) if (!below.has(root)) put(root, 0)
  return out
}

const tree = view<Tree>({
  problems: (d) => {
    const s = stage(d, 'rounds')
    if (s.length !== 1 || !d.got?.edges) return ['data needs "sql" with one WITH RECURSIVE, asks.edges and "node"']
    const missing = [d.node, ...(d.cols ?? [])].filter((c) => !s[0].cols.includes(c))
    return missing.map((c) => `the recursion has no column "${c}"`)
  },
  make: (d) => {
    const f = net('The recursion on its map', 'SQL')
    const s = stage(d, 'rounds')[0]
    const edges = d.got!.edges.rows.map(([a, b]) => [a!, b!] as [string, string])
    const at = d.at ?? places(edges)
    const nodeAt = s.cols.indexOf(d.node)
    const cols = d.cols ?? s.cols
    const pick = cols.map((c) => s.cols.indexOf(c))
    const round = d.round ?? 'Round'
    const been = new Set<string>()
    const used = new Set<string>()
    let all: Cell[][] = []
    const draw = (fresh: Set<string>, before: Set<string>): StatesPanel => {
      const hot = new Set(edges.filter(([a, b]) => (before.has(a) && fresh.has(b)) || (before.has(b) && fresh.has(a) && !d.at)).map(([a, b]) => `${a}>${b}`))
      const p: StatesPanel = {
        id: 'tree',
        kind: 'states',
        boxes: Object.entries(at).map(([id, place]) => ({ id, short: d.short?.[id] ?? id.slice(0, 3), at: place, tone: fresh.has(id) ? 'now' : been.has(id) ? 'seen' : undefined })),
        arrows: edges.map(([a, b]) => ({ a, b, tone: hot.has(`${a}>${b}`) ? 'now' : used.has(`${a}>${b}`) ? 'seen' : undefined })),
        markers: [],
      }
      for (const h of hot) used.add(h)
      return p
    }
    const q = (k: number) => (d.parts ? [statement('q', tidy(d.sql!), [d.parts[k]])] : [])
    const list = (from: number) => rel([loose('all', { cols, rows: all.map((r) => pick.map((i) => r[i])) }, s.name, (i) => (i >= from ? 'now' : undefined))])
    let before = new Set<string>()
    s.rounds.forEach((r, k) => {
      const fresh = new Set(r.map((x) => x[nodeAt]!))
      const from = all.length
      all = [...all, ...r]
      const names = [...fresh]
      f.step(k ? `${round} ${k}: ${clip(names.join(', '), 40)}` : `Start at ${clip(names.join(', '), 40)}`, d.say?.[k] ?? (k ? 'One step on from the rows that were new in the last round, and from no others.' : 'The first query finds the place where the walk begins.'), [...q(k ? 1 : 0), draw(fresh, before), list(from)], { result: `${n(all.length)} so far` })
      for (const x of fresh) been.add(x)
      before = fresh
    })
    f.step('Nothing new: the walk is over', d.say?.stop ?? 'No row of the last round leads any further, so the working table is empty.', [...q(1), draw(new Set(), before), list(all.length)], { result: n(all.length) })
    return f.done()
  },
})

export const views: Views = { beside, slide, curve, rounds, tree }
