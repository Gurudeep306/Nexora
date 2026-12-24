/* Medium access, chapter 4: after a collision. Backoff, capture and what it all costs, from ../rules/access.ts. */
import { motion } from '../../record.ts'
import { view, type Control, type Input, type Views } from '../../compiler/view.ts'
import { net, type Panel, type TimePanel } from '../picture.ts'
import { choices, efficiency, race, raceGrid } from '../rules/access.ts'
import { given, num, tex } from './say.ts'

interface Race {
  /** Collisions this frame of A and of B have had. */
  a: number
  b: number
  fixed?: boolean
}
const share = (n: number, all: number) => {
  const g = (a: number, b: number): number => (b ? g(b, a % b) : a)
  const k = g(n, all)
  return `${n / k}/${all / k}`
}

/** Two dice as a grid: who picks the smaller slot. */
function dice(d: Race, input: Input) {
  const [a, b] = [given(input, 'a', d.a), given(input, 'b', d.b)]
  const grid = raceGrid(a, b)
  const r = race(a, b)
  const [m, n] = [grid.length, grid[0].length]
  const M = motion({ id: 'race', eyebrow: 'Backoff', title: 'Who goes first?' })
  const G = M.grid('g', grid.map((row) => row.map(() => '')), { rowHeads: grid.map((_, i) => `A ${i}`), colHeads: grid[0].map((_, j) => `B ${j}`) })
  const paint = (who: 'A' | 'B' | 'tie', tone: 'base' | 'done' | 'muted', text: string) => grid.forEach((row, i) => row.forEach((x, j) => x === who && (G.set(i, j, text), G.mark(i, j, tone))))
  const slots = (k: number, w: number) => `${k} ${k === 1 ? 'collision' : 'collisions'}: slots 0 to ${w - 1}`
  M.step('Every pair of picks', `The frame of A has had ${slots(a, m)}. The frame of B has had ${slots(b, n)}. All ${r.all} pairs are equally likely.`)
  paint('A', 'done', 'A')
  M.step('A picks the smaller slot', 'A starts first. B then hears it and waits, so A gets the cable.', { result: `A: ${r.a} of ${r.all}` })
  paint('A', 'base', 'A')
  paint('tie', 'done', '=')
  M.step('Both pick the same slot', `They start together and collide again. For the next pick, both windows double.`, { result: `again: ${r.tie} of ${r.all}` })
  paint('tie', 'base', '=')
  paint('B', 'done', 'B')
  M.step('B picks the smaller slot', r.b ? 'Now B gets the cable, and A waits.' : 'There is no such pair.', { result: `B: ${r.b} of ${r.all}` })
  paint('B', 'base', 'B')
  paint('tie', 'muted', '=')
  M.step('Count the three groups', a === b ? 'Both choose from the same window, so A and B have the same chance.' : `${a < b ? 'A' : 'B'} chooses from the smaller window, so it wins more often.`, { result: `A ${share(r.a, r.all)}, again ${share(r.tie, r.all)}, B ${share(r.b, r.all)}` })
  return M.done()
}

/** The winner starts each new frame at one collision, the loser's count goes on. */
function capture(d: { rounds: number }, input: Input) {
  const rounds = given(input, 'rounds', d.rounds)
  const M = motion({ id: 'capture', eyebrow: 'Backoff', title: 'The winner keeps winning' })
  const T = M.table('t', ['race', 'A picks from', 'B picks from', 'A first', 'again', 'B first'], [])
  M.step('Two hosts with many frames each', 'Both want to send all the time. Every time a frame is out, both try at once and collide.')
  let loser = 1
  let last = 0
  for (let k = 1; k <= rounds; k++) {
    M.calm()
    const r = race(1, loser)
    const row = T.add([k, choices(1), choices(loser), num(r.a / r.all), num(r.tie / r.all), num(r.b / r.all)])
    T.mark(row, 'active', 3)
    last = r.a / r.all
    M.step(k === 1 ? 'The first race is fair' : `Race ${k}: A has a new frame`, k === 1 ? 'Both frames have had one collision, so both pick 0 or 1. Say A wins.' : `The new frame of A has had one collision. The old frame of B has had ${loser}, so B picks from ${choices(loser)} slots.`)
    loser++
  }
  M.calm()
  M.step('This is capture', 'The count belongs to the frame. The loser waits longer and longer, while the winner always starts again at one collision.', { result: `after ${rounds - 1} lost races, A is first with ${num(last)}` })
  return M.done()
}

/* ------------------------------------------------------------- efficiency */

