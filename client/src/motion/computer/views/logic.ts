/*
  Live circuits: the reader taps the switches, and the circuit works. The figure
  file holds the drawing and which wire belongs to which net; the values are
  worked out here, never typed. Gates and transistors may stand side by side.
*/
import { view, type View, type Views } from '../../compiler/view.ts'
import { computer, type BoardPanel, type BoardPart, type Drawing, type Tone } from '../picture.ts'
import { paper, ripple, settle } from '../logic/adding.ts'
import { ram, size } from '../logic/boxes.ts'
import { doors, edges, latch, loop, register, swap, words } from '../logic/keeping.ts'
import { names, switches } from '../logic/numbers.ts'
import { ways } from '../logic/ways.ts'

export type Bit = 0 | 1 | 'x'
export interface Circuit {
  wide: Drawing
  narrow?: Drawing
  /** Which net each wire is a piece of. A part gives its result to the net with its own id; "1" and "0" are the supply and the ground. */
  nets: Record<string, string>
  /** The nets that go into a gate, a mux ([choose, at 0, at 1]) or a lamp. */
  in?: Record<string, string[]>
  /** A transistor: the net at its gate, and the two nets it can join. */
  joins?: Record<string, [gate: string, a: string, b: string]>
}
interface Data extends Circuit {
  /** How the switches stand at first. */
  start: Record<string, '0' | '1'>
  /** What a part is for, in a few words: "adds the two bits". Said on its step. */
  does?: Record<string, string>
  /** Parts told on one step, in order; one step for each level of gates when left out. */
  groups?: { parts: string[]; title: string; why: string }[]
  /** The answer under the last step: "Sum = {S}, carry = {C}", with nets in braces. */
  answer?: string
}

const GATE: Record<string, (v: (0 | 1)[]) => 0 | 1> = {
  and: (v) => (v.every(Boolean) ? 1 : 0), nand: (v) => (v.every(Boolean) ? 0 : 1),
  or: (v) => (v.some(Boolean) ? 1 : 0), nor: (v) => (v.some(Boolean) ? 0 : 1),
  xor: (v) => (v.filter(Boolean).length % 2 ? 1 : 0), xnor: (v) => (v.filter(Boolean).length % 2 ? 0 : 1),
  not: ([a]) => (a ? 0 : 1), buf: ([a]) => a,
}

/** One gate. An input that is not known yet leaves the result open only where it matters: 0 AND anything is 0. */
export function gate(shape: string, ins: Bit[]): Bit {
  const open = ins.flatMap((v, i) => (v === 'x' ? [i] : []))
  const results = new Set(Array.from({ length: 2 ** open.length }, (_, n) => GATE[shape](ins.map((v, i) => (v === 'x' ? ((Math.floor(n / 2 ** open.indexOf(i)) % 2) as 0 | 1) : v)))))
  return results.size === 1 ? [...results][0] : 'x'
}

/** Every net's value, and the level at which it was known: switches 0, what hangs on them 1, … */
export function solve(c: Circuit, set: Record<string, string>): { value: Map<string, Bit>; level: Map<string, number>; on: Set<string> } {
  const value = new Map<string, Bit>([['0', 0], ['1', 1]])
  const level = new Map<string, number>([['0', 0], ['1', 0]])
  for (const [k, v] of Object.entries(set)) {
    value.set(k, v === '1' ? 1 : 0)
    level.set(k, 0)
  }
  const on = new Set<string>()
  const get = (n: string): Bit => value.get(n) ?? 'x'
  const shape = new Map(c.wide.parts.map((p) => [p.id, p.shape]))
  for (let round = 1; round <= c.wide.parts.length + 1; round++) {
    const found: [string, Bit][] = []
    for (const [id, ins] of Object.entries(c.in ?? {})) {
      const s = shape.get(id)!
      if (value.has(id)) continue
      const v = ins.map(get)
      const r = s === 'mux' ? (v[0] === 'x' ? 'x' : v[1 + v[0]]) : s === 'lamp' ? v[0] : gate(s, v)
      if (r !== 'x') found.push([id, r])
    }
    // Transistors: what a net is joined to through closed ones decides its value.
    for (const [id, [g]] of Object.entries(c.joins ?? {})) if (get(g) === (shape.get(id) === 'pfet' ? 0 : 1)) on.add(id)
    const known = Object.values(c.joins ?? {}).every(([g]) => get(g) !== 'x')
    const spread = known ? Object.keys(c.joins ?? {}) : []
    for (let i = 0; i < spread.length; i++) for (const id of spread) {
      if (!on.has(id)) continue
      const [, a, b] = c.joins![id]
      const has = (n: string) => value.get(n) ?? found.find((f) => f[0] === n)?.[1]
      const [x, y] = [has(a), has(b)]
      if (x !== undefined && y !== undefined && x !== y) throw new Error('A short circuit: the supply is joined to the ground.')
      if (x !== undefined && y === undefined) found.push([b, x])
      if (y !== undefined && x === undefined) found.push([a, y])
    }
    if (!found.length) break
    for (const [id, v] of found) {
      value.set(id, v)
      level.set(id, round)
    }
  }
  return { value, level, on }
}

