/* The schedule lab: the reader puts the steps of two bookings in an order, and sees the values, the conflicts and the locks that come of it. */
import { view, type Input } from '../../compiler/view.ts'
import { manage } from '../rules/locks.ts'
import { cycle, inColumn, items, orders, parse, transactions, type Schedule } from '../rules/schedule.ts'
import { and, data, graph, play, values, verdict, type Values } from './parts.ts'

type Want = 'lost' | 'fine' | 'stuck'
interface Lab {
  /** The order at the beginning; the reader changes it. */
  run: string
  start: Values
  /** What each transaction adds to what it has read: { T1: { A: 2 } }. */
  adds: Record<string, Values>
  tasks: { want: Want; name: string }[]
}

const run = (s: Schedule, want: Want) => manage(s, { protocol: want === 'stuck' ? 'strict' : 'none', upgrade: true, circle: 'stop' })
const money = (d: Lab, s: Schedule) => ({ start: d.start, add: Object.fromEntries(s.filter((o) => o.act === 'w').map((o) => [o.id, d.adds[o.t][o.item!]])) })
const right = (d: Lab, x: string) => d.start[x] + Object.values(d.adds).reduce((a, m) => a + (m[x] ?? 0), 0)

/** Is the task done by this order? And the sentence that says so. */
export function judgeLab(d: Lab, order: string, want: Want): { ok: boolean; say: string } {
  const s = parse(order)
  const [ts, xs] = [transactions(s), items(s)]
  const done = run(s, want)
  if (want === 'stuck') return done.stuck ? { ok: true, say: `Done. ${and([...done.stuck].sort())} wait for each other: a deadlock.` } : { ok: false, say: 'Everybody gets through, one after the other. How can both get hold of the same item?' }
  const end = values(data(done.ran), money(d, s)).base
  const wrong = xs.filter((x) => end[x] !== right(d, x))
  const is = xs.map((x) => `${x} = ${end[x]}`).join(', ')
  const should = xs.map((x) => `${x} = ${right(d, x)}`).join(', ')
  if (want === 'lost') return wrong.length ? { ok: true, say: `Done. It ends with ${is} and should be ${should}: an update of ${and(wrong)} is lost.` } : { ok: false, say: `It ends with ${is}, and that is right. No update is lost yet.` }
  // Side by side: the first step of the later one comes before the last access of the other.
  const work = s.filter((o) => o.item)
  const side = ts.some((t) => work.findIndex((o) => o.t === t) > 0 && work.findIndex((o) => o.t === t) < work.findLastIndex((o) => o.t !== t))
  if (cycle(s)) return { ok: false, say: wrong.length ? `It ends with ${is} and should be ${should}.` : `The numbers are right by luck. The conflicts run in a circle.` }
  return side ? { ok: true, say: `Done. Both work at the same time, and the result is that of ${orders(s)[0].join(', ')}.` } : { ok: false, say: 'Right, but one waits for the end of the other. Let them overlap.' }
}

export const lab = view<Lab>({
  problems: (d) => Object.keys(d.adds).flatMap((t) => items(parse(d.run)).filter((x) => d.adds[t][x] === undefined).map((x) => `${t} has no change for ${x}`)),
  controls: (d) => [
    { kind: 'choice', key: 'task', label: 'Task', options: d.tasks.map((t) => [t.want, t.name]) },
    { kind: 'order', key: 'order', label: 'The order of the steps', tries: [d.run], lane: (n) => `T${n}`, text: (step) => inColumn(parse(step)[0]).replace('commit', 'C').replace('abort', 'A'), say: (input: Input) => judgeLab(d, input.order, input.task as Want) },
  ],
  make: (d, input) => {
    const want = (input.task ?? d.tasks[0].want) as Want
    const s = parse(input.order ?? d.run)
    const [ts, done, locks] = [transactions(s), run(s, want), want === 'stuck']
    return play(locks ? 'Your order, with strict 2PL' : 'Your order, without locks', s, done, { show: locks ? ['values', 'locks'] : ['values', 'order'], money: money(d, s), free: !locks }, (n, panels) => {
      const said = judgeLab(d, input.order ?? d.run, want)
      if (locks && done.stuck) n.step('Nobody can go on', said.say, panels(graph('Who waits for whom', ts, done.moments.at(-1)!.waits, done.stuck)), { result: 'deadlock' })
      else verdict(n, done, panels)
    })
  },
})
