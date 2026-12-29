/* The data path of N16 at work: the steps of an instruction, steps in an order the reader chose, and the count on one, two and three buses. */
import { view, type Views } from '../../compiler/view.ts'
import type { Panel, TablePanel } from '../../network/picture.ts'
import { computer, type BoardPanel, type PipePanel, type Token, type Tone } from '../picture.ts'
import { ONE_BUS, THREE_BUS, fromAlu, oneWay, toAlu } from '../boards/bus.ts'
import { choice, plural } from '../alu/common.ts'
import { FETCHED, instruction, power, tick, type Buses, type Path, type Ran, type Steps } from '../rules/control.ts'
import { assemble, decode, signed, text } from '../rules/n16.ts'

const num = (v: number) => (signed(v) < 0 ? `−${-signed(v)}` : String(v))
/** Where a source or a sink stands on the board. */
const place = (r: string) => (r === 'RA' || r === 'RB' || r === 'RD' ? 'R' : r === 'IMM' ? 'IR' : r)
const DOES: Record<string, string> = { Add: 'adds', Sub: 'subtracts', And: 'does AND', Or: 'does OR', Slt: 'compares', Pass: 'lets it pass' }

export interface Start { line: string; regs?: Record<string, number>; mem?: Record<string, number>; at?: number }
/** The machine with one instruction in memory, and numbers in its registers. */
export function begin(d: Start): Path {
  const s = power(assemble(d.line))
  const at = d.at ?? 20
  Object.assign(s, { pc: at, mem: { [at]: s.mem[0], ...d.mem } })
  for (const [r, v] of Object.entries(d.regs ?? {})) s.regs[Number(r)] = v
  return s
}
const known = (s: Path, o: { ir?: boolean; seen?: Set<string> } = {}) => {
  const v: Record<string, string> = { PC: num(s.pc), IR: o.ir ? text(decode(s.ir)).split(' ')[0] : '' }
  for (const [k, x] of [['MAR', s.mar], ['MDR', s.mdr], ['Y', s.y], ['Z', s.z]] as const) if (o.seen?.has(k)) v[k] = k === 'MDR' && s.mdr > 4095 && s.mdr < 65000 ? 'instr.' : num(x)
  s.regs.forEach((x, i) => { if (i) v[`r${i}`] = num(x) })
  return v
}
/** What is lit and what travels in one step. */
export function lit(r: Ran, buses: Buses, i = decode(r.after.ir)): Pick<BoardPanel, 'tones' | 'tokens'> {
  const tones: Record<string, Tone> = {}
  const tokens: Token[] = []
  const light = (ids: string[], t: Tone) => { for (const w of ids) tones[w.replace(/^-(?=[a-z])/, '')] = t }
  const reg = (x: string) => (x === 'RA' ? `r${i.ra}` : x === 'RB' ? `r${i.rb}` : x === 'RD' ? `r${i.rd}` : place(x))
  const say = (r2: string, v: number) => (r2 === 'MDR' && r.sinks.includes('IR') ? 'instr.' : num(v))
  if (buses === 1) {
    const src = r.driver.bus
    if (src) {
      tones[reg(src)] = 'seen'
      const to = r.sinks.filter((s) => s !== 'Z').map(place)
      if (r.alu) to.push('ALU')
      to.forEach((t, k) => {
        const via = oneWay(place(src), t)
        light(via, 'now')
        tokens.push({ id: `t${k}`, name: say(src, r.carried.bus), via })
      })
    }
    if (r.alu) {
      light([r.on.includes('Select1') ? 'one-mux' : 'y-mux', 'mux-alu', 'alu-z'], 'seen')
      tokens.push({ id: 'z', name: num(r.alu.out), via: ['alu-z'] })
    }
  } else {
    for (const b of ['A', 'B'] as const) if (r.driver[b]) {
      const via = toAlu(b, place(r.driver[b]))
      tones[reg(r.driver[b])] = 'seen'
      light(via, 'seen')
      tokens.push({ id: b, name: say(r.driver[b], r.carried[b]), via })
    }
    r.sinks.forEach((t, k) => {
      const via = fromAlu(place(t))
      light(via, 'now')
      tokens.push({ id: `c${k}`, name: r.alu?.does === 'Pass' ? say(r.driver.B, r.carried.C) : num(r.carried.C), via })
    })
  }
  if (r.alu) tones.alu = 'now'
  if (r.on.includes('Read') || (r.on.includes('WMFC') && !r.on.includes('End'))) Object.assign(tones, { mem: 'now', 'mar-mem': 'seen' })
  if (r.moves.includes('MDR ← M[MAR]')) tones['mem-mdr'] = 'now'
  if (r.on.includes('Write') || r.moves.includes('M[MAR] ← MDR')) Object.assign(tones, { mem: 'now', 'mem-mdr': 'now' })
  return { tones, tokens }
}
/** Says in words what one step does. */
function why(r: Ran, k: number, last: boolean): string {
  const s: string[] = []
  const src = r.driver.bus ?? r.driver.B
  if (r.on.includes('Read')) s.push('Memory begins to read. That takes more than this step, and the bus is not needed for it.')
  else if (r.on.includes('WMFC') && r.moves.includes('MDR ← M[MAR]')) s.push('Memory answers, and the word is in MDR.')
  else if (r.on.includes('WMFC')) s.push('Memory has stored the word.')
  else if (r.on.includes('Write')) s.push('The number waits in MDR, and memory begins to write it.')
  if (r.sinks.includes('Y')) s.push('The ALU needs two numbers at once, and the bus brings one. So the first waits in Y.')
  else if (r.alu && r.alu.does !== 'Pass') s.push(r.driver.bus ? `${r.on.includes('Select1') ? 'With the same step the ALU adds 1' : `The second number comes over the bus, and the ALU ${DOES[r.alu.does]}`}. The result waits in Z, because the bus is taken.` : `Both numbers arrive together, and the ALU ${DOES[r.alu.does]}.${r.driver.C && r.sinks.length ? ' The result leaves over bus C in the same step.' : ''}`)
  else if (src === 'Z') s.push('Now the bus is free for the result.')
  if (r.on.includes('IncPC')) s.push('PC counts on by itself.')
  if (r.on.includes('EndNZ') || r.on.includes('EndZ')) s.push(r.end ? 'The test failed, so the instruction ends here.' : 'The test says: jump. So the target is worked out.')
  if (!s.length) s.push(k + 1 === FETCHED ? 'The instruction is in IR. Only from now on does the control unit know which one it is.' : 'One value goes over the bus.')
  if (last && !r.on.some((x) => x.startsWith('End') && x !== 'End')) s.push('This was the last step.')
  return s.join(' ')
}
export const seenAfter = (rs: Ran[]) => new Set(rs.flatMap((r) => [...r.sinks, ...(r.moves.includes('MDR ← M[MAR]') ? ['MDR'] : [])]))
export const signals = (on: string[]) => on.join(', ')

