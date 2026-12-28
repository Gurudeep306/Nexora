/*
  Circuits that keep a bit: two gates that feed each other, the two doors of a flip-flop, what the clock lets
  through, and a register with a load wire. What was there before is a part of the reader's input, so a tap goes on
  from the present state.
*/
import { view } from '../../compiler/view.ts'
import { computer, type BoardPanel, type BoardPart, type BoardWire, type Drawing, type Signal, type Tone } from '../picture.ts'

type B = 0 | 1
const nor = (a: B, b: B): B => (a || b ? 0 : 1)

/* ------------------------------------------------------------- set and reset */

/** Q and its opposite after the gates have settled. With both wires at 1 both are 0. */
export function settled(q: B, s: B, r: B): { q: B; nq: B } {
  if (s && r) return { q: 0, nq: 0 }
  if (s) return { q: 1, nq: 0 }
  if (r) return { q: 0, nq: 1 }
  const nq = nor(s, q)
  return { q: nor(r, nq), nq }
}

const LATCH: Drawing = {
  cols: 32.8, rows: 17.4,
  parts: [
    { id: 'R', shape: 'switch', at: [4.6, 1.6, 2.8, 2.8], name: 'reset' }, { id: 'S', shape: 'switch', at: [4.6, 13.6, 2.8, 2.8], name: 'set' },
    { id: 'up', shape: 'nor', at: [12, 1.4, 6.4, 5], name: 'NOR' }, { id: 'low', shape: 'nor', at: [12, 11.6, 6.4, 5], name: 'NOR' },
    { id: 'Q', shape: 'lamp', at: [25, 2.5, 2.8, 2.8], name: 'Q' }, { id: 'N', shape: 'lamp', at: [25, 12.7, 2.8, 2.8], name: 'not Q' },
    { id: 'j1', shape: 'dot', at: [21.7, 3.4, 1, 1] }, { id: 'j2', shape: 'dot', at: [19.9, 13.6, 1, 1] },
  ],
  wires: [
    { id: 'r', pts: [[7.4, 3], [12.6, 3]] }, { id: 's', pts: [[7.4, 15], [12.6, 15]] },
    { id: 'q', pts: [[18.4, 3.9], [25, 3.9]] }, { id: 'n', pts: [[18.4, 14.1], [25, 14.1]] },
    { id: 'qb', pts: [[22.2, 3.9], [22.2, 10], [10, 10], [10, 13], [12.6, 13]] }, { id: 'nb', pts: [[20.4, 14.1], [20.4, 8], [10, 8], [10, 5], [12.6, 5]] },
  ],
}
const MACHINE = (names: string[]): Drawing => ({
  cols: 32.8, rows: 13,
  parts: [
    { id: 'S', shape: 'switch', at: [5, 2, 2.8, 2.8], name: names[0] }, { id: 'R', shape: 'switch', at: [5, 8.4, 2.8, 2.8], name: names[1] },
    { id: 'box', shape: 'box', at: [12, 2.6, 9, 8], name: 'it remembers', short: 'keeps' }, { id: 'Q', shape: 'lamp', at: [25, 5.2, 2.8, 2.8], name: names[2] },
  ],
  wires: [{ id: 's', pts: [[7.8, 3.4], [12, 3.4]] }, { id: 'r', pts: [[7.8, 9.8], [12, 9.8]] }, { id: 'q', pts: [[21, 6.6], [25, 6.6]] }],
})

