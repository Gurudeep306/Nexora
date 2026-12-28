/* What the instruction set promises, and one statement on several kinds of machine. */
import { view, type Control } from '../../compiler/view.ts'
import type { LinePanel, TablePanel, Tone } from '../../network/picture.ts'
import { computer, type BoardPanel, type Drawing, type NetLesson, type Token } from '../picture.ts'
import { compile, dataTrips, execute, namesIn, parse, type Ran, type Style } from '../rules/addresses.ts'
import { assemble, run, text } from '../rules/n16.ts'
import { plural, table, withWires } from './common.ts'

/* ------------------------------------------------ promise or construction */

/** A second machine: what is different in it. All else is as in the first one. */
interface Built { regs?: number; without?: string; swap?: [string, string]; ns?: number; trip?: number; cache?: string; pipeline?: number }
interface Changes { program: string[]; changes: { name: string; of: string; was: string; now: string; built: Built }[] }

/** Runs the same words on a machine that is built differently. The first thing it cannot do, or does otherwise, ends the comparison. */
export function compare(lines: string[], b: Built) {
  const steps = run(assemble(lines.join('\n')), 60)
  const rows: { what: string; ok: boolean; why: string }[] = []
  for (const { instr: i } of steps) {
    const high = Math.max(i.rd, i.ra, i.rb)
    if (b.regs && high >= b.regs) return { rows: [...rows, { what: text(i), ok: false, why: `It names R${high}, but this machine has only R0 to R${b.regs - 1}.` }], right: false, a: 0, b: 0 }
    if (b.without === i.op) return { rows: [...rows, { what: text(i), ok: false, why: `This machine has no ${i.op}. It stops at the unknown opcode.` }], right: false, a: 0, b: 0 }
    const other = b.swap?.includes(i.op) ? b.swap.find((x) => x !== i.op) : undefined
    if (other) return { rows: [...rows, { what: text(i), ok: false, why: `Here the same bits mean ${other}. It runs, and gives a wrong result.` }], right: false, a: 0, b: 0 }
    rows.push({ what: text(i), ok: true, why: '' })
  }
  // Every instruction takes one clock inside, and its trips to memory.
  const time = (ns: number, trip: number) => steps.reduce((t, s) => t + ns + (s.data ? 2 : 1) * trip, 0)
  return { rows, right: true, a: time(1, 10), b: time(b.ns ?? 1, b.trip ?? 10) }
}

export const promise = view<Changes>({
  controls: (d) => [{ kind: 'choice', key: 'c', label: 'What is different in machine B', options: d.changes.map((c, i): [string, string] => [String(i), c.name]) }],
  make: (d, input) => {
    const x = d.changes[Number(input.c)]
    const r = compare(d.program, x.built)
    const c = computer('One program, two machines')
    const specs = (tone?: Tone): TablePanel => table(['', 'Machine A', 'Machine B'], [{ id: 'spec', cells: [x.of, x.was, x.now], tones: [undefined, undefined, tone] }], 'spec')
    const code = (n: number): TablePanel => table(['The same program', 'on A', 'on B'], r.rows.map((row, i) => ({
      id: `i${i}`, cells: [row.what, i < n ? 'runs' : '', i < n ? (row.ok ? 'runs' : 'fails') : ''],
      tones: [undefined, undefined, i < n ? (row.ok ? (i === n - 1 ? 'now' : 'done') : 'bad') : undefined],
    })), 'code')
    c.step(`Machine B: ${x.of}, ${x.now}`, 'The program was compiled for machine A, and nobody has touched it since. We carry the same bits to machine B.', [specs('now'), code(0)])
    r.rows.forEach((row, i) => {
      if (row.ok && i && i < r.rows.length - 1 && r.rows.length > 5) return
      c.step(row.ok ? `${row.what} runs on both` : `${row.what} fails on B`, row.ok ? 'Machine B knows this opcode and has these registers. How it does the work inside, the program cannot see.' : row.why, [specs(), code(i + 1)])
    })
    if (r.right) c.step(`${x.of}: construction`, `The result is the same, so the program never notices. Only the time may change: here ${r.a} ns on A and ${r.b} ns on B. This belongs to the way the machine is built.`, [specs('done'), code(r.rows.length)], { result: 'Not part of the instruction set' })
    else c.step(`${x.of}: a promise`, 'Programs rely on it. Whoever changes it must compile every program again. This is what “part of the instruction set” means.', [specs('bad'), code(r.rows.length)], { result: 'Part of the instruction set' })
    return c.done()
  },
})