const board = (s: Path, buses: Buses, more: Partial<BoardPanel>, values: Record<string, string>): BoardPanel => {
  const d = buses === 1 ? ONE_BUS : THREE_BUS
  const has = new Set(d.parts.map((p) => p.id))
  return { id: 'b', kind: 'board', wide: d, ...more, values: Object.fromEntries(Object.entries({ ...values, mem: s.busy ? (s.busy === 'read' ? 'reads' : 'writes') : '' }).filter(([k]) => has.has(k))) }
}

export const paths: Views = {
  /** One instruction on one bus or on three. */
  bus: view<{ tries: (Start & { name: string })[]; buses?: Buses; both?: boolean }>({
    controls: (d) => [
      ...(d.tries.length > 1 ? [choice('i', 'Instruction', d.tries.map((t, k): [string, string] => [String(k), t.name]))] : []),
      ...(d.both ? [choice('n', 'Data path', [['1', 'one bus'], ['3', 'three buses']], String(d.buses ?? 1))] : []),
    ],
    make: (d, input) => {
      const t = d.tries[Number(input.i ?? 0)]
      const buses = Number(input.n ?? d.buses ?? 1) as Buses
      const s = begin(t)
      const run = instruction(s, buses)
      const c = computer(t.line)
      const table = (k: number): TablePanel => ({ id: 't', kind: 'table', beside: true, cols: ['T', 'Signals that are on', 'Moves'], rows: run.map((r, j) => ({ id: `t${j}`, cells: [String(j + 1), j <= k ? signals(r.on) : '', j <= k ? r.moves.join('; ') : ''], tone: j === k ? 'now' : undefined })) })
      run.forEach((r, k) => c.step(`T${k + 1}: ${r.moves.join(', ') || 'only a test'}`, why(r, k, k === run.length - 1), [board(r.after, buses, lit(r, buses, decode(k < 2 ? 0 : r.after.ir)), known(r.after, { ir: k >= 2, seen: seenAfter(run.slice(0, k + 1)) })), table(k)], k === run.length - 1 ? { result: `${t.line} took ${plural(run.length, 'step')}` } : {}))
      return c.done()
    },
  }),
  /** The same steps in an order the reader writes. The machine says where it goes wrong. */
  order: view<Start & { steps: string[]; tries: string[]; want: string; right: string }>({
    controls: (d) => [{ kind: 'text', key: 'order', label: 'Your order', tries: d.tries, max: 20 }],
    make: (d, input) => {
      const order = input.order.trim().split(/[\s,]+/).map(Number)
      if (order.length !== d.steps.length || new Set(order).size !== order.length || order.some((x) => !(x >= 1 && x <= d.steps.length))) throw new Error(`Write the numbers 1 to ${d.steps.length} once each, in the order you want: ${d.tries[0]}.`)
      const lines: Steps = d.steps.map((x) => x.split(/[\s,]+/))
      const c = computer('Your order')
      let s = begin(d)
      const table = (k: number, bad: boolean): TablePanel => ({ id: 't', kind: 'table', beside: true, cols: ['Step', 'Signals'], rows: d.steps.map((x, j) => ({ id: `t${j}`, cells: [String(j + 1), x], tone: order[k] === j + 1 ? (bad ? 'bad' : 'now') : k >= 0 && order.slice(0, k).includes(j + 1) ? 'seen' : undefined })) })
      const ran: Ran[] = []
      const values = (x: Path) => known(x, { ir: ran.some((r) => r.sinks.includes('IR')), seen: seenAfter(ran) })
      c.step('The steps, not yet in order', `Each line is one step of the clock. The order to try is ${order.join(', ')}.`, [board(s, 1, {}, known(s)), table(-1, false)])
      for (const [k, n] of order.entries()) {
        let r: Ran
        try {
          const on = lines[n - 1]
          if (on.some((x) => /^R[ABD]/.test(x) || x === 'IMMout') && !ran.some((x) => x.sinks.includes('IR'))) throw new Error('The instruction has not been fetched yet. Nobody knows which registers are meant.')
          const stale = on.includes('SelectY') && !ran.some((x) => x.sinks.includes('Y')) ? 'Y' : on.includes('Zout') && !ran.some((x) => x.sinks.includes('Z')) ? 'Z' : on.includes('MDRout') && !ran.some((x) => x.moves.includes('MDR ← M[MAR]')) ? 'MDR' : ''
          if (stale) throw new Error(`${stale} is read before anything was put into it. What stands there is left over from an earlier instruction.`)
          r = tick(s, on)
        } catch (e) {
          c.step(`Step ${n} cannot come here`, (e as Error).message, [board(s, 1, {}, values(s)), table(k, true)], { result: 'Try another order' })
          return c.done()
        }
        ran.push(r)
        s = r.after
        c.step(`Step ${n}: ${r.moves.join(', ')}`, why(r, -1, false), [board(s, 1, lit(r, 1), values(s)), table(k, false)], k === order.length - 1 ? { result: d.right } : {})
      }
      return c.done()
    },
  }),
  /** The count of steps, side by side. */
  buses: view<{ tries: (Start & { name: string })[] }>({
    controls: (d) => [choice('i', 'Instruction', d.tries.map((t, k): [string, string] => [String(k), t.name]))],
    make: (d, input) => {
      const t = d.tries[Number(input.i)]
      const all = ([1, 2, 3] as Buses[]).map((b) => instruction(begin(t), b))
      const c = computer(t.line)
      const p = (n: number): PipePanel => ({ id: 'p', kind: 'pipe', cycles: 8, rows: all.map((r, b) => ({ id: `b${b}`, name: `${plural(b + 1, 'bus', 'buses')}`, cells: b >= n ? [] : r.map((x, k) => ({ at: k + 1, v: k < FETCHED ? 'F' : x.on.includes('WMFC') ? 'M' : x.alu && x.alu.does !== 'Pass' ? '+' : '→', hue: k < FETCHED ? 'io' as const : x.on.includes('WMFC') ? 'memory' as const : x.alu && x.alu.does !== 'Pass' ? 'alu' as const : 'register' as const })) })) })
      const steps = (b: number): TablePanel => ({ id: 't', kind: 'table', cols: ['After the fetch', 'one bus', 'two', 'three'], rows: Array.from({ length: Math.max(...all.map((r) => r.length)) - FETCHED }, (_, k) => ({ id: `t${k}`, cells: [`T${k + 4}`, ...all.map((r, j) => (j < b ? (r[k + FETCHED] ? r[k + FETCHED].moves.join(', ') || 'test' : '') : ''))] })) })
      const say = ['Every value goes over the same bus, also the result. So the ALU has Y in front of it and Z behind it.', 'Sources drive bus A, and results leave over bus C. Z is not needed any more, but the first number still waits in Y.', 'Both numbers of the ALU come at the same time. Y is gone too.']
      all.forEach((r, b) => c.step(`${plural(b + 1, 'bus', 'buses')}: ${plural(r.length, 'step')}`, say[b], [p(b + 1), steps(b + 1)] as Panel[], b === 2 ? { result: `${all.map((x) => x.length).join(', ')} steps` } : {}))
      return c.done()
    },
  }),
}
