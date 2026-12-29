/* The cost lab of chapter 11: one query, and every choice that the optimiser has. The reader makes the choices and gets the bill. */
import { view, type Goal, type Input, type Views } from '../../compiler/view.ts'
import { db, type AnyPanel, type PlanNode } from '../picture.ts'
import { bill, type Bill, type Choice, type Size } from '../rules/cost.ts'

const say = (x: number) => Math.round(x).toLocaleString('en-US')
interface Named extends Size { name: string }
interface Lab {
  /** The table with the condition, and the one that refers to it. */
  r: Named
  s: Named
  on: string
  column: string
  value: string
  /** Blocks for one dive into each table. */
  probe: { r: number; s: number }
  values: number
  m: number
}

const choice = (d: Lab, i: Input): Choice => ({ values: Number(i.values ?? d.values), push: i.push === 'below', outer: i.outer === 'r' ? 'r' : 's', way: i.way === 'index' ? 'index' : 'loop', m: Number(i.m ?? d.m) })
const of = (d: Lab, c: Choice): Bill => bill(d.r, d.s, d.probe, c)
const all = (c: Choice): Choice[] => [true, false].flatMap((push) => (['r', 's'] as const).flatMap((outer) => (['loop', 'index'] as const).map((way) => ({ ...c, push, outer, way }))))
const same = (a: Choice, b: Choice) => a.push === b.push && a.outer === b.outer && a.way === b.way