interface Hold { /** Shown as a closed box with these names for set, reset and Q. */ box?: [string, string, string]; start: string }
export const latch = view<Hold>({
  controls: (d) => [{ kind: 'tap', key: 'at', label: 'set and reset', options: ['0:00', '1:00', '0:10', '1:10', '0:01', '1:01', '0:11', '1:11'], value: d.start }],
  make: (d, input) => {
    const at = input.at ?? d.start
    const [was, s, r] = [at[0], at[2], at[3]].map(Number) as [B, B, B]
    const end = settled(was, s, r)
    const [set, reset, name] = d.box ?? ['set', 'reset', 'Q']
    const wide = d.box ? MACHINE(d.box) : LATCH
    const taps = {
      S: { set: { key: 'at', value: `${end.q}:${s ? 0 : 1}${r}` }, label: `${set} is ${s}. Tap to change it.` },
      R: { set: { key: 'at', value: `${end.q}:${s}${r ? 0 : 1}` }, label: `${reset} is ${r}. Tap to change it.` },
    }
    const c = computer('Keeping one bit')
    const board = (q: B, nq: B, tones: Record<string, Tone>): BoardPanel => ({
      id: 'latch', kind: 'board', wide, taps, tones,
      values: { S: String(s), R: String(r), Q: String(q), ...(d.box ? {} : { N: String(nq) }) },
      bits: { s, r, q, ...(d.box ? {} : { n: nq, qb: q, nb: nq }) },
    })
    const on = s && r ? 'Both wires are 1' : s ? `${set} is 1` : r ? `${reset} is 1` : 'Both wires are 0'
    const Cap = (t: string) => t[0].toUpperCase() + t.slice(1)
    if (d.box) {
      c.step(Cap(on), `Before this, the ${name} was ${was ? 'on' : 'off'}. The two buttons are only wires: 1 while you press, 0 when you let go.`, [board(was, was ? 0 : 1, {})])
      const why = s && r ? `Someone presses both. Then ${reset} wins here, because that is safer.` : s ? 'One short push is enough.' : r ? 'One short push is enough to end it.' : `Nobody presses anything, and still the ${name} ${end.q ? 'runs' : 'stands still'}. The box knows which button was pressed last.`
      c.step(`The ${name} is ${end.q ? 'on' : 'off'}`, why, [board(end.q, end.nq, { Q: 'now' })], { result: s || r ? 'Now let go of the button' : 'It remembers' })
      return c.done()
    }
    c.step(Cap(on), `${s || r ? 'The wire has just changed, and the gates have not answered yet.' : 'Nobody asks for anything.'} The loop still holds what was there before: Q = ${was}.`, [board(was, was ? 0 : 1, {})])
    if (!s && !r) {
      c.step(`Q = ${was} keeps the lower gate at ${end.nq}`, was ? 'A NOR gives 0 as soon as one input is 1. That 1 is Q itself, coming back from above.' : 'Both inputs of the lower gate are 0, so it gives 1.', [board(end.q, end.nq, { low: 'now' })])
      c.step(`And this ${end.nq} keeps Q at ${end.q}`, `${end.nq ? 'One input of the upper gate is 1, so it gives 0.' : 'Both inputs of the upper gate are 0, so it gives 1.'} Each gate holds the other in place. Nothing changes until you pull a wire.`, [board(end.q, end.nq, { up: 'now' })], { result: `Q stays ${end.q}` })
    } else if (s && r) {
      c.step('Both gates are forced to 0', 'Each NOR has a 1 at its input, so both give 0. Now Q and “not Q” are equal, and that makes no sense.', [board(0, 0, { up: 'bad', low: 'bad' })])
      c.step('Never use this', 'If both wires fall back to 0 at the same moment, each gate wants to become 1, and nobody can say which one wins.', [board(0, 0, { Q: 'bad', N: 'bad' })], { result: 'set = reset = 1 is forbidden' })
    } else {
      const [first, second] = s ? ['low', 'up'] : ['up', 'low']
      const mid = s ? { q: was, nq: 0 as B } : { q: 0 as B, nq: (was ? 0 : 1) as B }
      const place = { low: 'lower', up: 'upper' } as Record<string, string>
      c.step(`The ${place[first]} gate gives 0`, `One of its inputs is the 1 that you put there. For a NOR one 1 is enough, whatever the other input says.`, [board(mid.q, mid.nq, { [first]: 'now' })])
      c.step(`So the ${place[second]} gate gives 1`, `Now both of its inputs are 0. Its 1 runs back to the ${place[first]} gate and will hold it at 0, even when you let go.`, [board(end.q, end.nq, { [second]: 'now' })], { result: `Q = ${end.q}. Now bring ${s ? set : reset} back to 0` })
    }
    return c.done()
  },
})

