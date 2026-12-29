/* One process that the reader leads from state to state. A tap on a state it cannot go to is refused, with the reason. */
import type { Control, Input } from '../../compiler/view.ts'
import { system, type GraphPanel, type Job, type NetLesson, type PlacesPanel } from '../picture.ts'
import { FIVE, move, moves, never, SEVEN, type St } from '../rules/states.ts'

export interface Told { /** The states that are visited first, from new on. */ five: St[]; seven: St[] }
const MOST = 24
const AT: Record<St, [number, number]> = { new: [0, 0], ready: [1, 0], running: [2, 0], ended: [3, 0], waiting: [2, 1], 'ready suspend': [1, 2], 'waiting suspend': [2, 2] }

export const controls = (d: Told): Control[] => [
  { kind: 'choice', key: 'model', label: 'Memory', options: [['five', 'room for all'], ['seven', 'memory is short']] },
  { kind: 'tap', key: 'go', label: 'Where P goes next', options: ['', `five:${d.five.map((s) => SEVEN.indexOf(s)).join('')}`], value: '' },
]

export function tell(d: Told, input: Input): NetLesson {
  const seven = input.model === 'seven'
  const all = seven ? SEVEN : FIVE
  const [model, way = ''] = input.go.split(':')
  const mine = model === input.model && /^\d*$/.test(way) ? way : null
  const path = mine === null ? (seven ? d.seven : d.five) : [...mine].map((c) => SEVEN[Number(c)]).filter((s) => all.includes(s))
  const s = system('The states of a process')
  let at: St = 'new'
  let queue: string[] = []
  let cpu = 'Q'
  let n = 0
  const show = (k: number, from?: St, to?: St, wrong = false): [GraphPanel, PlacesPanel] => {
    const card = (id: string, where: string, slot: number, sub?: string): Job => ({ id, name: id, at: where, slot, sub, tone: id === 'P' ? (wrong ? 'bad' : 'now') : undefined })
    const place = { new: 'new', waiting: 'io', ended: 'done', 'ready suspend': 'disk', 'waiting suspend': 'disk' } as Partial<Record<St, string>>
    const set = path.slice(0, k).map((x) => SEVEN.indexOf(x)).join('')
    return [
      {
        id: 'map', kind: 'graph', title: 'Tap the state P should go to',
        nodes: all.map((x) => ({ id: x, name: x, short: { 'ready suspend': 'r. susp', 'waiting suspend': 'w. susp' }[x as string], at: AT[x], tone: x === at ? ('now' as const) : wrong && x === to ? ('bad' as const) : undefined, tap: x !== at && k < MOST ? { label: `P goes to ${x}`, set: { key: 'go', value: `${input.model}:${set}${SEVEN.indexOf(x)}` } } : undefined })),
        edges: moves(seven).map(([a, b, name]) => {
          const on = !wrong && a === from && b === to
          return { id: `${a}>${b}`, a, b, label: name, tone: on ? ('now' as const) : a === at ? undefined : ('done' as const), mark: on ? ('now' as const) : undefined }
        }),
      },
      {
        id: 'os', kind: 'places',
        places: [
          { id: 'new', name: 'Being made', slots: 1 }, { id: 'ready', name: 'Ready queue', slots: 2 }, { id: 'cpu', name: 'Processor', slots: 1, look: 'cpu' }, { id: 'done', name: 'Ended', slots: 1, look: 'pile' },
          { id: 'io', name: 'Waiting for the disk', slots: 1 }, ...(seven ? [{ id: 'disk', name: 'Swapped out', slots: 1 }] : []),
        ],
        wide: [['new', 'ready', 'cpu', 'done'], [...(seven ? ['disk'] : []), 'io']],
        narrow: [['new', 'ready'], ['cpu', 'done'], ['io'], ...(seven ? [['disk']] : [])],
        jobs: [
          ...queue.map((x, i) => card(x, 'ready', i)),
          ...(cpu ? [card(cpu, 'cpu', 0)] : []),
          ...(place[at] ? [card('P', place[at]!, 0)] : []),
        ],
      },
    ]
  }
  s.step('P is being made, and Q is running', `${seven ? 'Seven' : 'Five'} states, and ${moves(seven).length} arrows between them. The bright arrows are those P can take now.`, show(0))
  path.slice(0, MOST).forEach((to, i) => {
    const from = at
    const m = move(from, to, seven)
    const last = i === path.length - 1
    if (!m) {
      s.step(`From ${from} to ${to}: there is no such arrow`, never(from, to), show(i + 1, from, to, true))
      return
    }
    n++
    // Where P was, and what that means for Q.
    queue = queue.filter((x) => x !== 'P')
    if (cpu === 'P') cpu = ''
    let more = ''
    if (to === 'running') { if (cpu) { queue.push(cpu); more = ' Q has to leave the processor for it.' } cpu = 'P' }
    if (to === 'ready') queue.push('P')
    if (!cpu && queue.length) { cpu = queue.shift()!; if (cpu === 'Q') more = ' Q gets the processor.' }
    at = to
    s.step(`P goes from ${from} to ${to}`, m[3] + more, show(i + 1, from, to), { result: last && at === 'ended' ? `${n} changes of state, from new to ended` : undefined })
  })
  const out = s.done()
  if (mine) out.at = out.frames.length - 1
  return out
}
