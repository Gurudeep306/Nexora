/* The control unit: the equation of a signal, the controller made of gates, and the one made of a memory. */
import { view, type Views } from '../../compiler/view.ts'
import type { Panel, TablePanel } from '../../network/picture.ts'
import { computer, type BoardPanel, type BoardPart, type BoardWire, type Drawing, type Tone } from '../picture.ts'
import { ONE_BUS } from '../boards/bus.ts'
import { bars, choice, formula, number, part, plural, wire } from '../alu/common.ts'
import { FETCHED, bits, equation, instruction, stepsOf, tick, written, type Table, type Term } from '../rules/control.ts'
import { decode, type Op } from '../rules/n16.ts'
import { begin, lit, seenAfter, signals, type Start } from './path.ts'

/** The gates of one signal: an AND for each step that is not for all, and one OR behind them. */
function gates(terms: Term[], signal: string): Drawing {
  const h = 6.4
  const H = Math.max(1, terms.length) * h
  const parts: BoardPart[] = []
  const wires: BoardWire[] = []
  const box = terms.length > 1
  if (box) parts.push(part('or', 'box', [15.4, 0.4, 3.2, H - 0.8], { name: 'OR', hue: 'control' }))
  terms.forEach((t, i) => {
    const y = i * h
    const mid = y + 3
    if (t.all) {
      parts.push(part(`t${i}`, 'text', [0, mid - 0.9, 3, 1.8], { name: `T${t.step}` }))
      wires.push(wire(`o${i}`, [[3, mid], [box ? 15.4 : 20.6, mid]]))
      return
    }
    parts.push(part(`t${i}`, 'text', [0, y + 0.9, 3, 1.8], { name: `T${t.step}` }), part(`g${i}`, 'and', [8.6, y + 0.8, 5, 4.4], { hue: 'control' }))
    wires.push(wire(`a${i}`, [[3, y + 1.8], [8.6, y + 1.8]]))
    if (t.who.length > 1) {
      parts.push(part(`r${i}`, 'or', [4.6, y + 3, 3, 2.6], { hue: 'control' }), part(`w${i}`, 'text', [0, y + 3.4, 4.4, 1.8], { name: t.who.join(', ') }))
      wires.push(wire(`b${i}`, [[7.6, y + 4.3], [8.6, y + 4.3]]))
    } else {
      parts.push(part(`w${i}`, 'text', [0, y + 3.4, 4.4, 1.8], { name: t.who[0] }))
      wires.push(wire(`b${i}`, [[4.4, y + 4.3], [8.6, y + 4.3]]))
    }
    wires.push(wire(`o${i}`, [[13.6, mid], [box ? 15.4 : 20.6, mid]]))
  })
  parts.push(part('lamp', 'lamp', [20.6, (box ? H / 2 : 3) - 1.4, 2.8, 2.8]), part('name', 'text', [15.8, (box ? H / 2 : 3) + 2, 8, 1.8], { name: signal }))
  if (box) wires.push(wire('out', [[18.6, H / 2], [20.6, H / 2]]))
  return { cols: 23.8, rows: Math.max(H, 7), parts, wires }
}