const LOOP: Drawing = {
  cols: 31, rows: 11.4,
  parts: [
    { id: 'n1', shape: 'not', at: [7, 2.6, 5, 4.6], name: 'NOT' }, { id: 'n2', shape: 'not', at: [16, 2.6, 5, 4.6], name: 'NOT' },
    { id: 'Q', shape: 'lamp', at: [25.4, 3.5, 2.8, 2.8], name: 'Q' }, { id: 'j', shape: 'dot', at: [22.6, 4.4, 1, 1] },
  ],
  wires: [{ id: 'a', pts: [[23.1, 4.9], [23.1, 10], [3.6, 10], [3.6, 4.9], [7, 4.9]] }, { id: 'm', pts: [[12, 4.9], [16, 4.9]] }, { id: 'q', pts: [[21, 4.9], [25.4, 4.9]] }],
}
export const loop = view<Record<string, never>>({
  controls: () => [{ kind: 'choice', key: 'bit', label: 'Suppose the wire holds', options: [['1', '1'], ['0', '0']] }],
  make: (_, input) => {
    const v = Number(input.bit ?? 1) as B
    const o = (v ? 0 : 1) as B
    const c = computer('A loop that holds itself')
    const board = (bits: Record<string, B | 'x'>, tones: Record<string, Tone>, q?: B): BoardPanel => ({ id: 'l', kind: 'board', wide: LOOP, bits, tones, values: q === undefined ? {} : { Q: String(q) } })
    c.step(`Suppose a ${v} comes in at the left`, 'We do not ask where it comes from. We only look at what the loop makes of it.', [board({ a: v, m: 'x', q: 'x' }, {})])
    c.step(`The first NOT gives ${o}`, `It turns the ${v} round.`, [board({ a: v, m: o, q: 'x' }, { n1: 'now' })])
    c.step(`The second NOT gives ${v} again`, `Turned round twice, it is what it was. And it runs back to the place where we started, so we need not suppose it any more.`, [board({ a: v, m: o, q: v }, { n2: 'now' }, v)], { result: `The ${v} holds itself. So would a ${o}.` })
    return c.done()
  },
})

/* ---------------------------------------------------- two doors, one behind the other */

