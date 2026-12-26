/* One operator, row by row: a selection tests, a projection closes columns, a join looks for partners, a division ticks a list, γ makes piles. */
import { view } from '../../compiler/view.ts'
import { db, type AnyPanel, type Relation, type Tone, type Value } from '../picture.ts'
import { colName, common, condText, find, holds, isUnary, parse, reads, run, show, type Expr, type Rel, type Run, type Tuple } from '../rules/algebra.ts'
import { count, isLeaf, leafName, list, load, marksOf, sheet, type Tables } from './tables.ts'

const text = (v: Value) => (v === null ? 'NULL' : String(v))
/** A row by its first values: "Asha", "1, C1". */
const say = (r: Tuple, rel: Rel) => {
  const i = rel.cols.findIndex((c) => c.name === 'name' || c.name === 'title')
  return i >= 0 ? text(r.cells[i]) : `(${r.cells.slice(0, 3).map(text).join(', ')})`
}

interface Data { tables: Tables; ask: { name: string; expr: string; end?: string }[]; label?: string }
export function byRow(title: string, tables: Tables, expr: string, end = '') {
  const { db: base, marks } = load(tables)
  const top = run(parse(expr), base)
  const { e, out } = top
  const n = db(title)
  const [a, b] = top.kids.map((k) => k.out)
  const name = (k: Run) => (isLeaf(k.e) ? leafName(k.e) : show(k.e))
  const answer = label_(e)
  const at = (parts: { x?: Parameters<typeof sheet>[3]; y?: Parameters<typeof sheet>[3]; got: Tuple[]; now?: string[]; tone?: Tone; from?: boolean; res?: Rel }, arrows: { id: string; from: string; to: string; tone?: Tone }[] = []): AnyPanel[] => {
    const now = new Set(parts.now)
    const res = parts.res ?? out
    const t: Relation[] = [sheet('x', name(top.kids[0]), a, { marks: marksOf(top.kids[0].e, marks), ...parts.x })]
    if (b) t.push(sheet('y', name(top.kids[1]), b, { marks: marksOf(top.kids[1].e, marks), ...parts.y }))
    t.push(sheet('out', answer, { cols: res.cols, rows: parts.got }, {
      rows: Object.fromEntries(parts.got.map((r) => [r.id, now.has(r.id) ? 'now' : parts.tone])),
      from: (r) => (now.has(r.id) && parts.from !== false ? r.from.slice(0, 2).map(([s, id]) => `${s ? 'y' : 'x'}.${id}`) : undefined),
    }))
    return [{ id: 'rows', kind: 'relations', tables: t, arrows }]
  }
  const done = (why: string) => n.step(`${count(out.rows.length)} in the answer`, `${why}${end ? ` ${end}` : ''}`, at({ got: out.rows, tone: 'done' }), { result: count(out.rows.length) })

  if (e.op === 'σ') {
    const cols = [...new Set(reads(e.cond).map((c) => find(a.cols, c)))]
    n.step(`The question: ${condText(e.cond)}?`, 'σ goes through the table and asks every row the same question. It looks at one row at a time and at nothing else.', at({ x: { cols: a.cols.map((_, i) => (cols.includes(i) ? 'now' : undefined)) }, got: [] }))
    const got: Tuple[] = []
    const tone: Record<string, Tone> = {}
    for (const r of a.rows) {
      const yes = holds(e.cond, a.cols, r.cells)
      const o = out.rows.find((x) => x.id === r.id)
      if (o && yes) got.push(o)
      const seen = `Here ${list(cols.map((i) => `${colName(a.cols[i], a.cols)} is ${text(r.cells[i])}`))}`
      n.step(`${say(r, a)}: ${yes ? 'stays' : yes === null ? 'unknown, so it goes' : 'goes'}`, `${seen}. ${yes ? 'The row is copied as it is.' : yes === null ? 'A comparison with NULL is neither true nor false. Only true lets a row through.' : 'The question is answered with no.'}`,
        at({ x: { rows: { ...tone, [r.id]: yes ? 'now' : 'bad' } }, got, now: yes ? [r.id] : [] }), { result: count(got.length) })
      tone[r.id] = yes ? 'seen' : 'gone'
    }
    done('The answer has the same columns as the table and never more rows.')
  } else if (e.op === 'π') {
    const cols = e.cols.map((c) => find(a.cols, c))
    n.step(`Keep ${list(e.cols)}`, 'π looks at columns. It does not test any row.', at({ x: { cols: a.cols.map((_, i) => (cols.includes(i) ? 'now' : undefined)) }, got: [] }))
    const all: Tuple[] = a.rows.map((r) => ({ id: r.id, cells: cols.map((i) => r.cells[i]), from: [[0, r.id]] }))
    n.step('The other columns close', 'Every row is copied without them. Some rows may look the same now.', at({ got: all, now: all.map((r) => r.id) }), { result: count(all.length) })
    const twins = out.rows.filter((r) => r.from.length > 1)
    if (twins.length) {
      const [panel] = at({ got: all })
      const t = (panel as { tables: Relation[] }).tables.at(-1)!
      t.rows.forEach((r) => { const k = twins.flatMap((x) => x.from.map(([, id], i): [string, number] => [id, i])).find(([id]) => id === r.id); if (k) r.tone = k[1] ? 'bad' : 'seen' })
      n.step('Equal rows appear', `${list(twins.map((r) => `${r.cells.map(text).join(', ')} stands ${r.from.length} times`))}. A relation is a set: it cannot hold the same row twice.`, [panel], { result: count(all.length) })
      done(`Equal rows melt into one: ${all.length} rows become ${out.rows.length}.`)
    } else done('No two rows became equal, so none is lost.')
  } else if (e.op === '∪' || e.op === '∩' || e.op === '−') {
    const same = (r: Tuple, s: Tuple) => r.cells.every((v, i) => v === s.cells[i])
    n.step('Two tables of the same shape', `The same number of columns with the same kind of values. ${e.op === '∪' ? 'Rows of both go into the answer.' : 'Each row of the first looks for its twin in the second.'}`, at({ got: [] }))
    const got: Tuple[] = []
    const tone: Record<string, Tone> = {}
    for (const r of a.rows) {
      const t = b.rows.find((s) => same(r, s))
      const o = out.rows.find((x) => x.id === r.id)
      if (o) got.push(o)
      const why = e.op === '∪' ? (t ? 'It is in both. It is written once.' : 'It is only in the first table.') : t ? `The second table has the very same row, so it ${e.op === '−' ? 'is taken away' : 'stays'}.` : `The second table does not have it, so it ${e.op === '−' ? 'stays' : 'goes'}.`
      n.step(`${say(r, a)} ${o ? 'stays' : 'goes'}`, why, at({ x: { rows: { ...tone, [r.id]: o ? 'now' : 'bad' } }, y: { rows: t ? { [t.id]: 'seen' } : {} }, got, now: o ? [r.id] : [] }), { result: count(got.length) })
      tone[r.id] = o ? 'seen' : 'gone'
    }
    if (e.op === '∪') for (const s of b.rows) {
      const o = out.rows.find((x) => x.id === `${s.id}'`)
      if (!o) continue
      got.push(o)
      n.step(`${say(s, b)} comes from the second`, 'It was not there yet, so it is added.', at({ y: { rows: { [s.id]: 'now' } }, got, now: [o.id] }), { result: count(got.length) })
    }
    done(e.op === '−' ? 'Rows that are only in the second table never mattered. Turned round, the answer is another one.' : e.op === '∩' ? 'Only what both tables have is left. The order of the two does not matter.' : 'Every row of either table is there, and none twice.')
  } else if (e.op === '÷') {
    const by = b.cols.map((c) => find(a.cols, c.name))
    const keep = a.cols.map((_, i) => i).filter((i) => !by.includes(i))
    const who = [...new Set(a.rows.map((r) => JSON.stringify(keep.map((i) => r.cells[i]))))].map((s) => JSON.parse(s) as Value[])
    n.step(`Who has all ${b.rows.length}?`, `The divisor is a checklist. For each ${list(keep.map((i) => a.cols[i].name))} there must be a row with every entry of the list.`, at({ y: { rows: Object.fromEntries(b.rows.map((s) => [s.id, 'now'])) }, got: [] }))
    const got: Tuple[] = []
    for (const w of who) {
      const mine = a.rows.filter((r) => keep.every((i, k) => r.cells[i] === w[k]))
      const has = (s: Tuple) => mine.some((r) => by.every((i, k) => r.cells[i] === s.cells[k]))
      const miss = b.rows.filter((s) => !has(s))
      const o = out.rows.find((x) => x.cells.every((v, i) => v === w[i]))
      if (o) got.push(o)
      const extra = mine.filter((r) => !b.rows.some((s) => by.every((i, k) => r.cells[i] === s.cells[k]))).length
      n.step(`${w.map(text).join(', ')}: ${miss.length ? `${list(miss.map((s) => s.cells.map(text).join(', ')))} missing` : 'the list is full'}`, miss.length ? 'One empty box is enough to go.' : `Every box is ticked.${extra ? ` ${extra === 1 ? 'One row more is' : `${extra} more rows are`} no harm: only the list is asked for.` : ''}`,
        at({ x: { rows: Object.fromEntries(mine.map((r) => [r.id, 'seen'])) }, y: { rows: Object.fromEntries(b.rows.map((s) => [s.id, has(s) ? 'done' : 'bad'])) }, got, now: o ? [o.id] : [] }), { result: count(got.length) })
    }
    done('The column of the list is gone: it was the question, not the answer.')
  } else if (e.op === 'γ') {
    const by = e.by.map((c) => find(a.cols, c))
    n.step(by.length ? `Piles by ${list(e.by)}` : 'One pile of all rows', by.length ? 'Rows with the same value there belong together. NULL makes a pile of its own.' : 'Nothing stands before the semicolon, so all rows are one group.', at({ x: { cols: a.cols.map((_, i) => (by.includes(i) ? 'now' : undefined)) }, got: [] }))
    const seen: Record<string, Tone> = {}
    out.rows.forEach((g, k) => {
      const mine = g.from.map(([, id]) => id)
      n.step(`${by.length ? by.map((_, i) => text(g.cells[i])).join(', ') : 'All'}: ${count(mine.length)}`, `${list(e.aggs.map((f, i) => `${f.fn}(${f.col}) is ${text(g.cells[by.length + i])}`))}. The pile becomes one row.`, at({ x: { rows: { ...seen, ...Object.fromEntries(mine.map((id) => [id, 'now'])) } }, got: out.rows.slice(0, k + 1), now: [g.id] }), { result: `${k + 1} of ${count(out.rows.length, 'group')}` })
      mine.forEach((id) => { seen[id] = 'gone' })
    })
    done('One row for each pile. Values that differ inside a pile can only come out through a function.')
  } else if (!isUnary(e) && e.op !== 'table') {
    const names = e.on || e.op === '×' ? [] : common(a, b)
    const [ca, cb] = [names.map((c) => find(a.cols, c)), names.map((c) => find(b.cols, c))]
    const both = [...a.cols, ...b.cols]
    const link = e.on ? reads(e.on).map((c) => find(both, c)) : [...ca, ...cb.map((i) => i + a.cols.length)]
    const lit = (cols: Rel['cols'], from: number) => cols.map((_, i): Tone | undefined => (link.includes(i + from) ? 'now' : undefined))
    n.step(e.op === '×' ? 'Every row meets every row' : e.on ? `Pairs with ${condText(e.on)}` : names.length ? `The common column${names.length > 1 ? 's' : ''}: ${list(names)}` : 'No common column', e.op === '×' ? 'Nothing is asked. Each row of the first table is paired with each row of the second.' : e.on ? 'Each row of the first table is held against each row of the second.' : names.length ? 'A natural join finds the names that both tables have, and compares only them.' : 'There is nothing to compare, so every pair fits.', at({ x: { cols: lit(a.cols, 0) }, y: { cols: lit(b.cols, a.cols.length) }, got: [] }))
    const got: Tuple[] = []
    const tone: Record<string, Tone> = {}
    const met = new Set<string>()
    for (const r of a.rows) {
      const mine = out.rows.filter((o) => o.from.some(([s, id]) => s === 0 && id === r.id))
      const mates = b.rows.filter((s) => (e.on ? holds(e.on, both, [...r.cells, ...s.cells]) === true : e.op === '×' || ca.every((i, k) => r.cells[i] !== null && r.cells[i] === s.cells[cb[k]])))
      mates.forEach((s) => met.add(s.id))
      got.push(...mine)
      const pad = !mates.length && mine.length > 0
      const col = ca.length && ca[0] === a.cols.length - 1 ? `.${colName(a.cols[ca[0]], a.cols)}` : ''
      const key = ca.length ? `${list(ca.map((i) => `${a.cols[i].name} ${text(r.cells[i])}`))}` : ''
      const why = mates.length ? (e.op === '⋉' ? 'It has a partner, so it stays. The partner itself is not written.' : e.op === '▷' ? 'It has a partner, so it goes.' : `${mates.length > 1 ? `${mates.length} partners: one new row for each.` : 'One partner: one new row.'}`) : pad ? (e.op === '▷' ? 'Nobody fits, and that is what is asked for.' : 'Nobody fits. An outer join keeps the row and writes NULL where the partner would stand.') : ca.length && ca.some((i) => r.cells[i] === null) ? 'NULL is not equal to anything, so it finds no partner.' : 'Nobody fits, so this row is not in the answer.'
      n.step(`${say(r, a)}${key ? `, ${key}` : ''}: ${mates.length || 'no'} partner${mates.length === 1 ? '' : 's'}`, why, at({ x: { rows: { ...tone, [r.id]: mine.length ? 'now' : 'bad' } }, y: { rows: Object.fromEntries(mates.map((s) => [s.id, 'seen'])) }, got, now: mine.map((o) => o.id) }, mates.slice(0, 5).map((s) => ({ id: `m${s.id}`.replaceAll('.', '_'), from: `x.${r.id}${col}`, to: `y.${s.id}`, tone: 'now' }))), { result: count(got.length) })
      tone[r.id] = mine.length ? 'seen' : 'gone'
    }
    if (e.op === '⟖' || e.op === '⟗') {
      const rest = out.rows.filter((o) => !got.includes(o))
      const lone = b.rows.filter((s) => !met.has(s.id))
      if (rest.length) {
        got.push(...rest)
        n.step(`${list(lone.map((s) => say(s, b)))}: nobody came`, 'These rows of the second table met no one. This join keeps them as well, with NULL on the other side.', at({ x: { rows: tone }, y: { rows: Object.fromEntries(lone.map((s) => [s.id, 'now'])) }, got, now: rest.map((r) => r.id) }), { result: count(got.length) })
      }
    }
    const lone = b.rows.filter((s) => !met.has(s.id))
    done(e.op === '×' ? `${a.rows.length} × ${b.rows.length} = ${out.rows.length}. The size of a product never depends on the values.` : lone.length && !'⟖⟗⋉▷'.includes(e.op) ? `${list(lone.map((s) => say(s, b)))} of the second table met no one either.` : 'Every row has been looked at.')
  }
  return n.done()
}
function label_(e: Expr): string {
  return isLeaf(e) ? leafName(e) : 'the answer'
}

export const rows = {
  /** The outermost operator of an expression, row by row; what is inside is worked out before. */
  rows: view<Data>({
    controls: (d) => (d.ask.length > 1 ? [{ kind: 'choice', key: 'ask', label: d.label ?? 'Expression', options: d.ask.map((a, i): [string, string] => [String(i), a.name]) }] : []),
    make: (d, input) => {
      const a = d.ask[Number(input.ask ?? 0)]
      return byRow(show(parse(a.expr)), d.tables, a.expr, a.end)
    },
  }),
}
