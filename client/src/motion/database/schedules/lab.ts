/* The schedule lab: the reader moves the steps, and the values, the precedence graph and the verdict are worked out again. */
import { view, type Goal, type Input, type Views } from '../../compiler/view.ts'
import { db, type AnyPanel, type Tone } from '../picture.ts'
import { classOf, cycle, isSerial, items, name, orders, parse, precedence, transactions, type Schedule } from '../rules/schedule.ts'
import { run, script, serialEnds, type Move, type Store, type Trouble } from '../rules/run.ts'
import { list, same, tell } from './money.ts'
import { columns, graphOf, numbers, onCircle, order, table } from './words.ts'

type Want = Trouble['kind'] | 'mixed, right values' | 'mixed, no circle' | 'circle' | 'circle, right values' | 'not recoverable' | 'recoverable, not cascadeless' | 'cascadeless, not strict' | 'strict, mixed'
interface Lab {
  start: Store
  /** One program each, with values: "r1(S); w1(S) = S - 2". */
  programs: string[]
  /** Named orders, as schedules: "r1(S) w1(S) r2(S) w2(S)". The first one stands there at the start. */
  tries: { name: string; schedule: string }[]
  about: string
  /** The precedence graph beside the schedule. */
  graph?: boolean
  /** Name the class of recoverability at the end; the programs then carry their commits. */
  classes?: boolean
  goals: { ask: string; want: Want; schedule: string; why: string }[]
}

const ids = (text: string) => parse(text).map((o) => o.id).join(' ')
const movesOf = (d: Lab, input: Input): Move[] => {
  const all = new Map(d.programs.flatMap(script).map((m) => [m.id, m]))
  return input.order.split(' ').map((id) => {
    const m = all.get(id)
    if (!m) throw new Error(`There is no step ${id} in the programs.`)
    return m
  })
}
const steps = (moves: Move[]): Schedule => moves.filter((m) => m.act !== 'c')
const mixed = (moves: Move[]) => !isSerial(steps(moves))
const rightEnd = (moves: Move[], start: Store) => { const end = run(moves, start).at(-1)!.store; return serialEnds(moves, start).filter((e) => same(e.store, end)) }

/** Has the reader's order what the task asks for? */
function has(want: Want, moves: Move[], start: Store): boolean {
  const k = classOf(moves)
  switch (want) {
    case 'mixed, right values': return mixed(moves) && rightEnd(moves, start).length > 0
    case 'mixed, no circle': return mixed(moves) && !cycle(moves)
    case 'circle': return !!cycle(moves)
    case 'circle, right values': return !!cycle(moves) && rightEnd(moves, start).length > 0
    case 'not recoverable': return !k.recoverable
    case 'recoverable, not cascadeless': return k.recoverable && !k.cascadeless
    case 'cascadeless, not strict': return k.cascadeless && !k.strict
    case 'strict, mixed': return k.strict && mixed(moves)
    default: return run(moves, start).some((s) => s.trouble?.kind === want)
  }
}