const NAME: Record<string, string> = { and: 'AND', or: 'OR', not: 'NOT', xor: 'XOR', nand: 'NAND', nor: 'NOR', xnor: 'XNOR', buf: 'buffer', mux: 'multiplexer' }
const RULE: Record<string, string> = {
  and: 'AND gives 1 only when every input is 1.', or: 'OR gives 1 as soon as one input is 1.', not: 'NOT turns the bit round.', buf: 'The bit goes through as it is.',
  xor: 'XOR gives 1 when an odd number of inputs are 1.', nand: 'NAND gives 0 only when every input is 1.', nor: 'NOR gives 1 only when every input is 0.', xnor: 'XNOR gives 1 when an even number of inputs are 1.',
  mux: 'The choosing bit decides which of the two inputs goes through.',
}

const circuit: View<Data> = {
  controls: (d) => Object.keys(d.start).map((key) => ({ kind: 'tap' as const, key, label: d.wide.parts.find((p) => p.id === key)?.name ?? key, options: ['0', '1'], value: d.start[key] })),
  problems: (d) => {
    const out: string[] = []
    const parts = new Map(d.wide.parts.map((p) => [p.id, p]))
    for (const w of d.wide.wires) if (!d.nets[w.id]) out.push(`the wire “${w.id}” belongs to no net`)
    for (const p of d.wide.parts) {
      if (p.shape in GATE || p.shape === 'lamp' || p.shape === 'mux') if (!d.in?.[p.id]) out.push(`nothing goes into “${p.id}”`)
      if ((p.shape === 'nfet' || p.shape === 'pfet') && !d.joins?.[p.id]) out.push(`the transistor “${p.id}” joins nothing`)
      if (p.shape === 'switch' && !d.start[p.id]) out.push(`the switch “${p.id}” has no start`)
    }
    for (const id of [...Object.keys(d.in ?? {}), ...Object.keys(d.joins ?? {}), ...Object.keys(d.start)]) if (!parts.has(id)) out.push(`there is no part “${id}”`)
    return out
  },
  make: (d, input) => {
    const set = Object.fromEntries(Object.keys(d.start).map((k) => [k, input[k] ?? d.start[k]]))
    const { value, level, on } = solve(d, set)
    const parts = new Map(d.wide.parts.map((p) => [p.id, p]))
    const label = (id: string) => parts.get(id)?.name ?? id
    const c = computer('A live circuit')
    const taps = Object.fromEntries(Object.keys(set).map((k) => [k, { set: { key: k, value: set[k] === '1' ? '0' : '1' }, label: `${label(k)} is ${set[k]}. Tap to change it.` }]))
    const fets = Object.keys(d.joins ?? {})
    const last = Math.max(0, ...[...level.values()])
    const board = (seen: (net: string) => boolean, now: string[]): BoardPanel => {
      const tones: Record<string, Tone> = Object.fromEntries(now.slice(0, 2).map((id) => [id, 'now']))
      const show = (p: BoardPart): [string, string][] => {
        if (p.shape === 'switch') return [[p.id, set[p.id]]]
        if (p.shape === 'lamp') return seen(p.id) ? [[p.id, String(value.get(p.id) ?? '')]] : []
        if (p.shape === 'nfet' || p.shape === 'pfet') return [[p.id, on.has(p.id) && seen(d.joins![p.id][0]) ? '1' : '0']]
        return []
      }
      return {
        id: 'circuit', kind: 'board', wide: d.wide, narrow: d.narrow, taps, tones,
        values: Object.fromEntries(d.wide.parts.flatMap(show)),
        bits: Object.fromEntries(Object.entries(d.nets).map(([w, n]) => [w, seen(n) ? (value.get(n) ?? 'x') : 'x'])),
      }
    }
    const said = Object.keys(set).map((k) => `${label(k)} = ${set[k]}`).join(', ')
    const upTo = (n: number) => (net: string) => (level.get(net) ?? 99) <= n
    const answer = d.answer?.replace(/\{(\w+)\}/g, (_, n: string) => String(value.get(n) ?? '?'))
    c.step(said, 'Tap a switch in the drawing to change it. A dark wire carries a 1, a pale one a 0; a dashed one has not been worked out yet.', [board(upTo(0), [])])
    if (d.groups) {
      const done = new Set(['0', '1', ...Object.keys(set)])
      d.groups.forEach((g, i) => {
        g.parts.forEach((p) => done.add(p))
        // The nets that transistors decide have no part of their own.
        if (i === d.groups!.length - 1) for (const n of value.keys()) done.add(n)
        const fill = (t: string) => t.replace(/\{(\w+)\}/g, (_, n: string) => String(value.get(n) ?? '?'))
        c.step(fill(g.title), fill(g.why), [board((n) => done.has(n), g.parts)], i === d.groups!.length - 1 && answer ? { result: answer } : {})
      })
      return c.done()
    }
    for (let n = 1; n <= last; n++) {
      const now = [...level].filter(([id, l]) => l === n && parts.has(id) && parts.get(id)!.shape !== 'lamp').map(([id]) => id)
      const lamps = [...level].filter(([id, l]) => l === n && parts.get(id)?.shape === 'lamp').map(([id]) => id)
      const end = n === last && answer ? { result: answer } : {}
      if (now.length) {
        const p = parts.get(now[0])!
        const title = now.length === 1 ? `The ${NAME[p.shape]} gate gives ${value.get(now[0])}` : `${now.length} gates answer at the same time`
        const why = now.length === 1 ? `${d.in![now[0]].map((x) => value.get(x) ?? '?').join(' and ')} go in. ${RULE[p.shape]}${d.does?.[now[0]] ? ` This gate ${d.does[now[0]]}.` : ''}` : now.slice(0, 3).map((id) => `The ${NAME[parts.get(id)!.shape]} gate${d.does?.[id] ? ` that ${d.does[id]}` : ''} gives ${value.get(id)}.`).join(' ')
        c.step(title, why, [board(upTo(n), now)], end)
      } else if (lamps.length) c.step(lamps.map((l) => `${label(l)} = ${value.get(l)}`).join(', '), fets.length && lamps.length === 1 ? `Follow the closed way from ${label(lamps[0])}. It leads ${value.get(lamps[0]) ? 'up to the power, and no closed way leads down to the ground' : 'down to the ground, and no closed way leads up to the power'}. So ${label(lamps[0])} takes that voltage.` : 'The result has arrived. Change a switch and watch which wires change with it.', [board(upTo(n), lamps)], end)
      else if (fets.length) c.step(`${on.size === 1 ? 'One transistor is' : `${on.size} transistors are`} closed`, `Each closed transistor joins what is above it to what is below it. ${on.size ? '' : 'All ways are open now.'}`.trim(), [board(upTo(n), [...on])], end)
    }
    return c.done()
  },
}

