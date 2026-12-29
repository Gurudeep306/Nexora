/*
  A query shown the way SQL gives it its meaning: FROM, the joins, WHERE, the
  groups, HAVING, windows, SELECT, DISTINCT, ORDER BY, LIMIT. The trace
  (../../sql/lens/trace.ts) holds what PostgreSQL said at every stage; this file
  only chooses what stands on each step and says it in plain words. The same
  code draws a figure of a lesson and the reader's own query in the editor.
*/
import { tokens } from '../../sql/lens/tokens.ts'
import type { Cell, Rows, Stage, Trace, TraceSource, Truth } from '../../sql/lens/trace.ts'
import { net, type Tone } from '../network/picture.ts'
import type { RelCell, RelCol, RelPanel, RelRow, RelTable, SqlPanel } from './panels.ts'

export interface LensOptions {
  /** Rows of one table on the stage; the others are counted under it. */
  rows?: number
}
interface Row { id: string; cells: Cell[] }
interface Now { cols: RelCol[]; rows: Row[] }

const BLANK = '\u00a0'
const clip = (t: string, n: number) => {
  const s = t.replace(/\s+/g, ' ').trim()
  return s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s
}
/** An aggregate with several arguments is too long for the head of a column: string_agg(…). */
const head = (t: string) => (t.length > 26 && /^\w+\(/.test(t) ? `${/^\w+/.exec(t)![0]}(…)` : clip(t, 26))
const rowsOf = (n: number) => (n === 1 ? '1 row' : `${n === 0 ? 'no' : n} rows`)
const list = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)
const plain = (x: string) => x.replace(/"/g, '').toLowerCase()
/** A long decimal as far as it says something: 8.1500000000 is 8.15, 7.8333333333 is 7.833…. */
const neat = (v: string) => (/^-?\d+\.\d{5,}$/.test(v) ? (/^(-?\d+\.\d{0,3}?)0*$/.test(v) ? v.replace(/\.?0+$/, '') : `${v.slice(0, v.indexOf('.') + 4)}…`) : v)
const print = (v: Cell) => (v === null ? 'NULL' : neat(v))
const mark = (t: Truth) => (t === 't' ? 'yes' : t === 'f' ? 'no' : 'unknown')
const faded = (t: Truth): Tone | undefined => (t === 't' ? undefined : 'gone')

/** What the common functions do, for the step that puts a value on every row or group. */
const WORDS: Record<string, string> = {
  count: 'counts the values', sum: 'adds up the values', avg: 'takes the average of the values', min: 'finds the smallest value', max: 'finds the largest value', string_agg: 'joins the texts', array_agg: 'collects the values',
}
const FN: Record<string, string> = {
  row_number: 'ROW_NUMBER counts 1, 2, 3 in that order, and never gives two rows the same number.',
  rank: 'RANK gives equal rows the same number, and leaves a gap after them.',
  dense_rank: 'DENSE_RANK gives equal rows the same number, and leaves no gap after them.',
  ntile: 'NTILE deals the rows into buckets of nearly equal size.',
  lag: 'LAG reads the value of a row before this one in the same partition.',
  lead: 'LEAD reads the value of a row after this one in the same partition.',
  first_value: 'FIRST_VALUE reads the first row of the frame.',
  last_value: 'LAST_VALUE reads the last row of the frame, and the frame often ends at the present row.',
}

export function lens(t: Trace, o: LensOptions = {}) {
  const MOST = o.rows ?? 12
  const n = net('How the query runs', 'SQL')
  const words = tokens(t.sql)
  const used = new Set(words.filter((w) => w.k === 'word' || w.k === 'quoted').map((w) => plain(w.v)))
  /** Is this column still named in a clause that has not run? Others may go where there is no room. */
  const needed = (c: RelCol) => {
    const [, k, name] = /^(\d+)\.([^]*)$/.exec(c.id ?? '') ?? []
    if (name === undefined) return !c.soft
    return words.some((w, i) => (w.k === 'word' || w.k === 'quoted') && plain(w.v) === name.toLowerCase() && !done.some((d) => w.from >= d.from && w.to <= d.to) && (words[i - 1]?.v !== '.' || plain(words[i - 2].v) === t.from[Number(k)].name.toLowerCase()))
  }
  const done: { from: number; to: number }[] = []
  let now: Now = { cols: [], rows: [] }
  /** The name of a source's column: with the table when two tables have it. */
  const colName = (srcs: TraceSource[], s: number, c: string) => (srcs.some((x, i) => i !== s && x.cols.includes(c)) ? `${srcs[s].name}.${c}` : c)

  /** The first table stands with the word FROM before it. */
  const whole = ([from, to]: [number, number]): [number, number] => {
    const before = words.filter((w) => w.to <= from).at(-1)
    return before?.v === 'from' ? [before.from, to] : [from, to]
  }
  const step = (title: string, why: string, at: [number, number], tables: RelTable[], x: { links?: RelPanel['links']; result?: string } = {}) => {
    const sql: SqlPanel = { id: 'q', kind: 'sql', text: t.sql, lit: [...done.filter((d) => d.from !== at[0]).map((d) => ({ ...d, tone: 'seen' as const })), { from: at[0], to: at[1], tone: 'now' }] }
    n.step(clip(title, 60), clip(why, 260), [sql, { id: 'rel', kind: 'rel', beside: true, tables: tables.map((x) => ({ ...x, rows: x.rows.map((r) => ({ ...r, cells: r.cells.map((c) => (c === null ? c : typeof c === 'string' ? neat(c) : { ...c, v: c.v && neat(c.v) })) })) })), links: x.links?.length ? x.links : undefined }], { result: x.result })
  }
  const past = (at: [number, number]) => {
    if (!done.some((d) => d.from === at[0])) done.push({ from: at[0], to: at[1] })
  }

  /** The rows that stand on the stage when there are too many: those that `matter`, and a few others. */
  const choose = <T>(rows: T[], matter: (r: T) => boolean): { rows: T[]; more?: string } => {
    if (rows.length <= MOST) return { rows }
    const good = rows.filter(matter).slice(0, MOST - 3)
    const rest = rows.filter((r) => !good.includes(r)).slice(0, MOST - good.length)
    const pick = new Set([...good, ...rest])
    return { rows: rows.filter((r) => pick.has(r)), more: `and ${rows.length - pick.size} more` }
  }
  const table = (id: string, x: Now, more: (r: Row, i: number) => Partial<RelRow> = () => ({}), name?: string, matter: (r: Row) => boolean = () => true): RelTable => {
    const c = choose(x.rows, matter)
    return { id, name, cols: x.cols.map((c) => ({ ...c, soft: !needed(c) })), more: c.more, rows: c.rows.map((r) => ({ id: r.id, cells: r.cells, ...more(r, x.rows.indexOf(r)) })) }
  }
  /** A finished table that has no history on the stage. */
  const loose = (id: string, r: Rows, name?: string, tone?: Tone): RelTable => table(id, { cols: r.cols.map((c, i) => ({ id: `${id}${i}`, name: c, soft: i > 1 && !used.has(plain(c)) })), rows: r.rows.map((cells, i) => ({ id: String(i), cells })) }, () => ({ tone }), name)

  const joins = t.stages.filter((s) => s.op === 'join')
  const where = t.stages.find((s) => s.op === 'where')
  /** Joined rows that reach the end, by their place in the last join. */
  const last = joins.at(-1)?.rows ?? []
  const lives = last.filter((_, i) => !where || where.keep[i] === 't')
  const reaches = (r: number[]) => lives.some((l) => r.every((v, i) => v === l[i]))
  let grouped = false
  let extra: { col: RelCol; of: (i: number) => RelCell } | undefined

  const sourceCols = (k: number, srcs: TraceSource[], merged: string[] = []): { col: RelCol; at: number }[] =>
    srcs[k].cols.flatMap((c, i) => (merged.includes(c) ? [] : [{ at: i, col: { id: `${k}.${c}`, name: colName(srcs, k, c), soft: !used.has(plain(c)) } }]))

  const stages: { [K in Stage['op']]: (s: Extract<Stage, { op: K }>) => void } = {
    cte: (s) => {
      step(`WITH ${s.name}: run this query first`, `Its rows get the name ${s.name}. From here on the statement can read ${s.name} like any other table. It disappears when the statement ends.`, s.at, [loose(`c-${s.name}`, s.table, s.name, 'now')], { result: rowsOf(s.table.rows.length) })
    },
    rounds: (s) => {
      let before: Cell[][] = []
      s.rounds.forEach((r, k) => {
        const all = [...before, ...r]
        const cut = Math.max(0, all.length - MOST)
        const t0 = loose(`c-${s.name}`, { cols: s.cols, rows: all }, s.name)
        const rows = all.map((cells, i): RelRow => ({ id: String(i), cells, tone: i >= before.length ? 'now' : undefined })).slice(cut)
        const tail = k === s.rounds.length - 1
        if (k < 5 || tail)
          step(k ? `Round ${k}: ${rowsOf(r.length)} from the round before` : 'The starting query gives the first rows', `${k ? 'The second part reads only the rows that were new in the last round, and adds what it finds.' : 'The part before UNION runs once.'}${tail ? ` The next round finds nothing${s.all ? '' : ' new'}, so the recursion stops.` : ''}`, s.at, [{ ...t0, rows, more: cut ? `and ${cut} before these` : undefined }], { result: `${rowsOf(all.length)} so far` })
        before = all
      })
    },
    join: (s) => {
      const srcs = t.from.slice(0, s.source + 1)
      const src = srcs[s.source]
      const cols = sourceCols(s.source, srcs, s.merged)
      const own: Now = { cols: cols.map((c) => c.col), rows: src.rows.map((r, i) => ({ id: String(i), cells: cols.map((c) => r[c.at]) })) }
      const what = src.is === 'table' && src.body !== src.name ? `${src.body} ${src.name}` : src.name
      if (!s.source) {
        now = own
        const seen = new Set(lives.map((l) => l[0]))
        step(`FROM ${what}: start with every row`, src.is === 'query' ? 'The query in brackets has run. Its rows are the table that the rest of the statement works on.' : 'The statement begins here, although SELECT is written first. Nothing is chosen yet: every row and every column is there.', s.at, [table('w', now, undefined, what, (r) => seen.has(Number(r.id)))], { result: rowsOf(now.rows.length) })
        return
      }
      const was = now
      const full: Now = { cols: cols.map((c) => c.col), rows: own.rows }
      const pairs = s.rows.filter((r) => r[s.source] >= 0 && r.slice(0, -1).some((v) => v >= 0))
      const left = (r: number[]) => r.slice(0, -1).join('-')
      const hasA = new Set(pairs.map(left))
      const hasB = new Set(pairs.map((r) => String(r[s.source])))
      const every = (!s.on && !s.merged) || /^on\s+true$/i.test(s.on ?? '')
      const [keepA, keepB] = [s.kind === 'left' || s.kind === 'full', s.kind === 'right' || s.kind === 'full']
      const tone = (id: string, has: Set<string>, keep: boolean): Tone | undefined => (has.has(id) ? undefined : keep ? 'seen' : 'gone')
      const cond = s.merged ? `${list(s.merged)} ${s.merged.length > 1 ? 'are' : 'is'} the same in both` : s.on ? `${clip(s.on.replace(/^on\s+/i, ''), 70)} is true` : ''
      const ends = new Set(s.rows.filter(reaches).map(left))
      const a = table('w', was, (r) => ({ tone: tone(r.id, hasA, keepA) }), srcs.slice(0, -1).map((x) => x.name).join(' + '), (r) => ends.has(r.id))
      const endsB = new Set(s.rows.filter(reaches).map((r) => String(r[s.source])))
      const b = table(`s${s.source}`, full, (r) => ({ tone: tone(r.id, hasB, keepB) }), what, (r) => endsB.has(r.id))
      const on = new Set([...a.rows.map((r) => `w:${r.id}`), ...b.rows.map((r) => `s${s.source}:${r.id}`)])
      const links = pairs.map((r) => ({ a: `w:${left(r)}`, b: `s${s.source}:${r[s.source]}`, tone: 'now' as const })).filter((l) => on.has(l.a) && on.has(l.b))
      const KIND = { first: '', comma: 'The comma', cross: 'CROSS JOIN', inner: 'JOIN', left: 'LEFT JOIN', right: 'RIGHT JOIN', full: 'FULL JOIN' }[s.kind]
      const lonely = s.rows.length - pairs.length
      step(every && t.from[s.source].is === 'table' ? `${KIND} pairs every row with every row` : `${KIND} ${what}: find the partners of each row`, every && t.from[s.source].is !== 'table' ? 'What stands on the right was worked out for each row on the left, so a row meets only its own results.' : every ? `There is no condition here, so each row on the left meets each row on the right.${where ? ' WHERE has to throw the wrong pairs away later.' : ''}` : `A line joins two rows for which ${cond}. ${keepA || keepB ? 'Grey rows have no partner, but this join keeps them.' : 'Rows without a line have no partner, and this join drops them.'}`, s.at, [a, b], { links: links.length > 48 ? [] : links, result: pairs.length === was.rows.length * own.rows.length ? `${was.rows.length} × ${own.rows.length} pairs` : rowsOf(pairs.length).replace(/row/, 'pair') })
      now = {
        cols: [...was.cols, ...own.cols],
        rows: s.rows.map((r) => {
          const l = was.rows.find((x) => x.id === left(r))
          return { id: r.join('-'), cells: [...(l?.cells ?? was.cols.map(() => null)), ...(r[s.source] < 0 ? cols.map(() => null) : own.rows[r[s.source]].cells)] }
        }),
      }
      // USING and NATURAL show the common column once; an outer join fills it from either side.
      for (const m of s.merged ?? []) {
        const c = now.cols.findIndex((x) => x.id!.endsWith(`.${m}`))
        s.rows.forEach((r, i) => { if (c >= 0 && now.rows[i].cells[c] === null && r[s.source] >= 0) now.rows[i].cells[c] = src.rows[r[s.source]][src.cols.indexOf(m)] })
      }
      const m = was.cols.length
      // The lines have been drawn: the columns of the condition may go where there is no room.
      past(s.at)
      const joined = table('w', now, undefined, srcs.map((x) => x.name).join(' + '), (r) => reaches(r.id.split('-').map(Number)))
      const parts = new Map(s.rows.map((r) => [r.join('-'), r]))
      joined.rows = joined.rows.map((r) => {
        const j = parts.get(r.id)!
        return { ...r, tone: lonely && (j[s.source] < 0 || j.slice(0, -1).every((v) => v < 0)) ? 'seen' : undefined, cells: r.cells.map((v, i) => { const x = v as Cell; return x === null ? null : { v: x, from: i < m ? `w:${left(j)}:${now.cols[i].id}` : `s${s.source}:${j[s.source]}:${now.cols[i].id}` } }) }
      })
      const partners = new Map<string, number>()
      for (const r of pairs) for (const k of [`l${left(r)}`, `r${r[s.source]}`]) partners.set(k, (partners.get(k) ?? 0) + 1)
      const most = Math.max(0, ...partners.values())
      step('Each pair becomes one longer row', lonely ? `A kept row without a partner gets NULL in the columns of the other table (${rowsOf(lonely)} here).` : `${most > 1 ? `A row with ${most} partners is written ${most} times, once for each.` : !most ? 'There is no pair, so there is nothing to write.' : 'No row had more than one partner, so nothing is written twice.'} From now on this is one table.`, s.at, [joined], { result: rowsOf(now.rows.length) })
    },
    sub: (s) => {
      const inner = clip(s.text, 60)
      if (s.rows) {
        const one = s.rows.length === 1 && s.cols.length === 1
        step(one ? `The inner query gives one value: ${print(s.rows[0][0])}` : 'The inner query runs first', `It does not use the outer row, so one run is enough. ${one ? 'The value stands in its place.' : 'The condition will look into this list.'}`, s.at, [table('w', now), loose('sub', { cols: s.cols, rows: s.rows }, 'inner query', 'now')], { result: one ? print(s.rows[0][0]) : rowsOf(s.rows.length) })
        return
      }
      const say = (r: Cell[][]): RelCell => ({ v: !r.length ? 'no row' : r.length === 1 && s.cols.length === 1 ? print(r[0][0]) : rowsOf(r.length), tone: r.length ? 'now' : 'gone' })
      extra = { col: { id: 'inner', name: 'inner query' }, of: (i) => say(s.per![i]) }
      if (grouped) return
      step('The inner query runs again for every row', `${inner} uses a value of the outer row, so its answer can differ from row to row. The last column shows what it finds for each.`, s.at, [withExtra(table('w', now))])
    },
    where: (s) => {
      const u = s.keep.filter((k) => k === 'u').length
      const parts = s.parts.length > 1 && s.parts.length < 4
      const TRUTH = { t: 'true', f: 'false', u: 'unknown' }
      const v = table('w', now, (_, i) => ({ mark: mark(s.keep[i]), tone: faded(s.keep[i]) }), undefined, (r) => s.keep[now.rows.indexOf(r)] === 't')
      const by = new Map(now.rows.map((r, i) => [r.id, i]))
      if (parts) {
        v.cols = [...v.cols, ...s.parts.map((p, i): RelCol => ({ id: `part${i}`, name: clip(p, 18), soft: true }))]
        v.rows = v.rows.map((r) => ({ ...r, cells: [...r.cells, ...s.parts.map((_, i) => TRUTH[s.values[by.get(r.id)!][i]])] }))
      }
      step('WHERE asks its question of every row', `Is ${clip(s.parts.join(' AND '), 90)} true for this row? ${u ? `Compared with NULL the answer is unknown (?), and unknown is not true.` : 'Each row is judged alone. It cannot see the others.'}`, s.at, [withExtra(v)], { result: `${s.keep.filter((k) => k === 't').length} of ${rowsOf(s.keep.length)}` })
      extra = undefined
      keep(s.keep, s.at, 'WHERE')
    },
    group: (s) => {
      const srcOf = (k: string) => {
        const name = plain(k)
        return now.cols.findIndex((c) => plain(c.name) === name || c.id!.toLowerCase().endsWith(`.${name}`) || (name.includes('.') && plain(c.name) === name.split('.')[1]))
      }
      const at = s.keys.map(srcOf)
      const rowAt = (i: number) => now.rows.find((r) => r.id === last[i].join('-')) ?? now.rows[0]
      const order = s.groups.flatMap((g, k) => (last.length ? g.rows.map((i) => ({ ...rowAt(i), g: k })) : now.rows.map((r) => ({ ...r, g: k }))))
      const keys = s.keys.map((k) => clip(k, 24))
      if (s.keys.length) {
        const v = table('w', { cols: now.cols.map((c, i) => ({ ...c, tone: at.includes(i) ? 'seen' : undefined, soft: at.includes(i) ? false : c.soft })), rows: order }, (r) => ({ group: String((r as Row & { g: number }).g) }))
        step(`GROUP BY ${keys.join(', ')}: equal values together`, `Rows with the same ${list(keys)} form one group.${s.groups.some((g) => g.key.includes(null)) ? ' All NULLs go into one group.' : ''} Nothing is lost yet, the rows only stand together.`, s.at, [v], { result: `${s.groups.length} group${s.groups.length === 1 ? '' : 's'}` })
      }
      const cols: RelCol[] = [...s.keys.map((k, i): RelCol => ({ id: at[i] >= 0 ? now.cols[at[i]].id : `key${i}`, name: at[i] >= 0 ? now.cols[at[i]].name : clip(k, 22) })), ...s.aggs.map((a): RelCol => ({ id: `agg:${a.text}`, name: head(a.text) }))]
      const old = now
      now = { cols: cols.length ? cols : [{ id: 'one', name: 'group' }], rows: s.groups.map((g, k) => ({ id: `g${k}`, cells: cols.length ? [...g.key, ...s.aggs.map((a) => a.values[k])] : ['all rows'] })) }
      const v = table('w', now)
      v.rows = v.rows.map((r) => {
        const g = s.groups[Number(r.id.slice(1))]
        const first = g.rows.length && last.length ? rowAt(g.rows[0]).id : undefined
        return { ...r, cells: r.cells.map((c, i) => (i < s.keys.length && at[i] >= 0 && first && c !== null ? { v: c as string, from: `w:${first}:${old.cols[at[i]].id}` } : i >= s.keys.length ? { v: c as Cell, tone: 'now' as const } : c)) }
      })
      const first = s.aggs[0]
      const does = first && (/\(\s*\*\s*\)/.test(first.text) ? 'counts the rows' : (WORDS[/^\w+/.exec(first.text)![0].toLowerCase()] ?? 'works on the values'))
      const nulls = s.aggs.find((a) => !/\(\s*\*\s*\)|^(array|jsonb?)_/i.test(a.text))
      step(s.keys.length ? 'Each group becomes one row' : 'All rows together become one row', `${first ? `${clip(first.text, 50)} ${does} of ${s.keys.length ? 'one group' : 'the whole table'}.` : ''} ${nulls ? `${nulls === first ? 'It' : clip(nulls.text, 40)} passes over NULL.` : ''} The single rows can no longer be seen.`.trim(), s.at, [v], { result: rowsOf(now.rows.length) })
      grouped = true
    },
    having: (s) => {
      step('HAVING asks its question of every group', `Is ${clip(s.text, 90)} true for this group? WHERE came too early for this: the groups did not exist then.`, s.at, [table('w', now, (_, i) => ({ mark: mark(s.keep[i]), tone: faded(s.keep[i]) }))], { result: `${s.keep.filter((k) => k === 't').length} of ${s.keep.length} groups` })
      keep(s.keep, s.at, 'HAVING')
    },
    window: (s) => {
      const id = (u: number) => (grouped ? `g${u}` : last[u].join('-'))
      const by = new Map(now.rows.map((r) => [r.id, r]))
      const unit = new Map<string, number>()
      const rows = s.parts.flatMap((p, k) => p.rows.flatMap((u) => { const r = by.get(id(u)); unit.set(id(u), u); return r ? [{ ...r, g: k }] : [] }))
      const col: RelCol = { id: `win:${s.text}`, name: clip(s.text.replace(/\s+over\b[^]*/i, ''), 22) }
      const frames = (r: Row) => ({ group: String((r as Row & { g: number }).g) })
      const [p, o2] = [s.partition.map((x) => clip(x, 30)), s.order.map((x) => clip(x, 30))]
      now = { cols: now.cols, rows }
      step(p.length ? `The window: one frame for each ${list(p)}` : 'The window: all rows, in one frame', `${p.length ? `PARTITION BY puts equal ${list(p)} together.` : 'Without PARTITION BY all rows are one partition.'} ${o2.length ? `ORDER BY sorts ${p.length ? 'each part' : 'them'} by ${list(o2)}.` : ''} No row is lost, unlike GROUP BY.`, s.at, [table('w', now, frames)])
      const wide = { cols: [...now.cols, col], rows: rows.map((r) => ({ ...r, cells: [...r.cells, s.values[unit.get(r.id)!]] })) }
      const seen = table('w', wide, frames)
      const reads = !['row_number', 'rank', 'dense_rank', 'ntile', 'lag', 'lead', 'percent_rank', 'cume_dist'].includes(s.fn)
      // The row to watch: one whose frame is a part of its partition, in the middle of it.
      const big = [...s.parts].sort((a, b) => b.rows.length - a.rows.length)[0]?.rows ?? []
      const partly = big.filter((u) => s.frames[u].length > 1 && s.frames[u].length < big.length)
      const watch = partly[0] ?? big[Math.min(1, big.length - 1)]
      if (watch !== undefined && seen.rows.some((r) => r.id === id(watch))) {
        const inside = new Set((reads ? s.frames[watch] : big.slice(0, big.indexOf(watch) + 1)).map(id))
        const blank = seen.rows.map((r): RelRow => ({ ...r, tone: r.id === id(watch) ? 'now' : inside.has(r.id) ? 'seen' : undefined, cells: r.cells.map((c, i) => (i < now.cols.length ? c : r.id === id(watch) ? { v: s.values[watch], tone: 'now' as const } : BLANK)) }))
        step(`One row: ${clip(col.name, 30)} is ${clip(print(s.values[watch]), 16)}`, reads ? `The coloured row looks at its frame, the ${rowsOf(inside.size)} with a tint. ${s.frame ? `The frame is ${clip(s.frame, 60)}.` : o2.length ? 'With ORDER BY and no frame written, it goes from the start of the partition to this row and its equals.' : 'Without ORDER BY it is the whole partition.'}` : (FN[s.fn] ?? 'The value depends on where the row stands in its partition.'), s.at, [{ ...seen, rows: blank }])
      }
      now = wide
      step('The same for every row', `${reads ? 'Each row has its own frame, so each gets its own value.' : (FN[s.fn] ?? 'Each row gets the value for its own place.')} The value stands beside the row as a new column.`, s.at, [{ ...seen, rows: seen.rows.map((r) => ({ ...r, cells: r.cells.map((c, i) => (i < seen.cols.length - 1 ? c : { v: c as Cell, tone: 'seen' as const })) })) }])
    },
    select: (s) => {
      const id = (u: number) => (grouped ? `g${u}` : (last[u]?.join('-') ?? '0'))
      const n0 = new Map<string, number>()
      const from = now
      const byId = new Map(from.rows.map((r) => [r.id, r]))
      const taken = new Set<string>()
      const starred = words.some((w, i) => w.v === '*' && ['select', ',', '.', 'distinct', 'all'].includes(words[i - 1]?.v))
      // t.name AS guide only gives a new name: which column of the stage it is.
      const word = (i: number) => (words[i]?.k === 'word' || words[i]?.k === 'quoted' ? plain(words[i].v) : undefined)
      const renamed = new Map<string, RelCol>()
      words.forEach((w, i) => {
        if (w.v !== 'as' || w.from < s.at[0] || w.to > s.at[1] || !word(i - 1) || !word(i + 1)) return
        const dot = words[i - 2]?.v === '.'
        if (![',', 'select', 'distinct', 'all'].includes(words[i - (dot ? 4 : 2)]?.v)) return
        const [table, col] = [dot ? word(i - 3) : undefined, word(i - 1)!]
        const c = from.cols.find((x) => { const [, k, name] = /^(\d+)\.([^]*)$/.exec(x.id ?? '') ?? []; return name === undefined ? !table && plain(x.name) === col : plain(name) === col && (!table || plain(t.from[Number(k)].name) === table) })
        if (c) renamed.set(word(i + 1)!, c)
      })
      // A column that is only copied keeps its id, and so glides to its new place.
      const cols = s.cols.map((name, i): RelCol => {
        const same = from.cols.find((c, k) => !taken.has(c.id!) && (renamed.get(plain(name)) === c || c.name === name || c.id!.endsWith(`.${name}`) || (c.id!.startsWith('agg:') || c.id!.startsWith('win:'))) && s.rows.every((r, j) => { const x = byId.get(id(s.of[j])); return !x || x.cells[k] === r[i] }))
        if (same) taken.add(same.id!)
        return { id: same?.id ?? `out${i}`, name, soft: starred && !used.has(plain(name)) && i > 1 }
      })
      now = {
        cols,
        rows: s.rows.map((cells, j) => {
          const u = id(s.of[j])
          const k = n0.get(u) ?? 0
          n0.set(u, k + 1)
          return { id: k ? `${u}+${k}` : u, cells }
        }),
      }
      const fresh = cols.filter((c) => c.id!.startsWith('out')).map((c) => c.name)
      const v = table('w', now)
      v.rows = v.rows.map((r) => ({ ...r, cells: r.cells.map((c, i) => (cols[i].id!.startsWith('out') ? { v: c as Cell, tone: 'seen' as const } : c)) }))
      const all = starred && !fresh.length && cols.length === from.cols.length
      const as = words.find((w) => w.v === 'as' && w.from > s.at[0] && w.to < s.at[1])
      step(!joins.length ? 'SELECT works out its values' : all ? 'SELECT * keeps every column' : fresh.length ? 'SELECT works out the columns of the answer' : 'SELECT picks the columns', `${!joins.length ? 'There is no FROM, so there is one row.' : all ? 'The star stands for all columns, in the order the tables have them.' : 'Written first, run almost last: only now are the columns of the answer chosen.'}${fresh.length ? ` ${clip(list(fresh), 80)} ${fresh.length > 1 ? 'are' : 'is'} worked out for each ${grouped ? 'group' : 'row'}.` : ''}${as ? ' The names given with AS begin to exist here.' : ''}`, s.at, [v], { result: `${rowsOf(now.rows.length)}, ${cols.length} column${cols.length === 1 ? '' : 's'}` })
      out = now
    },
    distinct: (s) => {
      const k = new Set(s.keep)
      step(s.on ? `DISTINCT ON keeps the first row of each ${clip(s.on, 20)}` : 'DISTINCT: rows that are equal in every column', s.on ? 'Which row is the first is decided by ORDER BY.' : 'The whole row is compared, not only the first column. Two NULLs count as equal here.', s.at, [table('w', now, (_, i) => ({ mark: k.has(i) ? 'yes' : 'no', tone: k.has(i) ? undefined : 'gone' }))])
      now = { ...now, rows: now.rows.filter((_, i) => k.has(i)) }
      step('One of each remains', `${rowsOf(k.size)} of ${out.rows.length} stay.`, s.at, [table('w', now)], { result: rowsOf(now.rows.length) })
    },
    order: (s) => {
      const keys = s.keys.map((x) => clip(x, 40))
      now = { cols: now.cols.map((c) => ({ ...c, tone: s.keys.some((x) => { const [w, q] = plain(x).split(/\s+/)[0].split('.').reverse(); return w === plain(c.name) && (!q || true) }) ? 'seen' : undefined })), rows: s.rows.map((i) => out.rows[i]) }
      step(`ORDER BY ${keys.join(', ')}`, `The rows are put in order. ${s.keys.length > 1 ? 'The second key decides only where the first is equal. ' : ''}Without ORDER BY no order is promised, even if it looks sorted.`, s.at, [table('w', now)], { result: rowsOf(now.rows.length) })
    },
    limit: (s) => {
      now = { ...now, rows: s.rows.map((i) => out.rows[i]) }
      step(s.skip ? `Pass over ${rowsOf(s.skip)}, then keep ${s.rows.length}` : `LIMIT keeps the first ${rowsOf(s.rows.length)}`, 'This is the very last thing that happens, after the rows are in order.', s.at, [table('w', now)], { result: rowsOf(now.rows.length) })
    },
    set: (s) => {
      const NAME = `${s.kind.toUpperCase()}${s.all ? ' ALL' : ''}`
      const SAY = {
        union: s.all ? 'UNION ALL puts the second list under the first. Equal rows stay as often as they come.' : 'UNION puts both lists together and keeps equal rows only once.',
        intersect: `INTERSECT keeps the rows that are in both lists${s.all ? ', as often as both have them' : ', each of them once'}.`,
        except: `EXCEPT keeps the rows of the first list that are not in the second${s.all ? ', one for one' : ', each of them once'}.`,
      }[s.kind]
      const taken = new Set(s.rows.map(([a, i]) => `${a}${i}`))
      const side = (k: 0 | 1, r: Rows): Now => ({ cols: s.left.cols.map((c, i) => ({ id: `set${i}`, name: k ? r.cols[i] : c })), rows: r.rows.map((cells, i) => ({ id: `${k}${i}`, cells })) })
      const [l, r] = [side(0, s.left), side(1, s.right)]
      step(`${NAME}: two finished lists`, `Both queries have run on their own. ${SAY}`, s.at, [table('w', l, (x) => ({ tone: taken.has(x.id) ? undefined : 'gone' }), 'first query'), table('s', r, (x) => ({ tone: taken.has(x.id) ? undefined : 'gone' }), 'second query')], { result: `${s.left.rows.length} and ${rowsOf(s.right.rows.length)}` })
      now = { cols: l.cols, rows: s.rows.map(([k, i]) => ({ id: `${k}${i}`, cells: (k ? s.right : s.left).rows[i] })) }
      out = now
      const v = table('w', now)
      v.rows = v.rows.map((x) => (x.id.startsWith('1') ? { ...x, cells: x.cells.map((c, i) => (c === null ? null : { v: c as string, from: `s:${x.id}:set${i}` })) } : x))
      step('The two lists become one', 'Columns are matched by their place, not by their name. The names come from the first query.', s.at, [v], { result: rowsOf(now.rows.length) })
    },
  }
  let out: Now = now
  const withExtra = (v: RelTable): RelTable => {
    if (!extra) return v
    const by = new Map(now.rows.map((r, i) => [r.id, i]))
    return { ...v, cols: [...v.cols, extra.col], rows: v.rows.map((r) => ({ ...r, cells: [...r.cells, extra!.of(by.get(r.id)!)] })) }
  }
  const keep = (truth: Truth[], at: [number, number], what: string) => {
    const left = truth.length
    now = { ...now, rows: now.rows.filter((_, i) => truth[i] === 't') }
    if (now.rows.length < left) step(what === 'WHERE' ? 'Only the true rows go on' : 'Only the true groups go on', 'The others are gone for every step that follows.', at, [table('w', now)], { result: rowsOf(now.rows.length) })
  }
  // The stages of the figure come in the order they run; a new clause leaves the last one behind it, quietly lit.
  let before: [number, number] | undefined
  for (const s of t.stages) {
    const at = whole(s.at)
    if (before && before[0] !== at[0]) past(before)
    before = at
    ;(stages[s.op] as (x: Stage) => void)({ ...s, at })
  }
  return n.done()
}
