/*
  A lamp, a supply and one or two switches worked by wires: which way is closed, and does the lamp light?
  In a row the current needs both, side by side it needs only one.
*/
import { view } from '../../compiler/view.ts'
import { computer, type BoardPanel, type BoardPart, type BoardWire, type Drawing, type Tone } from '../picture.ts'

export type Placed = 'one' | 'row' | 'side'
interface Ways {
  placed: Placed
  /** The ring (pfet): closed at 0. One entry for each switch; all nfet when left out. */
  types?: ('nfet' | 'pfet')[]
  start: Record<string, '0' | '1'>
}

/** Which switches are closed, and whether current gets through. */
export function lit(placed: Placed, types: ('nfet' | 'pfet')[], at: string[]): { closed: boolean[]; lamp: boolean } {
  const closed = types.map((t, i) => at[i] === (t === 'pfet' ? '0' : '1'))
  return { closed, lamp: placed === 'side' ? closed.some(Boolean) : closed.every(Boolean) }
}

function drawing(placed: Placed, types: ('nfet' | 'pfet')[]): Drawing {
  const side = placed === 'side'
  const x = side ? 15.4 : 13.5
  const low = placed === 'one' ? 15 : placed === 'row' ? 21 : 17
  const parts: BoardPart[] = [
    { id: 'vdd', shape: 'power', at: [x - 1.5, 0.3, 3, 2.7], name: 'power' },
    { id: 'lamp', shape: 'lamp', at: [x - 1.5, 4, 3, 3], name: 'lamp' },
    { id: 'gnd', shape: 'ground', at: [x - 1.5, low + 1, 3, 3], name: 'ground' },
  ]
  const wires: BoardWire[] = [{ id: 'top', pts: [[x, 3], [x, 4]] }]
  if (side) {
    parts.push({ id: 'A', shape: 'switch', at: [2.5, 11.5, 3, 3], name: 'A' }, { id: 'B', shape: 'switch', at: [2.5, 18, 3, 3], name: 'B' })
    parts.push({ id: 'tA', shape: types[0], at: [7.5, 10, 7, 6] }, { id: 'tB', shape: types[1], at: [16.4, 10, 7, 6] })
    parts.push({ id: 'd1', shape: 'dot', at: [x - 0.5, 8, 1, 1] }, { id: 'd2', shape: 'dot', at: [x - 0.5, 16.5, 1, 1] })
    wires.push({ id: 'mid', pts: [[x, 7], [x, 8.5]] })
    wires.push({ id: 'inA', pts: [[x, 8.5], [11, 8.5], [11, 10]] }, { id: 'inB', pts: [[x, 8.5], [19.9, 8.5], [19.9, 10]] })
    wires.push({ id: 'outA', pts: [[11, 16], [11, 17], [x, 17]] }, { id: 'outB', pts: [[19.9, 16], [19.9, 17], [x, 17]] })
    wires.push({ id: 'end', pts: [[x, 17], [x, 18]] })
    wires.push({ id: 'gA', pts: [[5.5, 13], [7.5, 13]] }, { id: 'gB', pts: [[5.5, 19.5], [13.4, 19.5], [13.4, 15], [15.6, 15], [15.6, 13], [16.4, 13]] })
  } else {
    types.forEach((t, i) => {
      const [n, y] = ['AB'[i], 9 + i * 7]
      parts.push({ id: n, shape: 'switch', at: [2.5, y + 1.5, 3, 3], name: n }, { id: `t${n}`, shape: t, at: [10, y, 7, 6] })
      wires.push({ id: `in${n}`, pts: [[x, i ? y - 1 : 7], [x, y]] }, { id: `g${n}`, pts: [[5.5, y + 3], [10, y + 3]] })
    })
    wires.push({ id: 'end', pts: [[x, low], [x, low + 1]] })
  }
  return { cols: side ? 23.8 : 21, rows: low + 4.4, parts, wires }
}

export const ways = view<Ways>({
  controls: (d) => Object.keys(d.start).map((key) => ({ kind: 'tap' as const, key, label: key, options: ['0', '1'], value: d.start[key] })),
  make: (d, input) => {
    const names = Object.keys(d.start)
    const types = d.types ?? names.map(() => 'nfet' as const)
    const at = names.map((k) => input[k] ?? d.start[k])
    const { closed, lamp } = lit(d.placed, types, at)
    const wide = drawing(d.placed, types)
    const said = names.map((k, i) => `${k} = ${at[i]}`).join(', ')
    const taps = Object.fromEntries(names.map((k, i) => [k, { set: { key: k, value: at[i] === '1' ? '0' : '1' }, label: `${k} is ${at[i]}. Tap to change it.` }]))
    const c = computer('Does the lamp light?')
    // Current runs all the way or not at all: a wire of the ring is dark only when the ring is closed.
    const flow = (w: string): 0 | 1 => (!lamp ? 0 : /^(in|out)[AB]$/.test(w) && d.placed === 'side' ? (closed['AB'.indexOf(w.at(-1)!)] ? 1 : 0) : 1)
    const board = (seen: number, tones: Record<string, Tone>): BoardPanel => ({
      id: 'ways', kind: 'board', wide, taps, tones,
      values: { ...Object.fromEntries(names.map((k, i) => [k, at[i]])), ...Object.fromEntries(names.map((k, i) => [`t${k}`, seen && closed[i] ? '1' : '0'])), ...(seen > 1 ? { lamp: lamp ? '1' : '0' } : {}) },
      bits: Object.fromEntries(wide.wires.map((w) => [w.id, w.id.startsWith('g') ? (at['AB'.indexOf(w.id[1])] === '1' ? 1 : 0) : seen > 1 ? flow(w.id) : 0])),
    })
    c.step(said, `Tap a switch to put a 1 or a 0 on its wire. The wire ends at the gate of a transistor. No current runs through the gate: it only opens or closes the way beside it.`, [board(0, {})])
    const word = (i: number) => (types[i] === 'pfet' ? `${names[i]} = ${at[i]}, and this one has the ring, so it is ${closed[i] ? 'closed' : 'open'}` : `${names[i]} = ${at[i]}, so this one is ${closed[i] ? 'closed' : 'open'}`)
    c.step(names.length === 1 ? (closed[0] ? 'The way is closed' : 'The way is open') : `${closed.filter(Boolean).length} of 2 ways ${closed.filter(Boolean).length === 1 ? 'is' : 'are'} closed`, `${names.map((_, i) => word(i)).join('. ')}. “Closed” is meant as with any switch: the two ends touch.`, [board(1, Object.fromEntries(names.map((k) => [`t${k}`, 'now' as Tone])))])
    const why = d.placed === 'one' ? (lamp ? 'Power, lamp, transistor and ground form one unbroken ring, so current runs.' : 'The ring is broken at the transistor, so no current runs anywhere in it.')
      : d.placed === 'row' ? (lamp ? 'In a row the current has to pass both, and both are closed.' : 'In a row the current has to pass both. One open transistor is enough to stop it.')
      : lamp ? 'Side by side, the current needs only one closed way. It takes whichever is closed.' : 'Side by side, the current needs one closed way, and there is none.'
    c.step(lamp ? 'The lamp is lit' : 'The lamp stays dark', why, [board(2, { lamp: 'now' })], { result: `${said}: lamp = ${lamp ? 1 : 0}` })
    return c.done()
  },
})