/** Several circuits with the same switches: the reader picks one. */
interface Choice { label: string; circuits: (Data & { name: string })[] }
const choose: View<Choice> = {
  controls: (d) => [{ kind: 'choice', key: 'which', label: d.label, options: d.circuits.map((x): [string, string] => [x.name, x.name]) }, ...circuit.controls!(d.circuits[0])],
  problems: (d) => d.circuits.flatMap((x) => circuit.problems!(x).map((p) => `${x.name}: ${p}`)),
  make: (d, { which, ...input }) => circuit.make!(d.circuits.find((x) => x.name === which) ?? d.circuits[0], input),
}

export const views: Views = {
  circuit: view(circuit),
  choose: view(choose),
  /** One or two switches worked by wires, and a lamp. */
  ways,
  /** A row of switches read as a number. */
  switches,
  /** Every new bit doubles the list of codes. */
  names,
  /** Adding as on paper, one column a step. */
  paper,
  /** A row of full adders; the carry runs through them. */
  ripple,
  /** The same row, looked at while the carry is still on its way. */
  settle,
  /** Two NOTs in a ring: a bit that holds itself. */
  loop,
  /** Set and reset: two NORs that feed each other, or the same as a closed box. */
  latch,
  /** Two latches one behind the other: a flip-flop from the inside. */
  doors,
  /** D, a latch and a flip-flop under the clock. */
  edges,
  /** Four cells with one load wire and one clock. */
  register,
  /** The same register over several cycles. */
  words,
  /** Two registers that exchange their words at one edge. */
  swap,
  /** Four boxes, an address, read or write. */
  ram,
  /** How much n address wires can hold. */
  size,
}