export const labViews: Views = {
  lab: view<Lab>({
    controls: (d) => [
      { kind: 'choice', key: 'push', label: 'The condition stands', options: [['above', 'σ above ⋈'], ['below', 'σ below ⋈']] },
      { kind: 'choice', key: 'outer', label: 'Outer table', options: [['s', `${d.s.name} outside`], ['r', `${d.r.name} outside`]] },
      { kind: 'choice', key: 'way', label: 'For the inner table', options: [['loop', 'read the inner one'], ['index', 'dive into its index']] },
      { kind: 'number', key: 'm', label: 'Frames', min: 3, max: 102, value: d.m },
      { kind: 'number', key: 'values', label: `Values of ${d.column}`, min: 1, max: 200, value: d.values },
    ],
    goals: (d): Goal[] => [
      { ask: 'Leave the condition above the join, and read fewer than 5,000 blocks.', why: 'Many blocks of the smaller table wait in memory, so the other one runs past only a few times. No rewriting was needed for this.', solution: { push: 'above', outer: 'r', way: 'loop', m: '22' }, met: (i) => { const c = choice(d, i); return !c.push && of(d, c).total < 5000 } },
      { ask: 'Read at most 600 blocks: both tables only once.', why: 'The condition works first, and all rows that are left fit into memory at once.', solution: { push: 'below', outer: 'r', way: 'loop', m: '22' }, met: (i) => of(d, choice(d, i)).total <= d.r.b + d.s.b },
      { ask: 'Find numbers for which the index reads less than any loop.', why: 'Very few rows are left after the condition. A few dives are then cheaper than reading a whole table.', solution: { push: 'below', outer: 'r', way: 'index', m: '22', values: '100' }, met: (i) => { const c = choice(d, i); return c.way === 'index' && all(c).filter((o) => o.way === 'loop').every((o) => of(d, o).total > of(d, c).total) } },
    ],
    make: (d, input) => {
      const c = choice(d, input)
      const b = of(d, c)
      const [out, inn] = c.outer === 'r' ? [d.r, d.s] : [d.s, d.r]
      const n = db(`${d.r.name} ⋈ ${d.s.name} for ${d.column} = ${d.value}`)
      const filter: PlanNode = { id: 'f', label: `σ ${d.column} = ${d.value}`, children: [c.push ? d.r.name : 'j'], note: `${say(c.push ? b.kept.n : Math.ceil(d.s.n / c.values))} rows` }
      const plan = (now: string[]): AnyPanel => {
        const [left, right] = [out, inn].map((t) => (t === d.r && c.push ? 'f' : t.name))
        const nodes: PlanNode[] = [
          { id: 'j', label: `⋈ ${d.on}`, children: [left, right], note: `${say(b.joined)} rows`, flow: b.joined > 5000 ? 4 : b.joined > 500 ? 3 : 2 },
          { id: d.r.name, label: d.r.name, note: `${say(d.r.n)} rows`, flow: 3 }, { id: d.s.name, label: d.s.name, note: `${say(d.s.n)} rows`, flow: 4 },
          { ...filter, flow: 2 },
        ]
        return { id: 'plan', kind: 'plan', root: c.push ? 'j' : 'f', nodes: nodes.map((x) => ({ ...x, tone: now.includes(x.id) ? 'now' : undefined })) }
      }
      const formula = (tex: string): AnyPanel => ({ id: 'sum', kind: 'formula', beside: true, lines: [{ id: 's', tex }] })
      n.step('Your plan', c.push ? `The condition stands on ${d.r.name}, where its column is. ${say(b.kept.n)} rows go on, and they fit into ${say(b.kept.b)} ${b.kept.b === 1 ? 'block' : 'blocks'} of memory.` : `The join makes all ${say(b.joined)} rows. Only then the condition looks at them.`, [plan(['f'])], { result: `the join makes ${say(b.joined)} rows` })
      n.step(`${out.name} once`, `It stands outside, so each of its blocks is read one time.${c.push && c.outer === 'r' ? ' The rows that do not pass are dropped at once.' : ''}`, [plan([out.name]), formula(String.raw`\now{${b.first}}`)], { result: `${say(b.first)} blocks` })
      const probe = c.outer === 'r' ? d.probe.s : d.probe.r
      const dives = c.outer === 'r' ? b.kept.n : d.s.n
      const wait = c.outer === 'r' ? b.kept.b : d.s.b
      const loads = Math.ceil(wait / (c.m - 2))
      n.step(c.way === 'index' ? `${say(dives)} dives into ${inn.name}` : `${inn.name} runs past ${loads === 1 ? 'once' : `${say(loads)} times`}`,
        c.way === 'index' ? `One dive for each row that is left: down the index and to its rows, ${probe} blocks.` : `${c.m - 2} ${c.m === 3 ? 'frame holds' : 'frames hold'} blocks of ${out.name}, and ${say(wait)} ${wait === 1 ? 'block waits' : 'blocks wait'}. ${inn.name} is read from the start for each load.${c.push && c.outer === 's' ? ` The condition on ${d.r.name} saves no reading here.` : ''}`,
        [plan([inn.name]), formula(String.raw`${b.first} + \now{${c.way === 'index' ? `${dives} \\cdot ${probe}` : `${loads} \\cdot ${inn.b}`}} = ${b.total}`)], { result: `${say(b.total)} blocks` })
      const list = all(c).map((o) => ({ o, t: of(d, o).total })).toSorted((x, y) => x.t - y.t)
      const mine = list.findIndex((x) => same(x.o, c))
      const shown = list.filter((_x, i) => i < 4 || i === mine)
      const least = list[0].t
      n.step(b.total === least ? 'Nothing is cheaper' : 'What the others cost', b.total === least ? 'With these numbers, no other choice reads fewer blocks. Change the frames or the condition, and look again.' : `The cheapest plan reads ${say(least)} blocks, yours ${say(b.total)}. An optimiser does exactly this: it works out the bill of each plan and runs only one.`,
        [plan([]), { id: 't', kind: 'table', beside: true, cols: ['σ', 'Outer', 'Inner', 'Blocks'], rows: shown.map((x) => ({ id: `${x.o.push}${x.o.outer}${x.o.way}`, cells: [x.o.push ? 'below' : 'above', x.o.outer === 'r' ? d.r.name : d.s.name, x.o.way === 'index' ? 'index' : 'all of it', say(x.t)], tone: same(x.o, c) ? 'now' : undefined })) }], { result: `yours: ${say(b.total)} blocks` })
      return n.done()
    },
  }),
}