interface Cost {
  /** Frame time and one way, µs. */
  tt: number
  tp: number
  /** Which formula the end shows; the full one when left out. */
  fixed?: boolean
}
function cost(d: Cost, input: Input) {
  const [tt, tp] = [given(input, 'tt', d.tt), given(input, 'tp', d.tp)]
  const e = efficiency(tt, tp)
  // The average of e slots, drawn as two failures and a bit.
  const start = e.contention
  const a = tp / tt
  const n = net('What CSMA/CD costs')
  const show = (now: number, lines: { id: string; tex: string }[], braces: TimePanel['braces'], who: 'slots' | 'frame' | 'trip' | null): Panel[] => [
    {
      id: 'cable',
      kind: 'time',
      shared: true,
      span: e.cycle * 1.02,
      unit: 'µs',
      now,
      lanes: [{ id: 'A', name: 'A', x: 0 }, { id: 'B', name: 'B', x: 1 }],
      sends: [
        ...[0, 1].flatMap((k) => [
          { id: `a${k}`, from: 'A', to: 'B', at: 2 * k * tp, tt: 0.45 * tp, tp, tone: who === 'slots' ? ('now' as const) : ('seen' as const) },
          { id: `b${k}`, from: 'B', to: 'A', at: 2 * k * tp, tt: 0.45 * tp, tp, tone: 'seen' as const },
        ]),
        { id: 'f', from: 'A', to: 'B', at: start, tt, tp, name: 'frame', tone: who === 'frame' ? 'now' : 'done' },
      ],
      braces,
    },
    { id: 'sum', kind: 'formula', beside: true, lines },
  ]
  const B = {
    slots: { id: 'slots', lane: 'A', from: 0, to: start, label: 'e slots', side: 'left' as const },
    frame: { id: 'frame', lane: 'A', from: start, to: start + tt, label: 'Tt', side: 'left' as const },
    trip: { id: 'trip', lane: 'B', from: start + tt, to: start + tt + tp, label: 'Tp', side: 'right' as const },
  }
  const now = (b: NonNullable<TimePanel['braces']>[number]) => ({ ...b, tone: 'now' as const })
  n.step('First the fight for the cable', 'With many hosts at their best p, a slot has exactly one sender with chance 1/e. So it takes e = 2.72 slots on average. One slot is a round trip, 2 Tp.', show(start, [{ id: 'c', tex: String.raw`\text{cycle} = \now{e \cdot 2T_p} + \dots` }], [now(B.slots)], 'slots'))
  n.step('Then one frame', 'The winner sends without a collision. Only this part carries data.', show(start + tt, [{ id: 'c', tex: String.raw`\text{cycle} = 2e\,T_p + \now{T_t} + \dots` }], [B.slots, now(B.frame)], 'frame'))
  n.step('Then the last bit leaves the cable', 'The next fight starts when the far end is silent too.', show(e.cycle, [{ id: 'c', tex: String.raw`\text{cycle} = 2e\,T_p + T_t + \now{T_p}` }], [B.slots, B.frame, now(B.trip)], 'trip'))
  const C = { id: 'c', tex: String.raw`\text{cycle} = 2e\,T_p + T_t + T_p` }
  n.step('Useful time over all the time', 'Divide above and below by Tt, and write a for Tp / Tt.', show(e.cycle, [C, { id: 'u', tex: String.raw`\eta = \frac{T_t}{T_t + (2e+1)\,T_p} = \now{\frac{1}{1 + 6.44\,a}}` }], [B.slots, B.frame, B.trip], null))
  n.step('With our numbers', `a = ${num(tp)} / ${num(tt)} = ${num(a)}. A longer frame or a shorter cable makes a smaller.`, show(e.cycle, [C, { id: 'u', tex: String.raw`\eta = \frac{1}{1 + 6.44\,a}` }, { id: 'v', tex: String.raw`\eta = \frac{1}{1 + 6.44 \cdot ${tex(a)}} = \now{${tex(e.use)}}` }], [B.slots, B.frame, B.trip], null), { result: `${num(e.use * 100, 1)}% of the time is useful` })
  return n.done()
}

export const againViews: Views = {
  dice: view<Race>({ controls: (d) => (d.fixed ? [] : [{ kind: 'number', key: 'a', label: "Collisions of A's frame", min: 1, max: 3, value: d.a }, { kind: 'number', key: 'b', label: "Collisions of B's frame", min: 1, max: 3, value: d.b }]), make: dice }),
  capture: view<{ rounds: number }>({ controls: (d) => [{ kind: 'number', key: 'rounds', label: 'Races', min: 2, max: 8, value: d.rounds }], make: capture }),
  cost: view<Cost>({ controls: (d) => (d.fixed ? [] : [{ kind: 'number', key: 'tt', label: 'Frame time, µs', min: 20, max: 1000, value: d.tt, step: 20 } as Control, { kind: 'number', key: 'tp', label: 'One way, µs', min: 1, max: 50, value: d.tp }]), make: cost }),
}