const DOORS: Drawing = {
  cols: 32.8, rows: 15,
  parts: [
    { id: 'D', shape: 'switch', at: [4.6, 4.1, 2.8, 2.8], name: 'D' }, { id: 'C', shape: 'switch', at: [4.6, 11.6, 2.8, 2.8], name: 'clock' },
    { id: 'm', shape: 'box', at: [10, 2.8, 7, 5.4], name: 'latch 1', hue: 'register' }, { id: 's', shape: 'box', at: [19.4, 2.8, 7, 5.4], name: 'latch 2', hue: 'register' },
    { id: 'inv', shape: 'not', at: [9.4, 9.6, 2.8, 2.4] }, { id: 'j', shape: 'dot', at: [7.9, 12.5, 1, 1] },
    { id: 'Q', shape: 'lamp', at: [28.4, 4.1, 2.8, 2.8], name: 'Q' },
  ],
  wires: [
    { id: 'd', pts: [[7.4, 5.5], [10, 5.5]] }, { id: 'ms', pts: [[17, 5.5], [19.4, 5.5]] }, { id: 'q', pts: [[26.4, 5.5], [28.4, 5.5]] },
    { id: 'c', pts: [[7.4, 13], [22.9, 13], [22.9, 8.2]] }, { id: 'ci', pts: [[8.4, 13], [8.4, 10.8], [9.4, 10.8]] }, { id: 'cn', pts: [[12.2, 10.8], [13.5, 10.8], [13.5, 8.2]] },
  ],
}
/** What both latches hold after D or the clock has changed. At clock 0 the first listens, at 1 the second. */
export const through = (m: B, s: B, c: B, d: B): { m: B; s: B } => (c ? { m, s: m } : { m: d, s })
export const doors = view<{ start: string }>({
  controls: (d) => [{ kind: 'tap', key: 'at', label: 'D and the clock', options: ['0000', '1001', '1111', '1110', '0010', '0011', '0101', '1101'], value: d.start }],
  make: (data, input) => {
    const at = input.at ?? data.start
    const [m0, s0, k, d] = [...at].map(Number) as [B, B, B, B]
    const { m, s } = through(m0, s0, k, d)
    const c = computer('Two doors, never both open')
    const taps = {
      D: { set: { key: 'at', value: `${m}${s}${k}${d ? 0 : 1}` }, label: `D is ${d}. Tap to change it.` },
      C: { set: { key: 'at', value: `${m}${s}${k ? 0 : 1}${d}` }, label: `The clock is ${k}. Tap to change it.` },
    }
    const board = (a: B, b: B, tones: Record<string, Tone>): BoardPanel => ({
      id: 'doors', kind: 'board', wide: DOORS, taps, tones,
      values: { D: String(d), C: String(k), m: `${k ? 'shut' : 'open'} ${a}`, s: `${k ? 'open' : 'shut'} ${b}`, Q: String(b) },
      bits: { d, ms: a, q: b, c: k, ci: k, cn: (k ? 0 : 1) as B },
    })
    if (k) {
      c.step('Clock 1: the first door is shut', `Latch 1 no longer listens. It keeps the ${m} that D had at the moment the clock rose, whatever D does now (${d}).`, [board(m, s0, { m: 'now' })])
      c.step('The second door is open', `Latch 2 takes the ${m} from latch 1, and Q shows it. Nothing can run straight through from D to Q.`, [board(m, s, { s: 'now' })], { result: `Q = ${s}` })
    } else {
      c.step('Clock 0: the first door is open', `Latch 1 follows D all the time. Just now it holds ${m}.`, [board(m, s, { m: 'now' })])
      c.step('The second door is shut', `Latch 2 does not listen, so Q stays ${s}. Raise the clock, and the ${m} will come out.`, [board(m, s, { s: 'now' })], { result: `Q = ${s}, waiting: ${m}` })
    }
    return c.done()
  },
})

/* ------------------------------------------------------------- what the clock lets through */