/** The reader sorts cards; a wrong one is shown on the two machines. */
interface Sort { program: string[]; cards: { name: string; built: Built }[] }
const SIDES = ['a promise', 'construction']
export const sort = view<Sort>({
  task: (d) => {
    const right = d.cards.map((k) => (compare(d.program, k.built).right ? SIDES[1] : SIDES[0]))
    return {
      ask: 'If this changes, must old programs be compiled again? Then it is a promise. If not, it is construction.',
      gaps: d.cards.map((k, i) => ({ key: `c${i}`, label: k.name, options: SIDES })),
      answer: Object.fromEntries(right.map((r, i) => [`c${i}`, r])),
      check: (given) => {
        const bad = right.findIndex((r, i) => given[`c${i}`] !== r)
        if (bad < 0) return { ok: true, say: 'All right. A promise is what the bits of a program rely on; the rest may change from year to year.' }
        const k = d.cards[bad]
        const { rows } = compare(d.program, k.built)
        return { ok: false, say: right[bad] === SIDES[0] ? `${k.name}: look at ${rows.at(-1)!.what}. ${rows.at(-1)!.why}` : `${k.name}: the same program still gives the same result, only the time may differ. So it is construction.` }
      },
    }
  },
})

/* ------------------------------------------------- one statement, many machines */

const STYLES: Record<Style, string> = { 3: 'three addresses', 2: 'two addresses', 1: 'one address', 0: 'no address', ls: 'load-store' }
const INSIDE: Record<Style, string> = { 3: 'Registers', 2: 'Registers', 1: 'Accumulator', 0: 'Stack', ls: 'Registers' }