export const labViews: Views = {
  reorder: view<Lab>({
    problems: (d) => {
      const all = d.programs.flatMap(script)
      const out = all.length > 12 ? ['at most 12 steps'] : []
      const whole = [...all.map((m) => m.id)].sort().join(' ')
      for (const s of [...d.tries, ...d.goals]) if (ids(s.schedule).split(' ').sort().join(' ') !== whole) out.push(`“${s.schedule}” holds other steps than the programs`)
      return [...out, ...items(all).filter((x) => d.start[x] === undefined).map((x) => `${x} has no value at the start`)]
    },
    controls: (d) => [{
      kind: 'order', key: 'order', label: 'The steps in time',
      items: d.programs.flatMap(script).map((m) => ({ id: m.id, group: m.t, text: name(m) })),
      tries: d.tries.map((t) => ({ name: t.name, order: ids(t.schedule) })),
    }],
    goals: (d) => d.goals.map((g): Goal => ({ ask: g.ask, why: g.why, solution: { order: ids(g.schedule) }, met: (input) => has(g.want, movesOf(d, input), d.start) })),
    make: (d, input) => {
      const moves = movesOf(d, input)
      const ts = transactions(moves)
      const states = run(moves, d.start)
      const cells = Object.keys(d.start)
      const edges = precedence(moves)
      const n = db('Your order')
      const graph = (upTo: number, tone?: (e: (typeof edges)[number]) => Tone | undefined): AnyPanel[] => (d.graph ? [graphOf(ts, edges.flatMap((e) => (e.pairs.some(([, j]) => j <= upTo) ? [{ ...e, tone: tone ? tone(e) : e.pairs.some(([, j]) => j === upTo) ? 'now' as const : undefined }] : [])), 'Who must come first')] : [])
      const at = (i: number): AnyPanel[] => {
        const now = states[i]
        const m = moves[i]
        const tone: Tone = now?.trouble ? 'bad' : 'now'
        const lit = new Map<number, Tone>([...(now?.trouble ? [[now.trouble.by, 'seen'] as const] : []), ...(m ? [[i, tone] as const] : [])])
        return [columns(moves, { tones: lit, until: i }, ts), ...graph(i), table('v', ['', 'Database', ...ts.map((t) => `${t} has`)], cells.map((x) => ({
          id: x, cells: [x, numbers((now?.store ?? d.start)[x]), ...ts.map((t) => (now?.known[t]?.[x] === undefined ? '' : numbers(now.known[t][x])))],
          tones: [undefined, m?.act === 'w' && m.item === x ? tone : undefined, ...ts.map((t) => (m?.act === 'r' && m.t === t && m.item === x ? tone : undefined))],
        })))]
      }
      n.step('Before the first step', d.about, at(-1), { result: list(d.start) })
      moves.forEach((m, i) => {
        const [title, why] = tell(moves, i, states[i], i ? states[i - 1].store : d.start)
        n.step(title, m.act === 'c' ? `${m.t} is finished. Its changes count from now on.` : why, at(i))
      })
      const end = states.at(-1)!.store
      const good = rightEnd(moves, d.start)
      const c = cycle(moves)
      const trouble = states.find((s) => s.trouble)?.trouble?.kind
      const values = good.length ? `The values are those of ${good.map((e) => order(e.order)).join(' and of ')}.` : 'No serial order leaves these values.'
      const k = classOf(moves)
      const word = !k.recoverable ? 'not recoverable' : !k.cascadeless ? 'recoverable, not cascadeless' : !k.strict ? 'cascadeless, not strict' : 'strict'
      const serial = !mixed(moves)
      const [title, why] = d.classes
        ? [`This order is ${word}`, !k.recoverable ? 'Somebody commits a value whose writer has not committed. If the writer fails now, nothing can repair it.' : !k.cascadeless ? 'Somebody reads a value whose writer is still running. An abort of the writer would take the reader with it.' : !k.strict ? 'Nobody reads too early, but somebody writes over a value whose writer is still running. Undo would destroy the new value.' : 'Nobody reads or writes over a value before its writer has ended. Undo only has to put old values back.']
        : d.graph
          ? c
            ? [good.length ? 'A circle, though the values are right' : 'A circle, and wrong values', `The arrows point both ways, so no serial order fits all conflicts. ${good.length ? `${values} That depends on what the programs work out, and the graph does not know it.` : values}`]
            : [serial ? 'One after the other' : 'No circle: this mix is right', `${edges.length ? `Serial order: ${orders(moves).map(order).join(' or ')}.` : 'Nobody is in the way of anybody.'} ${values}`]
          : good.length
            ? [serial ? 'One after the other' : 'Mixed, and still right', `${values}${trouble ? ` But there was ${trouble === 'unrepeatable read' ? 'an' : 'a'} ${trouble} on the way.` : ''}`]
            : ['Wrong values', `${values}${trouble === 'lost update' ? ' One update is lost.' : ''}`]
      const bad = d.classes ? !k.recoverable : !good.length
      const ends = serialEnds(moves, d.start)
      n.step(title, why, [
        columns(moves, {}, ts), ...graph(moves.length, (e) => (c ? (onCircle(c, e) ? 'bad' : undefined) : 'done')),
        table('v', ['', ...cells], [{ id: 'end', cells: ['Here', ...cells.map((x) => numbers(end[x]))], tone: good.length ? 'done' : 'bad' }, ...ends.map((e, i) => ({ id: `o${i}`, cells: [order(e.order), ...cells.map((x) => numbers(e.store[x]))], tone: same(e.store, end) ? 'done' as const : undefined }))]),
      ], { result: d.classes ? word : bad ? `${list(end)}: wrong` : list(end) })
      return n.done()
    },
  }),
}
