/*
  Input and output: what polling, interrupts and DMA do and cost, without any drawing.
  The second engine is content/gate-notes/_checks/coa/_io.py; tests/computer-io.test.js compares both.
*/
import { assemble, boot, fetchStep, text, type State } from './n16.ts'

/** Bits on the line for one character: start, data, parity, stop. */
export const frameBits = (data: number, parity: boolean, stop: number) => 1 + data + Number(parity) + stop

/** The levels on the line for one character, lowest data bit first; the line rests at 1. */
export function frame(value: number, data: number, parity: boolean, stop: number): { bit: 0 | 1; what: 'start' | 'data' | 'parity' | 'stop' }[] {
  const bits = Array.from({ length: data }, (_, i) => (Math.floor(value / 2 ** i) % 2) as 0 | 1)
  const even = (bits.reduce((a: number, b) => a + b, 0) % 2) as 0 | 1
  return [{ bit: 0, what: 'start' }, ...bits.map((bit) => ({ bit, what: 'data' as const })), ...(parity ? [{ bit: even, what: 'parity' as const }] : []), ...Array.from({ length: stop }, () => ({ bit: 1 as const, what: 'stop' as const }))]
}

/** When a key pressed at `key` is found by a loop that looks at 0, every, 2·every, … */
export const foundAt = (key: number, every: number) => Math.ceil(key / every) * every

/** Times a DMA controller must take the bus when its count register has this many bits. */
export const refills = (bytes: number, bits: number) => Math.ceil(bytes / (2 ** bits - 1))

export interface Request { id: string; at: number; needs: number; /** 1 is served first. */ level: number }
export interface Stretch { id: string; from: number; to: number }
/** Who runs when; "main" where nobody asks. With `nested`, a more urgent request breaks into a handler. */
export function serve(rs: Request[], until: number, nested: boolean): Stretch[] {
  const left = new Map(rs.map((r) => [r.id, r.needs]))
  const out: Stretch[] = []
  let running: Request | undefined
  for (let t = 0; t < until; t++) {
    const asks = rs.filter((r) => r.at <= t && left.get(r.id)! > 0).sort((a, b) => a.level - b.level || a.at - b.at)
    if (nested || !running || left.get(running.id) === 0) running = asks[0]
    const id = running?.id ?? 'main'
    if (running) left.set(id, left.get(id)! - 1)
    if (out.at(-1)?.id === id) out.at(-1)!.to = t + 1
    else out.push({ id, from: t, to: t + 1 })
  }
  return out
}

export type Mode = 'burst' | 'steal' | 'hidden'
/** Who has the bus in each cycle. The device has a word ready every `gap` cycles; the processor wants the bus except in every fourth cycle. */
export function busCycles(mode: Mode, words: number, gap: number, cycles: number): { owner: 'cpu' | 'dma' | 'free'; waits: boolean }[] {
  let moved = 0
  return Array.from({ length: cycles }, (_, t) => {
    const wants = t % 4 !== 3
    const ready = Math.min(words, Math.floor((t + 1) / gap))
    // A burst waits until the whole block is in the controller's buffer.
    const go = moved < words && (mode === 'burst' ? ready === words : ready > moved && (mode === 'steal' || !wants))
    if (go) moved++
    return { owner: go ? 'dma' : wants ? 'cpu' : 'free', waits: go && wants }
  })
}

/** Where the handler starts. */
export const HANDLER = 20
/** The keyboard answers at the last address, and the letter K has been pressed. */
export const KEY = { at: 0xffff, code: 75 }
export interface Moment {
  kind: 'before' | 'finish' | 'save-pc' | 'save-status' | 'vector' | 'handler' | 'return' | 'end'
  at: number
  line: string
  state: State
  /** What the two saved places hold, null while empty. */
  saved: [status: number | null, pc: number | null]
  enabled: boolean
}
/** A program is interrupted while its `during`th instruction runs. The last line of the handler is RETI. */
export function interrupt(program: string, handler: string[], during: number): Moment[] {
  const main = assemble(program)
  const body = assemble(handler.slice(0, -1).join('\n'))
  let s = boot(main)
  body.words.forEach((w, i) => (s.mem[HANDLER + i] = w))
  s.mem[KEY.at] = KEY.code
  const out: Moment[] = []
  let saved: Moment['saved'] = [null, null]
  let enabled = true
  const note = (kind: Moment['kind'], at: number, line: string) => out.push({ kind, at, line, state: { ...s, regs: [...s.regs], mem: { ...s.mem }, out: [...s.out] }, saved, enabled })
  for (let i = 1; i < during; i++) {
    s = fetchStep(s).after
    if (s.halted) throw new Error(`The program is over after ${i} instructions; choose an earlier one.`)
  }
  const d = fetchStep(s)
  if (d.after.halted) throw new Error('That instruction is HALT; choose an earlier one.')
  const line = text(d.instr)
  note('before', d.at, line)
  s = d.after
  note('finish', d.at, line)
  const back = s.pc
  saved = [null, back]
  note('save-pc', d.at, line)
  saved = [1, back]
  enabled = false
  note('save-status', d.at, line)
  s = { ...s, pc: HANDLER }
  note('vector', d.at, line)
  while (s.pc < HANDLER + body.words.length) {
    const h = fetchStep(s)
    s = h.after
    note('handler', h.at, text(h.instr))
  }
  s = { ...s, pc: back }
  saved = [null, null]
  enabled = true
  note('return', HANDLER + body.words.length, 'RETI')
  for (let i = 0; i < 500 && !s.halted; i++) s = fetchStep(s).after
  note('end', s.pc, 'HALT')
  return out
}