/** Memory with its names at the left, what the machine keeps inside in the middle, the ALU at the right. */
function drawing(names: string[], slots: string[], style: Style, narrow: boolean): Drawing {
  const row = 3.1
  const high = Math.max(names.length, slots.length, 3) * row + 3.2
  const [mw, iw, gap] = narrow ? [8.2, 7.6, 0] : [13, 13, 8]
  const ix = narrow ? 0.2 : mw + gap
  const iy = narrow ? names.length * row + 7 : 0.2
  const mid = iy + (narrow ? 2 : high / 2)
  const alu: [number, number, number, number] = narrow ? [15.4, iy + 1, 6, 9] : [ix + iw + gap, high / 2 - 5, 6, 10]
  const ih = slots.length * row + 3
  const mh = names.length * row + 3
  const parts: Drawing['parts'] = [
    { id: 'mem', shape: 'group', name: 'Memory', hue: 'memory', at: narrow ? [0.2, 0.2, 23.2, mh] : [0.2, 0.2, mw, high] },
    { id: 'in', shape: 'group', name: INSIDE[style], hue: 'register', at: [ix, iy, narrow ? 10.6 : iw, narrow ? Math.max(ih, 11) : high] },
    { id: 'alu', shape: 'alu', name: 'ALU', hue: 'alu', at: alu },
    ...names.map((n, i) => ({ id: `m${n}`, shape: 'reg' as const, name: n, hue: 'memory' as const, at: [1, 2.5 + i * row, narrow ? 21.6 : mw - 1.6, 2.75] as [number, number, number, number] })),
    ...slots.map((n, i) => ({ id: `i${n}`, shape: 'reg' as const, name: n, hue: 'register' as const, at: [ix + 0.8, iy + 2.3 + i * row, narrow ? 9 : iw - 1.6, 2.75] as [number, number, number, number] })),
  ]
  const wires: Drawing['wires'] = narrow ? [
    { id: 'load', pts: [[5, mh + 0.2], [5, iy]], arrow: 'end', bus: true },
    { id: 'save', pts: [[5, iy], [5, mh + 0.2]], arrow: 'end', bus: true },
    { id: 'a', pts: [[10.8, iy + 3], [15.4, iy + 3]], arrow: 'end' },
    { id: 'b', pts: [[10.8, iy + 8], [15.4, iy + 8]], arrow: 'end' },
    { id: 'direct', pts: [[13.2, mh + 0.2], [13.2, iy + 3], [15.4, iy + 3]], arrow: 'end' },
    { id: 'direct2', pts: [[14.2, mh + 0.2], [14.2, iy + 8], [15.4, iy + 8]], arrow: 'end' },
    { id: 'out', pts: [[21.4, iy + 5.5], [22.8, iy + 5.5], [22.8, iy + Math.max(ih, 11) + 1.4], [5, iy + Math.max(ih, 11) + 1.4], [5, iy + Math.max(ih, 11)]], arrow: 'end' },
    { id: 'store', pts: [[21.4, iy + 5.5], [22.8, iy + 5.5], [22.8, mh + 0.2]], arrow: 'end' },
  ] : [
    { id: 'load', pts: [[mw + 0.2, mid], [ix, mid]], arrow: 'end', bus: true },
    { id: 'save', pts: [[ix, mid], [mw + 0.2, mid]], arrow: 'end', bus: true },
    { id: 'a', pts: [[ix + iw, alu[1] + 2], [alu[0], alu[1] + 2]], arrow: 'end' },
    { id: 'b', pts: [[ix + iw, alu[1] + 8], [alu[0], alu[1] + 8]], arrow: 'end' },
    { id: 'direct', pts: [[6, high + 0.2], [6, high + 2], [alu[0] - 4, high + 2], [alu[0] - 4, alu[1] + 2], [alu[0], alu[1] + 2]], arrow: 'end' },
    { id: 'direct2', pts: [[4, high + 0.2], [4, high + 3.4], [alu[0] - 2.6, high + 3.4], [alu[0] - 2.6, alu[1] + 8], [alu[0], alu[1] + 8]], arrow: 'end' },
    { id: 'out', pts: [[alu[0] + 6, alu[1] + 5], [alu[0] + 9, alu[1] + 5], [alu[0] + 9, high + 5], [ix + iw / 2, high + 5], [ix + iw / 2, high + 0.2]], arrow: 'end' },
    { id: 'store', pts: [[alu[0] + 6, alu[1] + 5], [alu[0] + 9, alu[1] + 5], [alu[0] + 9, high + 5], [2, high + 5], [2, high + 0.2]], arrow: 'end' },
  ]
  return narrow ? { cols: 23.6, rows: iy + Math.max(ih, 11) + 2, parts, wires } : { cols: alu[0] + 10, rows: high + 5.6, parts, wires }
}

interface Statement {
  tries: string[]
  /** The machines to choose from; the first is shown first. */
  machines: Style[]
  values: Record<string, number>
}

