/* Medium access, chapter 4: after a collision. Backoff, capture and what it all costs, from ../rules/access.ts. */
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
  const M = net('Who goes first?')
  type Who = 'A' | 'B' | 'tie'
  const SIGN: Record<Who, string> = { A: 'A', B: 'B', tie: '=' }
  /** `on`: the groups that are written in, the last one lit. */
  const show = (on: Who[], lit = true): Panel[] => [
    {
      id: 'g',
      kind: 'bits',
      title: 'Columns: the slot B picks',
      heads: grid[0].map((_, k) => String(k)),
      rows: grid.map((row, k) => ({ id: `r${k}`, name: `A picks ${k}`, cells: row.map((x) => ({ v: on.includes(x) ? SIGN[x] : '', tone: lit && on.at(-1) === x ? ('now' as const) : on.includes(x) ? ('seen' as const) : undefined })) })),
    },
  ]
  const slots = (k: number, w: number) => `${k} ${k === 1 ? 'collision' : 'collisions'}: slots 0 to ${w - 1}`
  M.step('Every pair of picks', `The frame of A has had ${slots(a, m)}. The frame of B has had ${slots(b, n)}. All ${r.all} pairs are equally likely.`, show([]))
  M.step('A picks the smaller slot', 'A starts first. B then hears it and waits, so A gets the cable.', show(['A']), { result: `A first: ${r.a} of ${r.all}` })
  M.step('Both pick the same slot', 'They start together and collide again. For the next pick, both windows double.', show(['A', 'tie']), { result: `again: ${r.tie} of ${r.all}` })
  M.step('B picks the smaller slot', r.b ? 'Now B gets the cable, and A waits.' : 'There is no such pair.', show(['A', 'tie', 'B']), { result: `B first: ${r.b} of ${r.all}` })
  M.step('Count the three groups', a === b ? 'Both choose from the same window, so A and B have the same chance.' : `${a < b ? 'A' : 'B'} chooses from the smaller window, so it wins more often.`, show(['A', 'B', 'tie'], false), { result: `A ${share(r.a, r.all)}, again ${share(r.tie, r.all)}, B ${share(r.b, r.all)}` })
  return M.done()
}

/** The winner starts each new frame at one collision, the loser's count goes on. */
function capture(d: { rounds: number }, input: Input) {
  const rounds = given(input, 'rounds', d.rounds)
  const M = net('The winner keeps winning')
  const rows: { id: string; cells: string[] }[] = []
  const show = (): Panel[] => [{ id: 't', kind: 'table', cols: ['Race', 'A picks from', 'B picks from', 'A first'], rows: rows.map((x, i) => ({ ...x, tone: i === rows.length - 1 ? ('now' as const) : undefined })) }]
  M.step('Two hosts with many frames each', 'Both want to send all the time. Every time a frame is out, both try at once and collide.', show())
  let last = 0
  for (let k = 1; k <= rounds; k++) {
    // B has lost k − 1 races with the same frame.
    const r = race(1, k)
    rows.push({ id: `r${k}`, cells: [String(k), String(choices(1)), String(choices(k)), num(r.a / r.all)] })
    last = r.a / r.all
    M.step(k === 1 ? 'The first race is fair' : `Race ${k}: A has a new frame`, k === 1 ? 'Both frames have had one collision, so both pick 0 or 1. Say A wins.' : `The new frame of A has had one collision. The old frame of B has had ${k}, so B picks from ${choices(k)} slots.`, show())
  }
  M.step('This is capture', 'The count belongs to the frame. The loser waits longer and longer, while the winner always starts again at one collision.', [{ ...show()[0], rows: rows.map((x) => ({ ...x })) } as Panel], { result: `after ${rounds - 1} lost ${rounds === 2 ? 'race' : 'races'}, A is first with ${num(last)}` })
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
  capture: view<{ rounds: number; fixed?: boolean }>({ controls: (d) => (d.fixed ? [] : [{ kind: 'number', key: 'rounds', label: 'Races', min: 2, max: 8, value: d.rounds }]), make: capture }),
  cost: view<Cost>({ controls: (d) => (d.fixed ? [] : [{ kind: 'number', key: 'tt', label: 'Frame time, µs', min: 20, max: 1000, value: d.tt, step: 20 } as Control, { kind: 'number', key: 'tp', label: 'One way, µs', min: 1, max: 50, value: d.tp }]), make: cost }),
}
