/* External merge sort of chapter 11: a file that is larger than memory is sorted in runs. */
import { view, type Views } from '../../compiler/view.ts'
import { db, type AnyPanel, type Page } from '../picture.ts'
import { runs, sortCost, sortPasses, sortRuns } from '../rules/cost.ts'

const say = (x: number) => x.toLocaleString('en-IN')
const plural = (n: number, w: string) => `${say(n)} ${w}${n === 1 ? '' : 's'}`
const cutUp = <T>(xs: T[], n: number) => Array.from({ length: Math.ceil(xs.length / n) }, (_, i) => xs.slice(i * n, (i + 1) * n))

export const views: Views = {
  /** The records themselves, pass after pass. */
  sort: view<{ blocks: number[][]; m: number | number[] }>({
    controls: (d) => (Array.isArray(d.m) ? [{ kind: 'choice', key: 'm', label: 'Frames', options: d.m.map((x): [string, string] => [String(x), String(x)]) }] : []),
    problems: (d) => (new Set(d.blocks.flat()).size === d.blocks.flat().length ? [] : ['every record needs its own number, so that it can be followed']),
    make: (d, input) => {
      const m = Number(input.m ?? d.m)
      const per = d.blocks[0].length
      const b = d.blocks.length
      const n = db(`Sorting ${b} blocks with ${m} frames`)
      let where = new Map<number, string>()
      const draw = (groups: number[][][], names: (i: number) => string, tone?: 'done'): AnyPanel[] => {
        const now = new Map<number, string>()
        const pages: Page[] = []
        groups.forEach((g, i) => g.forEach((cells, k) => {
          const id = `b${pages.length}`
          pages.push({ id, name: k ? undefined : names(i), tone: tone ?? (i % 2 ? undefined : 'seen'), cells: cells.map((v) => { now.set(v, `disk.${id}.c${v}`); return { id: `c${v}`, v, from: where.get(v) === `disk.${id}.c${v}` ? undefined : where.get(v) } }) })
        }))
        where = now
        return [{ id: 'p', kind: 'pages', size: per, places: [{ id: 'disk', name: 'The file on the disk', pages }] }]
      }
      n.step('Too large for memory', `The file has ${b} blocks, and memory holds ${m}. ${b > 2 * m ? 'Not even half of the file is there at once' : 'The whole file is never there at once'}, so nobody can sort it in one go.`, draw(d.blocks.map((x) => [x]), () => ''))
      const passes = sortRuns(d.blocks, m)
      let moved = 0
      passes.forEach((rs, i) => {
        moved += 2 * b
        const last = rs.length === 1
        n.step(i ? `Pass ${i}: merge ${Math.min(m - 1, passes[i - 1].length)} at a time` : `Pass 0: sort what fits`, i ? `One frame collects the output, so ${m - 1} runs can be merged at once. ${last ? 'One run is left: the file is sorted.' : `${plural(rs.length, 'run')} are left.`}` : `Read ${m} blocks, sort them in memory, write them back. Each such piece is a run: sorted in itself.`, draw(rs.map((r) => cutUp(r, per)), (k) => `Run ${k + 1}`, last ? 'done' : undefined), { result: `${plural(rs.length, 'run')}, ${moved} blocks moved` })
      })
      return n.done()
    },
  }),
  /** Inside one merge: the smallest head goes out. */
  merge: view<{ runs: number[][]; per: number }>({
    problems: (d) => (d.runs.flat().length <= 12 ? [] : ['at most 12 records, one step for each']),
    make: (d) => {
      const n = db('One merge, record by record')
      const left = d.runs.map((r) => [...r])
      const out: number[] = []
      let reads = left.length
      const at = (now?: number, from?: number): AnyPanel[] => [{
        id: 'b', kind: 'bits', group: d.per, rows: [
          ...d.runs.map((r, i) => ({ id: `r${i}`, name: `Run ${i + 1}`, cells: r.map((v, k) => ({ v: String(v), tone: v === now && i === from ? 'now' as const : k < r.length - left[i].length ? 'gone' as const : Math.floor(k / d.per) === Math.floor((r.length - left[i].length) / d.per) ? 'seen' as const : undefined })) })),
          { id: 'out', name: 'Output', rule: out.length > 0, cells: out.map((v) => ({ v: String(v), tone: v === now ? 'now' as const : 'done' as const })) },
        ],
      }]
      n.step('One block of each run', `Only the grey blocks are in memory: one frame for each run, and one for the output. The rest waits on the disk.`, at(), { result: `${reads} blocks read` })
      while (left.some((r) => r.length)) {
        const heads = left.flatMap((r, i) => (r.length ? [{ v: r[0], i }] : []))
        const { v, i } = heads.reduce((a, b) => (b.v < a.v ? b : a))
        left[i].shift()
        out.push(v)
        const used = d.runs[i].length - left[i].length
        const next = used % d.per === 0 && left[i].length > 0
        if (next) reads++
        n.step(`${v} is the smallest head`, `${heads.length > 1 ? `The heads are ${heads.map((h) => h.v).join(', ')}. Nothing smaller can come later, because every run is sorted.` : 'Only one run is left, so its records follow one after another.'}${next ? ` The frame of run ${i + 1} is empty now: its next block is read.` : ''}`, at(v, i), { result: `${reads} blocks read, ${Math.ceil(out.length / d.per)} written` })
      }
      return n.done()
    },
  }),
  /** Only the numbers: runs after each pass, and the formula made of them. */
  passes: view<{ b: number; m: number; maxB: number; maxM: number }>({
    controls: (d) => [
      { kind: 'number', key: 'b', label: 'Blocks', min: 10, max: d.maxB, step: 10, value: d.b },
      { kind: 'number', key: 'm', label: 'Frames', min: 3, max: d.maxM, value: d.m },
    ],
    make: (d, input) => {
      const [b, m] = [Number(input.b ?? d.b), Number(input.m ?? d.m)]
      const rs = runs(b, m)
      const n = db(`${b} blocks, ${m} frames`)
      const at = (k: number, lines: { id: string; tex: string }[]): AnyPanel[] => [
        { id: 't', kind: 'table', cols: ['Pass', 'Runs after it', 'Blocks in a run'], rows: rs.slice(0, k).map((x, i) => ({ id: `p${i}`, cells: [String(i), say(x), x === 1 ? say(b) : `up to ${say(Math.min(b, m * (m - 1) ** i))}`], tone: i === k - 1 ? 'now' : undefined })) },
        { id: 'f', kind: 'formula', beside: true, lines },
      ]
      const zero = { id: 'z', tex: String.raw`\left\lceil \frac{${b}}{${m}} \right\rceil = ${rs[0]}` }
      n.step('Pass 0 makes runs', `Each run is as long as memory: ${m} blocks.${b % m ? ' The last one is shorter.' : ''}`, at(1, [zero]), { result: plural(rs[0], 'run') })
      rs.slice(1).forEach((x, i) => n.step(`Pass ${i + 1} divides by ${m - 1}`, `One frame is for the output, so ${m - 1} runs become one. ${x === 1 ? 'One run is left, and that is the sorted file.' : 'What does not fill a whole group still makes a run, so round up.'}`, at(i + 2, [zero, { id: 'd', tex: String.raw`\left\lceil \frac{${rs[i]}}{\now{${m - 1}}} \right\rceil = ${x}` }]), { result: plural(x, 'run') }))
      n.step('Count the passes', `How often can ${rs[0]} be divided by ${m - 1} until 1 is left? That is a logarithm, rounded up. Pass 0 comes on top.`, at(rs.length, [zero, { id: 'd', tex: String.raw`1 + \left\lceil \log_{${m - 1}} ${rs[0]} \right\rceil = \now{${sortPasses(b, m)}}` }]), { result: `${sortPasses(b, m)} ${sortPasses(b, m) === 1 ? 'pass' : 'passes'}` })
      n.step('Count the blocks', 'Every pass reads each block once and writes it once.', at(rs.length, [{ id: 'z', tex: String.raw`2 \cdot ${b} \cdot ${sortPasses(b, m)} = \now{${sortCost(b, m)}}` }]), { result: `${say(sortCost(b, m))} block transfers` })
      return n.done()
    },
  }),
}
