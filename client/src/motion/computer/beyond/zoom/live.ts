/*
  The zoom, what is switched on at a stop for the reader's two numbers: which parts and wires carry a 1 or let
  current through, the value written on a part, and the way the current takes. No drawing here.
*/
import { columns, DOOR_BIT, inside, wires, type Sum } from './logic.ts'
import { cellAt } from './stops.ts'

export interface Live {
  /** Parts and wires that are switched on; the others of this stop are off. */
  on: Set<string>
  /** Written after a part's name. */
  value: Record<string, string>
  /** Ways the current takes: points x, z on the plate, and the height. */
  flow: { points: [x: number, z: number][]; y: number; /** Where something lies over it, from x to x. */ hidden?: [number, number][] }[]
}

export function live(stop: string, sum: Sum): Live | null {
  const cols = columns(sum)
  const { a, b, carry: c } = cols[DOOR_BIT]
  const on = new Set<string>()
  const value: Record<string, string> = {}
  const say = (id: string, v: 0 | 1) => {
    value[id] = String(v)
    if (v) on.add(id)
  }
  if (stop === 'adder') {
    cols.forEach((k, i) => say(`bit${i}`, k.sum))
    const flow: Live['flow'] = []
    cols.forEach((k, i) => i < 63 && k.out && flow.push({ points: [cellAt(i), cellAt(i + 1)], y: 0.52 }))
    return { on, value, flow }
  }
  if (stop === 'bit') {
    const w = wires(a, b, c)
    for (const [id, v] of Object.entries(w)) say(id, v)
    return { on, value, flow: [] }
  }
  if (stop === 'gate') {
    const s = inside(a, b)
    say('a', a)
    say('b', b)
    say('out', s.out)
    on.add('vdd')
    for (const id of ['pa', 'pb', 'na', 'nb'] as const) {
      value[id] = s[id] ? 'closed' : 'open'
      if (s[id]) on.add(id)
    }
    const flow: Live['flow'] = s.out
      ? (['pa', 'pb'] as const).filter((p) => s[p]).map((p) => { const x = p === 'pa' ? -2.2 : 2.2; return { points: [[x, -3.9], [x, -0.2]], y: 1.15 } })
      : [{ points: [[-2.2, -0.2], [-2.2, 1.7], [2.2, 1.7], [2.2, 3.9]], y: 1.15 }]
    return { on, value, flow }
  }
  if (stop === 'transistor') {
    value.gate = a ? '1, current passes' : '0, no current'
    if (a) for (const id of ['gate', 'fin1', 'fin2']) on.add(id)
    return { on, value, flow: a ? [-1.3, 1.3].map((z) => ({ points: [[-5.4, z], [5.4, z]], y: 2.4, hidden: [[-7, -2.3], [-1.26, 1.26], [2.3, 7]] })) : [] }
  }
  return null
}