const CONTROLLER: Drawing = {
  cols: 23.8, rows: 33,
  parts: [
    part('clk', 'clock', [0.4, 1, 5, 4], { name: 'Clock' }), part('count', 'box', [12, 0.8, 11.4, 4.4], { name: 'Step counter', hue: 'control' }),
    part('ir', 'box', [0.4, 8.6, 9.6, 4.4], { name: 'IR', hue: 'register' }), part('dt', 'box', [12, 8.6, 11.4, 4.4], { name: 'Step decoder', hue: 'control' }),
    part('di', 'box', [0.4, 16, 9.6, 4.4], { name: 'Decoder', hue: 'control' }), part('flag', 'box', [12, 16, 5.4, 4.4], { name: 'Zero', hue: 'register' }),
    part('gates', 'box', [0.4, 24, 23, 4.4], { name: 'Gates: AND and OR', hue: 'control' }),
    part('sig', 'text', [2, 31, 19, 1.8], { name: 'control signals' }),
  ],
  wires: [
    wire('clk-count', [[5.4, 3], [12, 3]], { arrow: 'end' }), wire('count-dt', [[17.7, 5.2], [17.7, 8.6]], { arrow: 'end' }), wire('ir-di', [[5.2, 13], [5.2, 16]], { arrow: 'end' }),
    wire('di-g', [[5.2, 20.4], [5.2, 24]], { arrow: 'end', bus: true }), wire('flag-g', [[14.7, 20.4], [14.7, 24]], { arrow: 'end' }), wire('dt-g', [[20.6, 13], [20.6, 24]], { arrow: 'end', bus: true }),
    ...[3, 7, 11.9, 16.8, 20.8].map((x, i) => wire(`s${i}`, [[x, 28.4], [x, 30.8]], { arrow: 'end' })),
    wire('end', [[23.4, 26.2], [23.7, 26.2], [23.7, 6.9], [21, 6.9], [21, 5.2]], { arrow: 'end' }),
  ],
}
const INSTR: Op[] = ['ADD', 'LOAD', 'STORE', 'BEQ', 'JUMP']

/** The microprogram of N16 on one bus: the fetch, then one routine after another. */
export function microprogram(ops: Op[]): { words: { on: string[]; next: string }[]; start: Record<string, number> } {
  const words = stepsOf(ops[0]).slice(0, FETCHED).map((on, k) => ({ on, next: k === FETCHED - 1 ? 'by op' : String(k + 1) }))
  const start: Record<string, number> = {}
  for (const op of ops) {
    const own = stepsOf(op).slice(FETCHED)
    start[op] = words.length
    own.forEach((on, k) => words.push({ on: on.filter((x) => x !== 'End'), next: k === own.length - 1 ? '0' : String(start[op] + k + 1) }))
  }
  return { words, start }
}