function perform(src: string, style: Style, values: Record<string, number>): NetLesson {
  const { to, tree } = parse(src)
  const used = namesIn(tree)
  const start = Object.fromEntries(used.map((n, i) => [n, values[n] ?? i + 2]))
  const inside = (code: ReturnType<typeof compile>) => new Set(code.flatMap((x) => x.args.filter((a) => /^R\d/.test(a)))).size
  const fresh = compile(src, style)
  const rs = execute(inside(fresh) > 5 ? compile(src, style, true) : fresh, style, start)
  const names = [...new Set([...used, ...rs.flatMap((r) => r.write ?? []), to])]
  const slots = [...new Set(rs.flatMap((r) => Object.keys(r.inside)))].sort()
  if (names.length > 7 || slots.length > 5) throw new Error('This statement is too long for the picture. Try one with at most five names.')
  if (rs.length > 12) throw new Error('This needs more than 12 instructions. Try a shorter statement.')
  // Three-address code that works on memory alone keeps nothing inside.
  const held = slots.length ? slots : ['R1']
  const direct = (r: Ran, which: 'a' | 'b') => style !== '0' && !(style === '1' && which === 'a') && r.reads.includes(style === '1' ? r.args[0] : r.args.at(which === 'a' ? -2 : -1)!)
  /** The wires that an instruction uses: two operands and a result, or one copy. */
  const ways = (r: Ran) => (r.alu ? [direct(r, 'a') ? 'direct' : 'a', direct(r, 'b') ? 'direct2' : 'b', r.write ? 'store' : 'out'] : [r.write ? 'save' : 'load'])
  // The board has the copper that this program needs, from the first step on.
  const copper = new Set(rs.flatMap(ways))
  const [wide, narrow] = [false, true].map((small) => withWires(drawing(names, held, style, small), copper))
  const c = computer(src)
  const code = (n: number): TablePanel => table(['Program', 'data trips'], rs.map((r, i) => ({ id: `c${i}`, cells: [r.text, i < n ? String(r.reads.length + (r.write ? 1 : 0)) : ''], tone: i === n - 1 ? 'now' : i < n ? 'seen' : undefined })), 'code')
  const board = (r: Ran | undefined, tones: Record<string, Tone>, tokens: Token[]): BoardPanel => {
    const mem = r?.mem ?? start
    const inside = r?.inside ?? {}
    return {
      id: 'machine', kind: 'board', wide, narrow, tones, tokens,
      values: { ...Object.fromEntries(names.map((n) => [`m${n}`, mem[n] === undefined ? '' : String(mem[n])])), ...Object.fromEntries(held.map((n) => [`i${n}`, inside[n] === undefined ? '' : String(inside[n])])), alu: r?.alu ? String(r.alu.out) : '' },
    }
  }
  c.step(`${src}, with ${STYLES[style]}`, { 3: 'An instruction names both numbers and the place for the result. So one instruction can do a whole step of the sum.', 2: 'An instruction names two places. The first one is also where the result goes, so its old value is lost.', 1: 'An instruction names one place. The other number and the result are always in one register, the accumulator.', 0: 'ADD names nothing. It takes the two numbers on top of a stack and leaves the result there. Only PUSH and POP carry an address.', ls: 'Only LOAD and STORE may touch memory. The ALU gets its numbers from registers and puts the result into a register.' }[style], [board(undefined, {}, []), code(0)])
  let old: Record<string, number> = {}
  rs.forEach((r, i) => {
    const tokens: Token[] = []
    const tones: Record<string, Tone> = Object.fromEntries(ways(r).map((w) => [w, 'now']))
    for (const n of new Set(r.reads)) tones[`m${n}`] = 'seen'
    const changed = Object.keys(r.inside).filter((k) => r.inside[k] !== old[k])
    const dest = r.write ? `m${r.write}` : `i${r.op === 'PUSH' || r.alu || /LOAD|MOV/.test(r.op) ? (style === '0' ? Object.keys(r.inside).at(-1)! : style === '1' ? 'AC' : r.args[0]) : (changed[0] ?? held[0])}`
    if (r.alu) {
      const [a, b, out] = ways(r)
      tokens.push({ id: 'a', name: String(r.alu.a), via: [a] }, { id: 'b', name: String(r.alu.b), via: [b] }, { id: 'r', name: String(r.alu.out), via: [out], tone: 'done' })
      tones.alu = 'seen'
    } else {
      const v = r.write ? r.mem[r.write] : r.inside[dest.slice(1)]
      tokens.push({ id: 'v', name: String(v), via: ways(r) })
    }
    tones[dest] = 'now'
    const trips = r.reads.length + (r.write ? 1 : 0)
    const why = r.alu ? `${r.alu.a} and ${r.alu.b} go into the ALU, and ${r.alu.out} comes out. ${trips ? `${r.reads.length ? `${r.reads.join(' and ')} had to be fetched from memory` : 'The result goes to memory'}${r.reads.length && r.write ? ', and the result goes back there' : ''}.` : 'Memory is not touched: everything was inside already.'}`
      : r.write ? `The result leaves the processor and stays in memory as ${r.write}.` : `A copy of ${r.reads[0]} comes in from memory${style === '0' ? ' and lies on top of the stack' : ''}. In memory it stays as it was.`
    c.step(r.text, why, [board(r, tones, tokens), code(i + 1)])
    old = r.inside
  })
  const n = dataTrips(rs)
  c.step(`${to} = ${rs.at(-1)!.mem[to]}`, `${plural(rs.length, 'instruction')} did it. The other machines reach the same result; they only divide the work differently.`, [board(rs.at(-1), { [`m${to}`]: 'done' }, []), code(rs.length)], { result: `${plural(rs.length, 'instruction')}, ${plural(n, 'data trip')}` })
  return c.done()
}

