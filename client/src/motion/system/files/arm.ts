/* The arm of the drive, going from request to request under six rules; the reader's own requests. */
import type { Control, Input } from '../../compiler/view.ts'
import type { PlotPanel } from '../../network/picture.ts'
import { drive, radius, track } from '../../computer/disk/drive.ts'
import { system, type NetLesson, type PicksPanel } from '../picture.ts'
import { path, RULES, total, type Rule } from '../rules/arm.ts'

export interface Told { tries: string[]; rule: Rule }
export const controls = (d: Told): Control[] => [
  { kind: 'text', key: 'ask', label: 'Head: requests', tries: d.tries, max: 70 },
  { kind: 'choice', key: 'up', label: 'The arm was moving', options: [['up', 'to higher numbers'], ['down', 'to lower ones']] },
  { kind: 'tap', key: 'rule', label: 'The rule', options: [d.rule, ...RULES.map((r) => r.id).filter((r) => r !== d.rule)], value: d.rule },
]

/** The disk is as large as the question needs: tracks 0 to 99, or 0 to 199. */
export function readAsk(text: string): { head: number; queue: number[]; last: number } {
  const m = /^\s*(\d+)\s*:\s*(\d+(?:[\s,]+\d+)*)[\s,]*$/.exec(text)
  if (!m) throw new Error('Write the track of the head, a colon, and the requests, like 53: 98, 183, 37.')
  const queue = m[2].split(/[\s,]+/).map(Number)
  const head = Number(m[1])
  const last = Math.max(head, ...queue) > 99 ? 199 : 99
  const far = [head, ...queue].find((x) => x > last)
  if (far !== undefined) throw new Error(`There is no track ${far}; this disk ends at 199.`)
  if (queue.length > 12) throw new Error('This picture has room for 12 requests.')
  if (new Set(queue).size < queue.length) throw new Error('Two requests for the same track are served together, so write it once.')
  return { head, queue, last }
}

export function tell(d: Told, input: Input): NetLesson {
  void d
  const up = input.up === 'up'
  const { head, queue, last } = readAsk(input.ask)
  const all = RULES.map((r) => { const stops = path(r.id, head, queue, last, up); return { ...r, stops, total: total(head, stops) } })
  const me = all.find((r) => r.id === input.rule)!
  const least = Math.min(...all.map((r) => r.total))
  const longest = Math.max(...all.map((r) => r.total))
  const rows = Math.max(...all.map((r) => r.stops.length))
  const c = system('The way of the arm')
  const r = (t: number) => radius(t / last)
  const show = (n: number) => {
    const at = n ? me.stops[n - 1].at : head
    const served = me.stops.slice(0, n).filter((x) => x.why === 'serve').map((x) => x.at)
    const pts: [number, number][] = [[head, rows], ...me.stops.slice(0, n).map((x, i): [number, number] => [x.at, rows - i - 1])]
    const plot: PlotPanel = {
      id: 'way', kind: 'plot', beside: true, x: { label: 'Track', min: 0, max: last, ticks: last > 100 ? [0, 50, 100, 150, 199] : [0, 25, 50, 75, 99] }, y: { label: 'One stop after the other', min: 0, max: rows, ticks: [] },
      lines: [{ id: 'l', points: pts.length > 1 ? pts : [pts[0], pts[0]], tone: 'seen' }],
      points: pts.map(([x, y], i) => ({ id: `p${i}`, x, y, label: String(x), tone: i === n ? ('now' as const) : i && me.stops[i - 1].why !== 'serve' ? ('gone' as const) : ('done' as const) })),
    }
    const picks: PicksPanel = { id: 'all', kind: 'picks', rows: all.map((x) => ({ id: x.id, name: x.name, say: x.say, v: String(x.total), vTone: x.total === least ? 'done' : undefined, share: x.total / longest, tone: x.id === me.id ? 'now' : undefined, set: { key: 'rule', value: x.id } })) }
    return [
      drive(r(at), [...queue.filter((q) => !served.includes(q)).map((q) => track(`q${q}`, r(q), { wide: 0.03, tone: 'seen' })), track('now', r(at), { wide: 0.05, tone: 'now' })], { max: 260 }),
      plot, picks,
    ]
  }
  const need = ['scan', 'cscan', 'look', 'clook'].includes(me.id)
  c.step(`The head is over track ${head}`, `This disk has the tracks 0 to ${last}. ${queue.length} request${queue.length > 1 ? 's' : ''} wait${queue.length > 1 ? '' : 's'}; the green rings are their tracks. ${me.name}: ${me.say}.${need ? ` The arm goes ${up ? 'up' : 'down'} first.` : ''}`, show(0))
  let sum = 0
  me.stops.forEach((s, i) => {
    const was = i ? me.stops[i - 1].at : head
    const way = Math.abs(s.at - was)
    sum += way
    const left = queue.length - me.stops.slice(0, i + 1).filter((x) => x.why === 'serve').length
    const turned = i > 1 || (i && was !== head) ? Math.sign(s.at - was) * Math.sign(was - (i > 1 ? me.stops[i - 2].at : head)) < 0 : false
    const why = s.why === 'end' ? 'Nobody waits here. This rule goes to the end of the disk all the same.' : s.why === 'back' ? 'It goes to the other end without serving anybody on the way, so that all wait about equally long. The way is counted.' : me.id === 'fcfs' ? 'It came next, so it is served next, however far it is.' : me.id === 'sstf' ? 'No other request that waits is nearer.' : me.id === 'clook' && turned ? 'Nobody waits further on. It goes back to the farthest request, without serving anybody on the way.' : turned ? 'Nobody waits further on, so the arm turns round.' : 'It lies on the way.'
    c.step(s.why === 'end' ? `On to the end: track ${s.at}` : s.why === 'back' ? `Back to track ${s.at}` : `Track ${s.at}`, `${was} to ${s.at} is ${way} track${way === 1 ? '' : 's'}; together ${sum}. ${why}${left ? '' : ' All are served.'}`, show(i + 1), { result: i === me.stops.length - 1 ? `${me.name}: ${sum} tracks` : undefined })
  })
  return c.done()
}