export const unit: Views = {
  /** A row of the table becomes a circuit. */
  equation: view<{ table: Table; signals: string[]; start?: string; head?: string; ask?: string }>({
    controls: (d) => (d.signals.length > 1 ? [choice('s', d.ask ?? 'Signal', d.signals.map((s): [string, string] => [s, s]), d.start)] : []),
    make: (d, input) => {
      const s = input.s ?? d.signals[0]
      const names = Object.keys(d.table)
      const n = Math.max(...names.map((i) => d.table[i].length))
      const terms = equation(d.table, s)
      const drawing = gates(terms, s)
      const c = computer(`When is ${s} on?`)
      const mark = (i: string, j: number, k: number): Tone | undefined => (!d.table[i][j]?.includes(s) ? undefined : k >= terms.length ? 'seen' : k < 0 || terms[k].step === j + 1 ? 'now' : undefined)
      const says = (i: string, j: number, only: boolean) => (only ? (d.table[i][j]?.includes(s) ? s : '') : (d.table[i][j] ?? []).join(', '))
      const turns = Array.from({ length: n }, (_, j) => j)
      // Many steps go down, so that the table stays narrow enough for a phone.
      const t = (k: number, only = false): TablePanel => (n > 4
        ? { id: 't', kind: 'table', beside: true, cols: [d.head ?? '', ...names], rows: turns.map((j) => ({ id: `t${j}`, cells: [`T${j + 1}`, ...names.map((i) => says(i, j, only))], tones: [undefined, ...names.map((i) => mark(i, j, k))] })) }
        : { id: 't', kind: 'table', beside: true, cols: [d.head ?? '', ...turns.map((j) => `T${j + 1}`)], rows: names.map((i) => ({ id: i, cells: [i, ...turns.map((j) => says(i, j, only))], tones: [undefined, ...turns.map((j) => mark(i, j, k))] })) })
      const all = [...drawing.parts, ...drawing.wires].map((x) => x.id)
      const p = (k: number): BoardPanel => ({ id: 'b', kind: 'board', wide: drawing, hide: k >= terms.length ? [] : all.filter((x) => { const m = /^[a-z](\d+)$/.exec(x); return m ? Number(m[1]) > k : true }), tones: k < terms.length ? { ...(terms[k].all ? {} : { [`g${k}`]: 'now' as Tone }), [`o${k}`]: 'now' } : terms.length > 1 ? { out: 'now', or: 'seen' } : { o0: 'now' } })
      c.step(`Mark every place with ${s}`, 'All other signals do not matter now. Each has an equation of its own.', [t(-1)])
      terms.forEach((x, k) => c.step(`T${x.step}: ${x.all ? 'on for all of them' : x.who.join(' and ')}`, x.all ? `In this step ${s} is on whatever row we are in. So the step alone is enough: no row in the term.` : `${s} is on in this step only for ${x.who.join(' and ')}. So the step and the row must both be right: an AND${x.who.length > 1 ? ', with an OR for the rows' : ''}.`, [p(k), t(k)]))
      c.step('Join the terms with OR', `Any one of them switches ${s} on.`, [p(terms.length), t(terms.length, true)], { result: `${s} = ${written(terms)}` })
      return c.done()
    },
  }),
  /** The controller made of gates, clock by clock. */
  hardwired: view<{ start?: string }>({
    controls: (d) => [choice('op', 'Instruction', INSTR.map((o): [string, string] => [o, o]), d.start ?? 'ADD')],
    make: (_, input) => {
      const op = input.op as Op
      const line = { ADD: 'ADD R3, R1, R2', LOAD: 'LOAD R3, 5', STORE: 'STORE R3, 5', BEQ: 'BEQ R1, R1, 2', JUMP: 'JUMP 9' }[op as 'ADD']
      const run = instruction(begin({ line }))
      const c = computer(`The controller and ${op}`)
      const table = (k: number): TablePanel => ({ id: 't', kind: 'table', beside: true, cols: ['T', 'Signals that are on'], rows: run.map((r, j) => ({ id: `t${j}`, cells: [`T${j + 1}`, j <= k ? signals(r.on) : ''], tone: j === k ? 'now' : undefined })) })
      run.forEach((r, k) => {
        const end = r.end
        const b: BoardPanel = { id: 'b', kind: 'board', wide: CONTROLLER, values: { count: String(k + 1), dt: `T${k + 1}`, ir: k >= 2 ? op : 'old', di: k >= 3 ? op : '', flag: String(Number(r.after.zero)), gates: plural(r.on.length, 'signal') }, tones: { 'clk-count': 'seen', 'count-dt': 'now', 'dt-g': 'now', ...(k >= 3 ? { 'di-g': 'now' as Tone } : {}), ...(r.on.some((x) => /^End[NZ]/.test(x)) ? { 'flag-g': 'now' as Tone } : {}), gates: 'now', ...(end ? { end: 'now' as Tone } : {}) }, tokens: [{ id: 'c', name: `T${k + 1}`, via: ['dt-g'] }, ...(k >= 3 ? [{ id: 'i', name: op, via: ['di-g'] }] : [])] }
        c.step(`T${k + 1}: ${r.on.length} signals`, k === 0 ? 'The counter stands at 1. The gates see T1 and switch on what every instruction needs first.' : k < FETCHED ? 'The fetch is the same for all. The decoder of the instruction is not asked.' : end ? 'The signal End goes back to the counter. The next step is T1 again, with a new instruction.' : 'Now the gates see two things: which step it is, and which instruction.', [b, table(k)], end ? { result: `${op}: ${plural(run.length, 'step')}` } : {})
      })
      return c.done()
    },
  }),
  /** The controller made of a memory. The reader can change the program in it. */
  micro: view<Start & { op: Op; tries: { name: string; lines: string[] }[]; board?: false }>({
    controls: (d) => [{ kind: 'lines', key: 'm', label: `Microprogram of ${d.op}, from address 3`, tries: d.tries, max: 6 }],
    make: (d, input) => {
      const own = input.m.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => l.split(/[\s,]+/))
      if (!own.length) throw new Error('Write at least one microinstruction.')
      const KNOWN = new Set(['PCout', 'MDRout', 'Zout', 'RAout', 'RBout', 'RDout', 'IMMout', 'PCin', 'MARin', 'MDRin', 'IRin', 'RDin', 'Yin', 'Zin', 'Select1', 'SelectY', 'Add', 'Sub', 'And', 'Or', 'Slt', 'Read', 'Write', 'WMFC'])
      for (const l of own) for (const x of l) if (!KNOWN.has(x)) throw new Error(`There is no signal “${x}”. Try RAout, RBout, Zout, Yin, Zin, RDin, SelectY, Add, Sub, And or Or.`)
      const words = [...stepsOf(d.op).slice(0, FETCHED), ...own]
      const next = (k: number) => (k === FETCHED - 1 ? 'by op' : k === words.length - 1 ? '0' : String(k + 1))
      const c = computer('The micro PC at work')
      const table = (k: number, bad = false): TablePanel => ({ id: 't', kind: 'table', beside: true, cols: ['Address', 'Signals', 'Next'], rows: words.map((w, j) => ({ id: `t${j}`, cells: [String(j), signals(w), next(j)], tone: j === k ? (bad ? 'bad' : 'now') : undefined })) })
      let s = begin(d)
      const ran: ReturnType<typeof tick>[] = []
      const values = (): Record<string, string> => ({ PC: String(s.pc), IR: ran.some((r) => r.sinks.includes('IR')) ? decode(s.ir).op : '', ...Object.fromEntries(([['MAR', s.mar], ['MDR', s.mdr > 4095 ? 'instr.' : s.mdr], ['Y', s.y], ['Z', s.z]] as const).filter(([k]) => seenAfter(ran).has(k)).map(([k, v]) => [k, String(v)])), ...Object.fromEntries([1, 2, 3, 4].map((i) => [`r${i}`, String(s.regs[i] > 32767 ? `−${65536 - s.regs[i]}` : s.regs[i])])), mem: s.busy ? (s.busy === 'read' ? 'reads' : 'writes') : '' })
      const bd = (more: Partial<BoardPanel>): BoardPanel => ({ id: 'b', kind: 'board', wide: ONE_BUS, values: values(), ...more })
      for (const [k, on] of words.entries()) {
        let r
        try { r = tick(s, on) } catch (e) {
          c.step(`Address ${k} cannot work`, (e as Error).message, [bd({}), table(k, true)], { result: 'Change the microprogram' })
          return c.done()
        }
        ran.push(r)
        s = r.after
        const last = k === words.length - 1
        c.step(`Micro PC = ${k}`, k === FETCHED - 1 ? `The instruction has arrived. Its opcode says where to go on: the routine of ${d.op} begins at 3.` : last ? 'The next address is 0. There the fetch of the next instruction begins.' : k === 0 ? 'The word at address 0 is read from the control memory. Each of its bits is one signal.' : `The word says itself which one comes next: ${next(k)}.`, [bd(lit(r, 1)), table(k)], last ? { result: `R${decode(s.ir).rd} = ${values()[`r${decode(s.ir).rd}` ]}` } : {})
      }
      return c.done()
    },
  }),
  /** Width and depth of the control memory. */
  size: view<{ instructions: number; steps: number; signals: number; conditions: number; fixed?: boolean }>({
    controls: (d) => (d.fixed ? [] : [number('i', 'Instructions', 1, 300, d.instructions, 10), number('t', 'Steps for each', 2, 12, d.steps), number('s', 'Signals', 5, 200, d.signals, 5), number('c', 'Conditions', 0, 32, d.conditions, 4)]),
    make: (d, input) => {
      const [i, t, s, f] = [Number(input.i ?? d.instructions), Number(input.t ?? d.steps), Number(input.s ?? d.signals), Number(input.c ?? d.conditions)]
      const words = i * t
      const [addr, sel] = [bits(words), bits(f)]
      const width = s + addr + sel
      const max = Math.ceil((width + 1) / 10) * 10
      const p = (k: number, tex?: string): Panel[] => [
        bars('l', max, [0, 1, 2, 3, 4, 5].map((x) => (x * max) / 5), [{ id: 'w', name: 'One word', bars: [...(k > 0 ? [{ id: 's', from: 0, to: s, label: `signals ${s}`, tag: String(s), tone: k === 1 ? 'now' as Tone : undefined }] : []), ...(k > 2 && sel ? [{ id: 'c', from: s, to: s + sel, label: `condition ${sel}`, tag: sel / max < 0.06 ? '' : String(sel), tone: 'seen' as Tone }] : []), ...(k > 1 ? [{ id: 'n', from: s + (k > 2 ? sel : 0), to: s + (k > 2 ? sel : 0) + addr, label: `next address ${addr}`, tag: addr / max < 0.06 ? '' : String(addr), tone: k === 2 ? 'now' as Tone : undefined }] : [])] }], { title: 'Bits' }),
        ...(tex ? [formula(tex)] : []),
      ]
      const c = computer('The size of the control memory')
      c.step(`${words} microinstructions`, `${i} instructions with ${t} steps each. Every step is one word in the control memory.`, p(0, String.raw`${i} \times ${t} = \now{${words}}\ \text{words}`))
      c.step(`${s} bits for the signals`, 'One bit for each signal. A 1 means: on in this step.', p(1, String.raw`\text{signals} = \now{${s}}`))
      c.step(`${addr} bits for the next address`, `The address must reach every word: 2 to the power ${addr} is ${2 ** addr}, enough for ${words}.${addr ? ` With ${addr - 1} bits it would be ${2 ** (addr - 1)}, too few.` : ''}`, p(2, String.raw`\lceil \log_2 ${words} \rceil = \now{${addr}}`))
      c.step(sel ? `${sel} bits choose a condition` : 'No condition to choose', sel ? `${f} status bits stand at a multiplexer. Its choosing wires come from the word, and the chosen bit decides whether to jump.` : 'Without conditions there is no such field.', p(3, String.raw`${s} + ${sel} + ${addr} = \now{${width}}\ \text{bits}`), { result: `${words} words of ${width} bits, at least` })
      return c.done()
    },
  }),
  /** The same step through gates and through a memory. */
  race: view<{ gate: number; levels: number; memory: number; decoder: number }>({
    controls: (d) => [number('m', 'Control memory', 1, 20, d.memory), number('g', 'One gate', 1, 3, d.gate)],
    make: (d, input) => {
      const [g, m] = [Number(input.g), Number(input.m)]
      const [a, h, v] = [g * d.levels, m, m + d.decoder * g]
      const max = Math.ceil(Math.max(a, v, 10) / 5) * 5
      const p = (k: number): Panel[] => [bars('l', max, [0, 1, 2, 3, 4, 5].map((x) => (x * max) / 5), [
        { id: 'a', name: 'Gates', bars: k > 0 ? [{ id: 'a', from: 0, to: a, label: `${a} ns`, tone: k === 1 ? 'now' : undefined }] : [] },
        { id: 'h', name: 'Wide word', bars: k > 1 ? [{ id: 'h', from: 0, to: h, label: `read ${m} ns`, tag: String(m), tone: k === 2 ? 'now' : undefined }] : [] },
        { id: 'v', name: 'Coded word', bars: k > 2 ? [{ id: 'v', from: 0, to: h, label: `read ${m} ns`, tag: String(m) }, { id: 'd', from: h, to: v, label: `decode ${v - h} ns`, tag: String(v - h), tone: 'now' }] : [] },
      ])]
      const c = computer('How soon are the signals there?')
      c.step(`Gates: ${a} ns`, `The step and the instruction go through ${d.levels} gates one after another. Then all signals are right.`, p(1))
      c.step(`A wide word: ${h} ns`, 'The control memory has to be read in every step. Its bits are the signals themselves.', p(2))
      c.step(`A coded word: ${v} ns`, `It has to be read too, and then its codes go through a decoder of ${d.decoder} gates.`, p(3), { result: a <= h ? 'Fastest first: gates, wide words, coded words' : 'With so fast a memory and such slow gates the order turns round' })
      return c.done()
    },
  }),
}