/** D has two values in every cycle: one that stands at the rising edge, one that comes while the clock is still 1. */
export function clocked(d: string): { flip: string; latch: string } {
  return { flip: [...d].filter((_, i) => i % 2 === 0).join(''), latch: d }
}
const EARLY = 0.2
export const edges = view<{ tries?: string[]; show: ('latch' | 'flip')[]; toggle?: number }>({
  controls: (d) => (d.tries ? [{ kind: 'text', key: 'd', label: 'Your own D', tries: d.tries, max: 10 }] : []),
  problems: (d) => (d.tries || d.toggle ? [] : ['D is given by tries, or toggle says how many cycles Q is fed back turned round']),
  make: (data, input) => {
    const c = computer('What the clock lets through')
    const mark = (k: number) => [{ id: 'e', at: k, label: 'rising edge', tone: 'now' as Tone }]
    if (data.toggle) {
      const n = data.toggle
      const q: [number, string][] = Array.from({ length: n + 1 }, (_, i): [number, string] => (i ? [i - 1 + 0.12, String(i % 2)] : [0, '0']))
      const d: [number, string][] = q.map(([t, v]): [number, string] => [t ? t + 0.08 : 0, v === '1' ? '0' : '1'])
      for (let k = 0; k < n; k++) c.step(`Edge ${k + 1}: Q takes ${(k + 1) % 2}`, `Just before the edge D was ${(k + 1) % 2}, the opposite of Q. Q takes it, and right after that D turns round. The next edge is a whole cycle away.`, [{ id: 'w', kind: 'wave', span: n, now: k + 1, marks: mark(k), signals: [{ id: 'c', name: 'clock', kind: 'clock' }, { id: 'd', name: 'D', kind: 'bit', points: d }, { id: 'q', name: 'Q', kind: 'bit', points: q, tone: 'now' }] }], k === n - 1 ? { result: 'Q goes up once in two cycles: half the frequency' } : {})
      return c.done()
    }
    const s = (input.d ?? data.tries![0]).replace(/\s/g, '')
    if (!/^[01]+$/.test(s) || s.length % 2 || s.length < 4 || s.length > 10) throw new Error('Write 2 to 5 pairs of bits, such as 10 01 11.')
    const n = s.length / 2
    const points = (v: string, from: (i: number) => number): [number, string][] => [...v].map((b, i): [number, string] => [Math.max(0, from(i)), b])
    // The pair of a cycle: the first bit stands from a little before the edge, the second comes at 0.3, while the clock is 1.
    const D = points(s, (i) => i / 2 - EARLY)
    const latchQ = points(s, (i) => (i % 2 ? i / 2 - EARLY : i / 2) + 0.04)
    latchQ[0] = [0, s[0]]
    const flipQ = points(clocked(s).flip, (i) => (i ? i + 0.04 : 0))
    const signals: Signal[] = [
      { id: 'c', name: 'clock', kind: 'clock' }, { id: 'd', name: 'D', kind: 'bit', points: D },
      ...(data.show.includes('latch') ? [{ id: 'l', name: 'latch', kind: 'bit' as const, points: latchQ }] : []),
      ...(data.show.includes('flip') ? [{ id: 'f', name: data.show.length > 1 ? 'flip-flop' : 'Q', kind: 'bit' as const, points: flipQ, tone: 'now' as Tone }] : []),
    ]
    for (let k = 0; k < n; k++) {
      const [a, b] = [s[2 * k], s[2 * k + 1]]
      const moved = a !== b ? `Then D changes to ${b} while the clock is still 1.` : `D stays ${a} while the clock is 1.`
      const flip = `The flip-flop took ${a} at the edge${a !== b ? ' and does not look again' : ''}.`
      const lat = a !== b ? 'The latch is still open and follows.' : 'The latch shows the same.'
      c.step(`Edge ${k + 1}: D is ${a}`, [moved, data.show.includes('flip') ? flip : '', data.show.includes('latch') ? lat : ''].filter(Boolean).join(' '), [{ id: 'w', kind: 'wave', span: n, now: k + 1, marks: mark(k), signals }], k === n - 1 && data.show.includes('flip') ? { result: `${data.show.length > 1 ? 'Flip-flop' : 'Q'}: ${[...clocked(s).flip].join(', ')}` } : {})
    }
    return c.done()
  },
})

/* ---------------------------------------------------------------- a register */

