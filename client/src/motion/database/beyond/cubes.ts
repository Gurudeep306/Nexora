/* A warehouse: from the shops into one place, a star of tables, and a cube that is folded and cut. */
import type { MapPanel } from '../../network/picture.ts'
import { view, type Views } from '../../compiler/view.ts'
import { db, type AnyPanel, type CubePanel, type GraphPanel, type Relation, type Value } from '../picture.ts'
import { cubeRows, sums, type Fact } from '../rules/beyond.ts'

const say = (x: number) => x.toLocaleString('en-US')
const big = (w: string) => w[0].toUpperCase() + w.slice(1)
interface Dim { name: string; values: string[] }
type Op = 'up' | 'down' | 'slice' | 'dice' | 'pivot'

/** The cube of some facts; rows, columns and slabs are dimensions by number. */
function cubeOf(facts: Fact[], dims: Dim[], [r, c, s]: [number, number, number], keep: { slabs?: string[]; rows?: string[]; cols?: string[] } = {}, o: { out?: string; tone?: (r: string, c: string, s: string) => boolean } = {}): CubePanel {
  const all = sums(facts, [r, c, s])
  const pick = (d: Dim, k?: string[]) => (k ? d.values.filter((v) => k.includes(v)) : d.values)
  const [R, C, S] = [pick(dims[r], keep.rows), pick(dims[c], keep.cols), pick(dims[s], keep.slabs)]
  return { id: 'c', kind: 'cube', rows: { name: dims[r].name, values: R }, cols: { name: dims[c].name, values: C }, slabs: S.map((sv) => ({ id: sv, name: sv, out: o.out === sv, tone: o.out === sv ? 'now' : undefined, cells: R.map((rv) => C.map((cv) => all.get(`${rv}|${cv}|${sv}`) ?? 0)), tones: o.tone && R.map((rv) => C.map((cv) => (o.tone!(rv, cv, sv) ? 'now' as const : undefined))) })) }
}

