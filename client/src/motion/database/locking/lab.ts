/* The lock lab: the reader moves the steps of two bookings and sees who holds what, who waits for whom, and which values are left. */
import { view, type Goal, type Input } from '../../compiler/view.ts'
import { manage, type Run } from '../rules/locks.ts'
import { items, name, parse, transactions, type Schedule } from '../rules/schedule.ts'
import { and, data, graph, play, values, verdict, type Values } from './parts.ts'

type Want = 'waits' | 'stuck' | 'lost'
interface Lab {
  /** Named orders of the same steps; the first one stands there at the start. */
  tries: { name: string; run: string }[]
  start: Values
  /** What each transaction adds to what it has read: { T1: { A: 1 } }. */
  adds: Record<string, Values>
  /** What an item is: { A: "20 Jan" }. */
  names?: Record<string, string>
  goals: { ask: string; want: Want; run: string; why: string }[]
}

const ids = (run: string) => parse(run).map((o) => o.id).join(' ')
const orderOf = (d: Lab, input: Input): Schedule => {
  const all = new Map(parse(d.tries[0].run).map((o) => [o.id, o]))
  return (input.order ?? ids(d.tries[0].run)).split(' ').map((id) => {
    const o = all.get(id)
    if (!o) throw new Error(`There is no step ${id} in the two programs.`)
    return o
  })
}
const locked = (input: Input) => (input.rule ?? 'strict') === 'strict'
const runOf = (s: Schedule, locks: boolean): Run => manage(s, { protocol: locks ? 'strict' : 'none', circle: 'stop' })
const money = (d: Lab, s: Schedule) => ({ start: d.start, add: Object.fromEntries(s.filter((o) => o.act === 'w').map((o) => [o.id, d.adds[o.t][o.item!]])) })
const right = (d: Lab, x: string) => d.start[x] + Object.values(d.adds).reduce((a, m) => a + (m[x] ?? 0), 0)
/** The items that end with a wrong number. */
const wrong = (d: Lab, s: Schedule, r: Run) => { const end = values(data(r.ran), money(d, s)).base; return items(s).filter((x) => end[x] !== right(d, x)) }

/** Has the reader's order what the task asks for? */
export function hasLab(d: Lab, input: Input, want: Want): boolean {
  const s = orderOf(d, input)
  const locks = locked(input)
  const r = runOf(s, locks)
  if (want === 'lost') return !locks && wrong(d, s, r).length > 0
  return locks && (want === 'stuck' ? !!r.stuck : !r.stuck && r.moments.some((m) => m.what === 'wait'))
}

export const lab = view<Lab>({
  problems: (d) => {
    const steps = ids(d.tries[0].run).split(' ').sort().join(' ')
    return [
      ...[...d.tries, ...d.goals].filter((x) => ids(x.run).split(' ').sort().join(' ') !== steps).map((x) => `“${x.run}” holds other steps than the first order`),
      ...Object.keys(d.adds).flatMap((t) => items(parse(d.tries[0].run)).filter((x) => d.adds[t][x] === undefined).map((x) => `${t} has no change for ${x}`)),
    ]
  },
  controls: (d) => [
    { kind: 'choice', key: 'rule', label: 'Rule', options: [['strict', 'Strict 2PL'], ['none', 'No locks']] },
    { kind: 'order', key: 'order', label: 'The order in which the steps arrive', items: parse(d.tries[0].run).map((o) => ({ id: o.id, group: o.t, text: name(o) })), tries: d.tries.map((t) => ({ name: t.name, order: ids(t.run) })) },
  ],
  goals: (d) => d.goals.map((g): Goal => ({ ask: g.ask, why: g.why, solution: { rule: g.want === 'lost' ? 'none' : 'strict', order: ids(g.run) }, met: (input) => hasLab(d, input, g.want) })),
  make: (d, input) => {
    const s = orderOf(d, input)
    const locks = locked(input)
    const [ts, done, m] = [transactions(s), runOf(s, locks), money(d, s)]
    return play(locks ? 'Your order, with strict 2PL' : 'Your order, without locks', s, done, { show: locks ? ['values', 'locks'] : ['values', 'order'], money: m, free: !locks, names: d.names }, (n, panels) => {
      const end = values(data(done.ran), m).base
      const list = items(s).map((x) => `${x} = ${end[x]}`).join(', ')
      if (done.stuck) return void n.step('Nobody can go on', `${and([...done.stuck].sort())} wait for each other, and strict 2PL lets nobody give a lock back before the commit.`, panels(graph('Who waits for whom', ts, done.moments.at(-1)!.waits, done.stuck)), { result: 'deadlock' })
      const bad = wrong(d, s, done)
      if (bad.length) return void n.step(`${and(bad)} is wrong: an update is lost`, `It should be ${items(s).map((x) => `${x} = ${right(d, x)}`).join(', ')}. Somebody wrote a number that was worked out from an old one.`, panels(), { result: list })
      verdict(n, done, panels)
    })
  },
})