const REG = (n: number): Drawing => {
  const x = (i: number) => 9 + (n - 1 - i) * 5.8
  const parts: BoardPart[] = [
    { id: 'load', shape: 'switch', at: [4.4, 7, 2.8, 2.8], name: 'load' }, { id: 'tick', shape: 'box', at: [0.4, 11.4, 6.8, 2.8], name: 'tick', hue: 'control' },
    { id: 'dn', shape: 'text', at: [1, 2, 6, 2.8], name: 'D comes in' }, { id: 'qn', shape: 'text', at: [1, 17.2, 6, 2.8], name: 'Q goes out' },
  ]
  const wires: BoardWire[] = [{ id: 'l', pts: [[7.2, 8.4], [9, 8.4]] }, { id: 't', pts: [[7.2, 12.8], [9, 12.8]] }]
  for (let i = 0; i < n; i++) {
    parts.push({ id: `d${i}`, shape: 'switch', at: [x(i) + 0.9, 2, 2.8, 2.8] }, { id: `b${i}`, shape: 'box', at: [x(i), 7, 4.6, 7.2], hue: 'register' }, { id: `q${i}`, shape: 'lamp', at: [x(i) + 0.9, 17.2, 2.8, 2.8] })
    wires.push({ id: `wd${i}`, pts: [[x(i) + 2.3, 4.8], [x(i) + 2.3, 7]] }, { id: `wq${i}`, pts: [[x(i) + 2.3, 14.2], [x(i) + 2.3, 17.2]] })
    if (i) wires.push({ id: `l${i}`, pts: [[x(i) + 4.6, 8.4], [x(i) + 5.8, 8.4]] }, { id: `t${i}`, pts: [[x(i) + 4.6, 12.8], [x(i) + 5.8, 12.8]] })
  }
  return { cols: 9 + n * 5.8 - 1, rows: 20.2, parts, wires }
}
export const next = (q: string, d: string, load: string) => (load === '1' ? d : q)
export const register = view<{ d: string; q: string; load: '0' | '1' }>({
  controls: (v) => [
    ...[...v.d].map((b, j) => ({ kind: 'tap' as const, key: `d${v.d.length - 1 - j}`, label: `D, place ${2 ** (v.d.length - 1 - j)}`, options: ['0', '1'], value: b })),
    { kind: 'tap', key: 'load', label: 'load', options: ['0', '1'], value: v.load }, { kind: 'tap', key: 'q', label: 'what it holds', options: [v.q, v.d], value: v.q },
  ],
  problems: (v) => (v.d.length === v.q.length && v.d.length <= 4 && /^[01]+$/.test(v.d + v.q) ? [] : ['d and q have the same number of bits, at most 4']),
  make: (v, input) => {
    const n = v.d.length
    const D = Array.from({ length: n }, (_, j) => input[`d${n - 1 - j}`] ?? v.d[j]).join('')
    const q = input.q ?? v.q
    const load = input.load ?? v.load
    const after = next(q, D, load)
    const bit = (w: string, i: number) => w[n - 1 - i]
    const wide = REG(n)
    const taps: BoardPanel['taps'] = {
      load: { set: { key: 'load', value: load === '1' ? '0' : '1' }, label: `load is ${load}. Tap to change it.` },
      tick: { set: { key: 'q', value: after }, label: 'Let the clock tick once' },
      ...Object.fromEntries(Array.from({ length: n }, (_, i) => [`d${i}`, { set: { key: `d${i}`, value: bit(D, i) === '1' ? '0' : '1' }, label: `D at place ${2 ** i} is ${bit(D, i)}. Tap to change it.` }])),
    }
    const c = computer('A register')
    const each = <T,>(f: (i: number) => [string, T][]) => Object.fromEntries(Array.from({ length: n }, (_, i) => f(i)).flat()) as Record<string, T>
    const board = (held: string, tick: B, tones: Record<string, Tone>): BoardPanel => ({
      id: 'reg', kind: 'board', wide, taps, tones,
      values: { load, ...each((i) => [[`d${i}`, bit(D, i)], [`b${i}`, bit(held, i)], [`q${i}`, bit(held, i)]]) },
      bits: { l: Number(load) as B, t: tick, ...each((i) => [[`wd${i}`, Number(bit(D, i)) as B], [`wq${i}`, Number(bit(held, i)) as B], ...(i ? ([[`l${i}`, Number(load)], [`t${i}`, tick]] as [string, B][]) : [])]) },
    })
    const num = (w: string) => parseInt(w, 2)
    c.step(`It holds ${q}, the number ${num(q)}`, `At the top stands ${D}, the number ${num(D)}. The cells do not care: as long as the clock does not tick, Q stays.`, [board(q, 0, {})])
    c.step(load === '1' ? 'load = 1: the cells will take D' : 'load = 0: the cells will keep Q', load === '1' ? 'One wire tells all cells at once. At the next tick each of them takes the bit above it.' : 'One wire tells all cells at once. At the next tick each of them takes its own bit once more, so nothing changes.', [board(q, 0, { load: 'now' })])
    c.step(`Tick: now it holds ${num(after)}`, load === '1' ? 'All cells take their bit at the same edge. The old word is gone.' : 'The clock ticks all the time, whether we need it or not. With load = 0 the word survives it.', [board(after, 1, { tick: 'now' })], { result: `Q = ${after}` })
    return c.done()
  },
})