export const statement = view<Statement>({
  controls: (d) => [
    ...(d.machines.length > 1 ? [{ kind: 'choice', key: 'machine', label: 'Machine', options: d.machines.map((m): [string, string] => [m, STYLES[m]]) } satisfies Control] : []),
    { kind: 'text', key: 'src', label: 'Statement', tries: d.tries, max: 24 },
  ],
  make: (d, input) => perform(input.src, (input.machine ?? d.machines[0]) as Style, d.values),
})

/* --------------------------------------------------------- one big or four small */

interface Styles { uses: number; most: number }
/** Z1 = X + Y, Z2 = X + Y + 1, … : the same two numbers used again and again. */
export const risc = view<Styles>({
  controls: (d) => [{ kind: 'number', key: 'uses', label: 'Results made from X and Y', min: 1, max: d.most, value: d.uses }],
  make: (d, input) => {
    const n = Number(input.uses)
    const c = computer('One big instruction, or four small ones')
    const big = Array.from({ length: n }, (_, i) => ['X', 'Y', `Z${i + 1}`]).flat()
    const small = ['X', 'Y', ...Array.from({ length: n }, (_, i) => `Z${i + 1}`)]
    const max = 3 * d.most
    const bars = (names: string[], upTo: number): LinePanel['rows'][number]['bars'] => names.slice(0, upTo).map((t, i) => ({ id: `b${i}`, from: i, to: i + 1, label: t, tone: i === upTo - 1 ? 'now' : 'done' }))
    const line = (b: number, s: number): LinePanel => ({ id: 'trips', kind: 'line', max, ticks: Array.from({ length: max / 3 + 1 }, (_, i) => ({ at: i * 3, label: String(i * 3) })), rows: [{ id: 'big', name: 'Memory to memory: data trips', bars: bars(big, b) }, { id: 'small', name: 'Load-store: data trips', bars: bars(small, s) }] })
    // Memory to memory: 1 byte of opcode and three addresses of 4 bytes. Load-store: every instruction 4 bytes.
    const rows = (known: number): TablePanel => table(['', 'one big', 'small ones'], [
      { id: 'n', cells: ['instructions', known > 0 ? String(n) : '', known > 0 ? String(2 + 2 * n) : ''] },
      { id: 'b', cells: ['bytes of code', known > 1 ? String(13 * n) : '', known > 1 ? String(4 * (2 + 2 * n)) : ''] },
      { id: 't', cells: ['data trips', known > 2 ? String(3 * n) : '', known > 2 ? String(2 + n) : ''] },
    ])
    c.step('ADD Z1, X, Y does everything', 'One instruction fetches both numbers from memory, adds them and writes the result back. To the programmer it is one line. Inside, the machine still does it piece by piece.', [line(3, 0), rows(0)])
    c.step('The same as four small steps', 'LOAD R1, X. LOAD R2, Y. ADD R3, R1, R2. STORE Z1, R3. The same three crossings of the bus, but each instruction does one simple thing.', [line(3, 3), rows(1)])
    if (n > 1) c.step(`${n} results from the same X and Y`, 'The big instruction fetches X and Y again every time. On the load-store machine they are still in R1 and R2, so only the results travel.', [line(big.length, small.length), rows(1)])
    c.step('Which takes less room?', 'A big instruction carries three addresses: 1 + 3 × 4 = 13 bytes here. A small one is always 4 bytes, but there are more of them.', [line(big.length, small.length), rows(2)])
    c.step(n > 1 ? 'Registers save trips' : 'For one single result it is a draw', n > 1 ? 'This is why load-store machines have many registers. And with one length and one job per instruction, a simple wired control unit is enough.' : 'Three crossings either way. Add more results with + and watch what the registers are good for.', [line(big.length, small.length), rows(3)], { result: `${3 * n} data trips against ${2 + n}` })
    return c.done()
  },
})