export const views: Views = {
  /** Data comes from the running shops into the warehouse. */
  load: view({
    make: () => {
      const n = db('From the shops to the warehouse')
      const nodes: MapPanel['nodes'] = [
        { id: 'tills', part: 'shop', name: 'Shops', note: 'date 5/1/26', at: [0, 0] }, { id: 'web', part: 'server', name: 'Web shop', note: 'date 2026-01-05', at: [0, 1.4] },
        { id: 'etl', part: 'gate', name: 'Clean', at: [1.3, 0.7] }, { id: 'dw', part: 'database', name: 'Warehouse', at: [2.6, 0.7] }, { id: 'boss', part: 'person', name: 'Analyst', at: [3.9, 0.7] },
      ]
      const links: MapPanel['links'] = [{ a: 'tills', b: 'etl' }, { a: 'web', b: 'etl' }, { a: 'etl', b: 'dw' }, { a: 'dw', b: 'boss' }]
      const show = (lit: string[], packets: MapPanel['packets'] = []): AnyPanel[] => [{ id: 'm', kind: 'map', nodes: nodes.map((x) => ({ ...x, tone: x.id === lit[0] ? 'now' : lit.includes(x.id) ? 'seen' : undefined })), links, packets }]
      n.step('Two systems at work', 'The tills and the web shop write thousands of small changes. They must be fast, and they keep only what they need today. They even write dates in two ways.', show(['tills', 'web']))
      n.step('Take a copy at night', 'The sales of the day are copied out. The shops go on and notice nothing.', show(['etl'], [{ id: 'a', at: ['tills', 'etl', 0.55], tone: 'now' }, { id: 'b', at: ['web', 'etl', 0.55], tone: 'now' }]), { result: 'extract' })
      n.step('Make them alike', 'One way to write a date, one code for each item, no sale twice. This is most of the work in a real project.', show(['etl'], [{ id: 'a', at: 'etl', tone: 'now' }]), { result: 'transform' })
      n.step('Lay them down', 'New rows are added, old ones stay as they were. So the warehouse remembers years, not only today.', show(['dw'], [{ id: 'a', at: 'dw', tone: 'now' }]), { result: 'load' })
      n.step('Ask heavy questions here', '“Sales by month and city for five years” reads millions of rows. Here it stops nobody from paying at a till.', show(['dw', 'boss']), { result: 'reading and selling do not disturb each other' })
      return n.done()
    },
  }),
  /** A star: the table of facts in the middle, its dimensions around it, and one question. */
  star: view<{ facts: [string, string, string, number][]; stores: [string, string, string][]; items: [string, string, string][]; days: [string, string, string][]; group: string }>({
    make: (d) => {
      const n = db('A star schema')
      const F = (lit: number[] = []): Relation => ({ id: 'sales', name: 'sales (facts)', cols: [{ name: 'day', mark: 'foreign' }, { name: 'store', mark: 'foreign' }, { name: 'item', mark: 'foreign' }, 'amount'], rows: d.facts.map((f, i) => ({ id: `f${i}`, cells: f, tone: lit.includes(i) ? 'now' : undefined })) })
      const D = (id: string, cols: [string, string, string], rows: [string, string, string][], lit?: string[]): Relation => ({ id, name: id, cols: [{ name: cols[0], mark: 'key' }, cols[1], cols[2]], rows: rows.map((r) => ({ id: r[0], cells: r, tone: lit?.includes(r[0]) ? 'now' : undefined })) })
      const stores = (lit?: string[]) => D('stores', ['store', 'city', 'state'], d.stores, lit)
      const items = (lit?: string[]) => D('items', ['item', 'name', 'kind'], d.items, lit)
      const days = () => D('days', ['day', 'month', 'year'], d.days)
      const show = (tables: Relation[], arrows: { id: string; from: string; to: string; tone?: 'now' }[] = []): AnyPanel[] => [{ id: 's', kind: 'relations', tables, arrows }]
      n.step('The facts', 'One row for each thing that happened: a sale. It has a number that can be added, and codes that say when, where and what. This table is long and narrow.', show([F()]))
      n.step('Around them the dimensions', 'Each code leads to one small table with everything that people want to ask by. All arrows start at the facts: a star.', show([F([0]), days(), stores(), items()], [{ id: 'a', from: 'sales.f0.day', to: `days.${d.facts[0][0]}`, tone: 'now' }, { id: 'b', from: 'sales.f0.store', to: `stores.${d.facts[0][1]}`, tone: 'now' }, { id: 'c', from: 'sales.f0.item', to: `items.${d.facts[0][2]}`, tone: 'now' }]))
      const kinds = d.items.filter((i) => i[2] === d.group).map((i) => i[0])
      const hit = d.facts.flatMap((f, i) => (kinds.includes(f[2]) ? [i] : []))
      n.step(`${big(d.group)} things, by city`, `First the small table: ${kinds.length} items are of the kind ${d.group}. Then only the facts that carry their codes.`, show([F(hit), items(kinds), stores()]), { result: `${hit.length} of ${d.facts.length} facts` })
      const by = new Map<string, number>()
      for (const i of hit) { const city = d.stores.find((s) => s[0] === d.facts[i][1])![1]; by.set(city, (by.get(city) ?? 0) + d.facts[i][3]) }
      n.step('Add them up', 'Each fact finds its city through the store, and the amounts are added for each city. One join for each dimension that is asked for, and never more.', show([F(hit), stores(), { id: 'out', name: 'result', cols: ['city', 'sum'], rows: [...by].map(([c, v]) => ({ id: c, cells: [c, v] as Value[], tone: 'now' as const })) }]), { result: [...by].map(([c, v]) => `${c} ${v}`).join(', ') })
      return n.done()
    },
  }),
  /** The five moves on a cube. dims: rows, columns, slabs; `up` maps the values of the rows to coarser ones. */
  olap: view<{ dims: [Dim, Dim, Dim]; facts: Fact[]; coarse: Dim; up: Record<string, string>; slice: string; dice: { rows: string[]; cols: string[]; slabs: string[] }; op?: Op; fixed?: boolean }>({
    problems: (d) => (d.dims[0].values.every((v) => d.coarse.values.includes(d.up[v])) ? [] : ['`up` needs a coarser value for every row']),
    controls: (d) => (d.fixed ? [] : [{ kind: 'choice', key: 'op', label: 'Move', options: [['up', 'roll up'], ['down', 'drill down'], ['slice', 'slice'], ['dice', 'dice'], ['pivot', 'pivot']], value: d.op ?? 'up' }]),
    make: (d, input) => {
      const op = (input.op ?? d.op ?? 'up') as Op
      const n = db('A cube of sales')
      const [R, C, S] = d.dims
      const total = d.facts.reduce((a, f) => a + f[1], 0)
      const folded: Fact[] = d.facts.map(([k, v]) => [[d.up[k[0]], k[1], k[2]], v])
      const coarse: Dim[] = [d.coarse, C, S]
      const size = (r: Dim, c: Dim, s: Dim) => r.values.length * c.values.length * s.values.length
      const full = cubeOf(d.facts, d.dims, [0, 1, 2])
      const small = cubeOf(folded, coarse, [0, 1, 2])
      const first = d.coarse.values[0]
      const kids = R.values.filter((v) => d.up[v] === first)
      const all = sums(d.facts, [0, 1, 2])
      const parts = kids.map((k) => all.get(`${k}|${C.values[0]}|${S.values[0]}`) ?? 0)
      if (op === 'down') {
        n.step(`By ${d.coarse.name}`, `${size(d.coarse, C, S)} numbers. Something looks odd in ${first}, and we want to see it from nearer.`, [small], { result: `${size(d.coarse, C, S)} numbers` })
        n.step(`Drill down to ${R.name}`, `${first} opens into ${kids.join(' and ')}. ${say(parts.reduce((a, b) => a + b, 0))} is ${parts.map(say).join(' + ')}. This needs the finer numbers: they cannot be worked out from the sums.`, [cubeOf(d.facts, d.dims, [0, 1, 2], {}, { tone: (r, c, s) => kids.includes(r) && c === C.values[0] && s === S.values[0] })], { result: `${size(R, C, S)} numbers` })
        return n.done()
      }
      n.step('Three questions at once', `${big(R.name)} down, ${C.name} across, and one layer for each ${S.name}. Every cell is a sum of sales, ${say(total)} in all.`, [full], { result: `${size(R, C, S)} numbers` })
      if (op === 'up') {
        n.step(`Which rows belong together?`, `${kids.join(' and ')} lie in ${first}. Their cells ${parts.map(say).join(' and ')} will become one.`, [cubeOf(d.facts, d.dims, [0, 1, 2], {}, { tone: (r, c, s) => kids.includes(r) && c === C.values[0] && s === S.values[0] })])
        n.step(`Roll up to ${d.coarse.name}`, `${parts.map(say).join(' + ')} = ${say(parts.reduce((a, b) => a + b, 0))}. Fewer and larger numbers, and the total is still ${say(total)}.`, [cubeOf(folded, coarse, [0, 1, 2], {}, { tone: (r, c, s) => r === first && c === C.values[0] && s === S.values[0] })], { result: `${size(d.coarse, C, S)} numbers` })
      } else if (op === 'slice') {
        n.step(`Fix the ${S.name}`, `Only ${d.slice} is wanted. One dimension has one value now, so it is no longer a question.`, [cubeOf(d.facts, d.dims, [0, 1, 2], {}, { out: d.slice })])
        n.step('A flat table is left', `Two dimensions, ${R.values.length} · ${C.values.length} numbers. The finest level is still there: nothing was added up.`, [cubeOf(d.facts, d.dims, [0, 1, 2], { slabs: [d.slice] }, { out: d.slice })], { result: `${R.values.length * C.values.length} numbers, 2 dimensions` })
      } else if (op === 'dice') {
        const k = d.dice
        n.step('Mark a block', `${big(R.name)}: ${k.rows.join(', ')}. ${big(C.name)}: ${k.cols.join(', ')}. ${big(S.name)}: ${k.slabs.join(', ')}.`, [cubeOf(d.facts, d.dims, [0, 1, 2], {}, { tone: (r, c, s) => k.rows.includes(r) && k.cols.includes(c) && k.slabs.includes(s) })])
        n.step('Cut it out', `A smaller cube with all three dimensions: ${k.rows.length} · ${k.cols.length} · ${k.slabs.length}.`, [cubeOf(d.facts, d.dims, [0, 1, 2], { rows: k.rows, cols: k.cols, slabs: k.slabs })], { result: `${k.rows.length * k.cols.length * k.slabs.length} numbers, 3 dimensions` })
      } else n.step('Turn it', `Now ${S.name} stands down and ${R.name} makes the layers. The numbers are the same ${size(R, C, S)}. Only the reader sees them from another side.`, [cubeOf(d.facts, d.dims, [2, 1, 0])], { result: 'the same numbers' })
      return n.done()
    },
  }),
  /** All groupings of some columns, and the ones that GROUP BY, ROLLUP and CUBE take. */
  groupings: view<{ dims: { name: string; values: number }[]; op?: 'plain' | 'rollup' | 'cube'; fixed?: boolean }>({
    problems: (d) => (d.dims.length === 3 ? [] : ['three columns']),
    controls: (d) => (d.fixed ? [] : [{ kind: 'choice', key: 'op', label: 'Grouping', options: [['plain', 'GROUP BY'], ['rollup', 'ROLLUP'], ['cube', 'CUBE']], value: d.op ?? 'rollup' }]),
    make: (d, input) => {
      const op = input.op ?? d.op ?? 'rollup'
      const [a, b, c] = d.dims.map((x) => x.name)
      const n = db('Groupings of three columns')
      const sets: number[][] = [[0, 1, 2], [0, 1], [0, 2], [1, 2], [0], [1], [2], []]
      const id = (s: number[]) => (s.length ? s.map((i) => d.dims[i].name).join(', ') : 'all')
      const rows = (s: number[]) => s.reduce((x, i) => x * d.dims[i].values, 1)
      const short = (s: number[]) => (s.length ? s.map((i) => d.dims[i].name[0].toUpperCase()).join(' ') : 'all')
      const at: [number, number][] = [[1, 0], [0, 1], [1, 1], [2, 1], [0, 2], [1, 2], [2, 2], [1, 3]]
      const take = op === 'plain' ? [0] : op === 'rollup' ? [0, 1, 4, 7] : sets.map((_, i) => i)
      const edges = sets.flatMap((s) => sets.filter((t) => t.length === s.length - 1 && t.every((x) => s.includes(x))).map((t) => ({ a: id(s), b: id(t) })))
      const show = (k: number): AnyPanel[] => {
        const on = take.slice(0, k)
        const g: GraphPanel = { id: 'g', kind: 'graph', nodes: sets.map((s, i) => ({ id: id(s), name: short(s), at: at[i], tone: i === on.at(-1) ? 'now' : on.includes(i) ? 'done' : undefined })), edges }
        return [g, { id: 't', kind: 'table', beside: true, cols: ['Grouped by', 'Rows'], rows: on.map((i) => ({ id: `s${i}`, cells: [id(sets[i]), say(rows(sets[i]))], tone: i === on.at(-1) ? 'now' : undefined })) }]
      }
      const total = (k: number) => take.slice(0, k).reduce((x, i) => x + rows(sets[i]), 0)
      n.step('Eight ways to group', `${d.dims.map((x) => `${x.name[0].toUpperCase()} is ${x.name}`).join(', ')}. Each column is used or not: 2 · 2 · 2. A line leads to a grouping with one column less, which can be added up from the one above it.`, show(0), { result: '8 groupings' })
      if (op === 'plain') n.step('GROUP BY takes one', `Every combination of ${a}, ${b} and ${c} is one row, if all of them occur.`, show(1), { result: `${say(total(1))} rows` })
      else if (op === 'rollup') {
        n.step('The finest level', `It starts like GROUP BY ${a}, ${b}, ${c}.`, show(1), { result: `${say(total(1))} rows` })
        n.step(`Without ${c}`, 'The last column is dropped: subtotals.', show(2), { result: `${say(total(2))} rows` })
        n.step(`Without ${b}`, `Always from the right, so ${b} never stands alone. The order in which the columns are written matters.`, show(3), { result: `${say(total(3))} rows` })
        n.step('And one line for everything', 'The grand total. n columns give n + 1 groupings.', show(4), { result: `${say(total(4))} rows` })
      } else {
        n.step('Pairs too', 'CUBE takes every grouping, in any order.', show(4), { result: `${say(total(4))} rows` })
        n.step('All eight', `Together ${d.dims.map((x) => `(${x.values} + 1)`).join(' · ')} = ${say(cubeRows(d.dims.map((x) => x.values)))}: each column has one more value, “all”.`, show(8), { result: `${say(total(8))} rows` })
      }
      return n.done()
    },
  }),
}