/** The same register over several cycles: a word on D in every cycle, and load as a string of bits. */
export const words = view<{ d: string[]; first: string; tries: string[] }>({
  controls: (v) => [{ kind: 'text', key: 'load', label: 'Your own load', tries: v.tries, max: 6 }],
  make: (v, input) => {
    const n = v.d.length
    const load = (input.load ?? v.tries[0]).replace(/\s/g, '')
    if (!new RegExp(`^[01]{${n}}$`).test(load)) throw new Error(`Write ${n} bits, one for each edge.`)
    const held: string[] = []
    v.d.forEach((w, k) => held.push(next(held[k - 1] ?? v.first, w, load[k])))
    const c = computer('A register over time')
    const early = <T,>(xs: T[]) => xs.map((x, i): [number, T] => [Math.max(0, i - EARLY), x])
    v.d.forEach((w, k) => {
      const old = held[k - 1] ?? v.first
      c.step(load[k] === '1' ? `Edge ${k + 1}: it takes ${w}` : `Edge ${k + 1}: it keeps ${old}`, load[k] === '1' ? `load is 1, so the word that stands on D at this edge goes in. ${old} is gone.` : `load is 0. On D stands ${w}, but the register does not listen.`, [{
        id: 'w', kind: 'wave', span: n, now: k + 1, marks: [{ id: 'e', at: k, label: 'rising edge', tone: 'now' }],
        signals: [{ id: 'c', name: 'clock', kind: 'clock' }, { id: 'd', name: 'D', kind: 'bus', points: early(v.d) }, { id: 'l', name: 'load', kind: 'bit', points: early([...load]) }, { id: 'q', name: 'Q', kind: 'bus', points: held.map((x, i): [number, string] => [i ? i + 0.04 : 0, x]), tone: 'now' }],
      }], k === n - 1 ? { result: `Q: ${held.join(', ')}` } : {})
    })
    return c.done()
  },
})

/** Two registers, each wired to the other's input: both take the old word of the other at the same edge. */
export const swap = view<{ a: string; b: string; edges: number }>({
  make: (v) => {
    const c = computer('Two registers that exchange their words')
    const at = (k: number) => (k % 2 ? [v.b, v.a] : [v.a, v.b])
    const row = (j: number) => Array.from({ length: v.edges + 1 }, (_, k): [number, string] => [k ? k + 0.04 : 0, at(k)[j]])
    c.step(`A holds ${v.a}, B holds ${v.b}`, 'The output of B is wired to the input of A, and the output of A to the input of B. Both have load = 1.', [{ id: 'w', kind: 'wave', span: v.edges + 1, now: 1, signals: [{ id: 'c', name: 'clock', kind: 'clock' }, { id: 'a', name: 'A', kind: 'bus', points: row(0), tone: 'now' }, { id: 'b', name: 'B', kind: 'bus', points: row(1) }] }])
    for (let k = 1; k <= v.edges; k++) c.step(`Edge ${k}: A = ${at(k)[0]}, B = ${at(k)[1]}`, `At the edge ${at(k - 1)[1]} stood before A and ${at(k - 1)[0]} before B. Both looked at the same moment, so neither saw the new word of the other.`, [{ id: 'w', kind: 'wave', span: v.edges + 1, now: k + 1, marks: [{ id: 'e', at: k, label: 'rising edge', tone: 'now' }], signals: [{ id: 'c', name: 'clock', kind: 'clock' }, { id: 'a', name: 'A', kind: 'bus', points: row(0), tone: 'now' }, { id: 'b', name: 'B', kind: 'bus', points: row(1) }] }], k === v.edges ? { result: 'Exchanged at every edge, with no third register' } : {})
    return c.done()
  },
})
