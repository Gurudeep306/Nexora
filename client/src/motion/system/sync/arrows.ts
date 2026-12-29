/* A precedence graph with a semaphore on every arrow that is needed; the reader starts the statements. */
import type { Control, Input } from '../../compiler/view.ts'
import type { TablePanel } from '../../network/picture.ts'
import { system, type GraphPanel, type NetLesson, type PicksPanel } from '../picture.ts'
import { orders, readArrows, ready } from '../rules/arrows.ts'

export interface Drawn { programs: { name: string; lines: string[] }[] }
export const arrowControls = (d: Drawn): Control[] => [
  { kind: 'lines', key: 'arrows', label: 'One arrow on each line, like S1 -> S2', max: 200, tries: d.programs },
  { kind: 'tap', key: 'order', label: 'What runs next', options: [''], value: '' },
]
const letter = (i: number) => 'abcdefghijklmnop'[i]
const fact = (n: number): number => (n < 2 ? 1 : n * fact(n - 1))
const nice = (n: number) => n.toLocaleString('en-IN')
const and = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)

export function enforce(_: Drawn, input: Input): NetLesson {
  const g = readArrows(input.arrows)
  const n = g.names.length
  const id = [...input.arrows].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7).toString(36)
  const m = input.order.match(/^tap:(\w+):(\d*)$/)
  const mine = m && m[1] === id ? [...m[2]].map(Number) : null
  // A semaphore for each arrow that is needed, named in the order of the lines.
  const sem = new Map<number, string>()
  g.arrows.forEach((_a, i) => !g.spare[i] && sem.set(i, letter(sem.size)))
  const order: number[] = []
  for (const x of mine ?? g.names.map((_n, i) => i).sort((a, b) => g.layer[a] - g.layer[b] || a - b)) if (ready(g, order).includes(x)) order.push(x)
  // Rows of a layer in the order of those they hang on.
  const row = new Map<number, number>()
  const layers = Math.max(...g.layer) + 1
  const tall = Math.max(...Array.from({ length: layers }, (_x, l) => g.layer.filter((y) => y === l).length))
  for (let l = 0; l < layers; l++) {
    const mean = (i: number) => { const from = g.arrows.filter(([, b]) => b === i).map(([a]) => row.get(a)!); return from.length ? from.reduce((a, b) => a + b, 0) / from.length : i }
    const here = g.names.flatMap((_x, i) => (g.layer[i] === l ? [i] : [])).sort((a, b) => mean(a) - mean(b) || a - b)
    here.forEach((i, k) => row.set(i, k + (tall - here.length) / 2))
  }
  const count = orders(g)
  const spare = g.arrows.flatMap(([a, b], i) => (g.spare[i] ? [`${g.names[a]} → ${g.names[b]}`] : []))
  const show = (k: number, now?: number): [GraphPanel, TablePanel, PicksPanel] => {
    const done = order.slice(0, k)
    const next = ready(g, done)
    return [
      {
        id: 'graph', kind: 'graph',
        nodes: g.names.map((name, i) => ({ id: name, name, at: [g.layer[i], row.get(i)!], tone: i === now ? 'now' : done.includes(i) ? 'done' : next.includes(i) ? 'seen' : undefined, tap: next.includes(i) ? { label: `Run ${name}`, set: { key: 'order', value: `tap:${id}:${done.join('')}${i}` } } : undefined })),
        edges: g.arrows.map(([a, b], i) => {
          const s = sem.get(i)
          const up = done.includes(a)
          const used = done.includes(b)
          return { id: `${a}.${b}`, a: g.names[a], b: g.names[b], label: s && `${s} = ${up && !used ? 1 : 0}`, tone: !s ? 'gone' : used ? 'done' : up && a === now ? 'now' : undefined, mark: used ? 'done' : up ? 'now' : undefined }
        }),
      },
      {
        id: 'code', kind: 'table', beside: true, title: 'All start at once; the semaphores make the order', cols: ['Waits', 'Runs', 'Tells the next'],
        rows: g.names.map((name, i) => ({
          id: name, tone: i === now ? 'now' : done.includes(i) ? 'done' : undefined,
          cells: [g.arrows.flatMap(([, b], j) => (b === i && sem.has(j) ? [`P(${sem.get(j)})`] : [])).join(' ') || '–', name, g.arrows.flatMap(([a], j) => (a === i && sem.has(j) ? [`V(${sem.get(j)})`] : [])).join(' ') || '–'],
        })),
      },
      {
        id: 'sum', kind: 'picks', rows: [
          { id: 'orders', name: 'Orders still possible', say: `Without arrows it would be ${nice(fact(n))}`, v: nice(count), share: count / fact(n) },
          { id: 'sems', name: 'Semaphores needed', say: spare.length ? `${and(spare)} ${spare.length > 1 ? 'say' : 'says'} nothing new` : 'One for each arrow, each starts at 0', v: String(sem.size) },
        ],
      },
    ]
  }
  const c = system('Arrows made of semaphores')
  c.step('Every arrow gets a semaphore', `The one at the tail does V when it is done, the one at the head does P before it starts. All begin at 0, so whoever has an arrow coming in must wait. ${spare.length ? 'Dashed arrows follow from the others and need none.' : 'Tap a green statement to run it.'}`, show(0))
  order.forEach((x, k) => {
    const done = order.slice(0, k + 1)
    const outs = g.arrows.flatMap(([a], j) => (a === x && sem.has(j) ? [sem.get(j)!] : []))
    const ins = g.arrows.flatMap(([, b], j) => (b === x && sem.has(j) ? [sem.get(j)!] : []))
    const fresh = ready(g, done).filter((i) => !ready(g, order.slice(0, k)).includes(i)).map((i) => g.names[i])
    const parts = [ins.length ? `${and(ins)} ${ins.length > 1 ? 'were all 1, so every P' : 'was 1, so the P'} let it pass.` : 'No arrow comes in, so it never had to wait.']
    if (outs.length) parts.push(`It raises ${and(outs)} to 1.`)
    if (k === n - 1) parts.push(`All ${n} have run, and no arrow was broken.`)
    else if (fresh.length) parts.push(`Now ${and(fresh)} may start.`)
    else if (outs.length) parts.push('Nobody new may start yet: each still waits for somebody else.')
    c.step(`${g.names[x]} runs`, parts.join(' '), show(k + 1, x))
  })
  const out = c.done()
  if (mine) out.at = order.length
  return out
}
