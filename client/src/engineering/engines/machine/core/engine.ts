/*
  The toy machine as an Engine (CONTRACTS.md C2). A RunRecord's actions are
  what the learner does with the machine; every instruction run becomes one
  `machine.step` event with the cells it read and what it changed, so the
  same record always gives the same events, in Node and in every browser.

    inputs:  { cells: number[] }       the 16 cells before the first action (missing ones are 0)
    knobs:   { limit?: number }        instructions a run may take before it is stopped (default 1000)
    actions: { type: 'step' }          run the instruction the machine is on
             { type: 'run' }           run until it stops (or reaches the limit)
             { type: 'set', cell, value }   put a number in a cell; past 255 it wraps, as a byte does
             { type: 'encode', text, cell } write text's UTF-8 bytes into the cells from `cell` on
             { type: 'reset' }         back to cell 0 with a working number of 0 (the cells stay)

  Events: machine.start, machine.step, machine.print, machine.halt,
  machine.set, machine.encode. No time passes in the model (t = 0).
*/
import type { Engine, EngineEvent, RunRecord } from '../../../contracts.ts'
import { eventLog, type EventLog } from '../../core/log.ts'
import { CELLS, machineState, tick, wrap, type MachineState } from './machine.ts'

export const MACHINE_VERSION = '1.0.0'
export const DEFAULT_LIMIT = 1000

export type MachineAction =
  | { type: 'step' }
  | { type: 'run' }
  | { type: 'set'; cell: number; value: number }
  | { type: 'encode'; text: string; cell: number }
  | { type: 'reset' }

export interface MachineInputs {
  cells: number[]
}

/** One character of a text and the bytes UTF-8 writes for it. */
export interface EncodedChar {
  text: string
  /** its Unicode code point */
  point: number
  bytes: number[]
}

/** A text as UTF-8 (RFC 3629): each character (code point) and its one to four bytes. */
export function utf8(text: string): EncodedChar[] {
  const out: EncodedChar[] = []
  for (const ch of text) {
    const point = ch.codePointAt(0)!
    const bytes =
      point < 0x80
        ? [point]
        : point < 0x800
          ? [0xc0 | (point >> 6), 0x80 | (point & 63)]
          : point < 0x10000
            ? [0xe0 | (point >> 12), 0x80 | ((point >> 6) & 63), 0x80 | (point & 63)]
            : [0xf0 | (point >> 18), 0x80 | ((point >> 12) & 63), 0x80 | ((point >> 6) & 63), 0x80 | (point & 63)]
    out.push({ text: ch, point, bytes })
  }
  return out
}

export function machineEngine(): Engine & { state(): MachineState | null } {
  let log: EventLog = eventLog()
  let state: MachineState | null = null
  let record: RunRecord | null = null
  let action = 0
  let limit = DEFAULT_LIMIT

  function one() {
    const s = state!
    if (s.halted) return false
    if (s.count >= limit) {
      s.halted = 'limit'
      log.emit('machine.halt', { reason: 'limit', pc: s.pc, count: s.count })
      return false
    }
    const k = tick(s)
    const step = log.emit('machine.step', { pc: k.pc, value: k.value, op: k.op ?? 'none', cell: k.cell, read: k.read, wrote: k.wrote, acc: s.acc, next: k.next, wrapped: k.wrapped })
    if (k.printed !== null) log.emit('machine.print', { value: k.printed, shown: [...s.shown] }, { cause: { event: step.seq } })
    if (k.halted) log.emit('machine.halt', { reason: k.halted, pc: k.pc, count: s.count }, { cause: { event: step.seq } })
    return !k.halted
  }

  function run(a: MachineAction) {
    const s = state!
    switch (a.type) {
      case 'step':
        return void one()
      case 'run':
        while (one());
        return
      case 'set': {
        if (!Number.isInteger(a.cell) || a.cell < 0 || a.cell >= CELLS) throw new RangeError(`toy machine: cell ${a.cell} is not 0 to 15`)
        if (!Number.isSafeInteger(a.value)) throw new RangeError(`toy machine: ${a.value} is not a whole number`)
        const w = wrap(a.value)
        log.emit('machine.set', { cell: a.cell, from: s.cells[a.cell], to: w.value, asked: a.value, wrapped: w.wrapped })
        s.cells[a.cell] = w.value
        return
      }
      case 'encode': {
        if (!Number.isInteger(a.cell) || a.cell < 0 || a.cell >= CELLS) throw new RangeError(`toy machine: cell ${a.cell} is not 0 to 15`)
        const chars = utf8(a.text)
        const bytes = chars.flatMap((c) => c.bytes)
        const room = CELLS - a.cell
        const kept = bytes.slice(0, room)
        log.emit('machine.encode', { text: a.text, cell: a.cell, chars, bytes: bytes.length, fit: bytes.length <= room })
        kept.forEach((b, i) => (s.cells[a.cell + i] = b))
        return
      }
      case 'reset':
        s.pc = 0
        s.acc = 0
        s.halted = null
        s.count = 0
        s.shown = []
        return void log.emit('machine.reset', { cells: [...s.cells] })
    }
  }

  function reset(r: RunRecord) {
    record = r
    log = eventLog()
    action = 0
    const n = r.knobs.limit
    limit = typeof n === 'number' && Number.isInteger(n) && n > 0 ? n : DEFAULT_LIMIT
    state = machineState((r.inputs as MachineInputs | null)?.cells ?? [])
    log.emit('machine.start', { cells: [...state.cells], pc: 0, acc: 0 })
  }

  const engine = {
    async start(r: RunRecord) {
      if (r.engine !== 'machine') throw new Error(`machineEngine: a "${r.engine}" record`)
      reset({ ...r, actions: [...r.actions] })
      for (const a of r.actions) {
        action += 1
        log.beginAction(action)
        run(a as MachineAction)
      }
    },
    async act(a: unknown): Promise<EngineEvent[]> {
      if (!record) throw new Error('machineEngine: start() first')
      const from = log.nextSeq()
      action += 1
      log.beginAction(action)
      record.actions.push(a)
      run(a as MachineAction)
      return log.since(from)
    },
    events: () => log.events(),
    async replay(r: RunRecord) {
      await engine.start(r)
      return log.events()
    },
    stop() {
      record = null
    },
    state: () => state,
  }
  return engine
}

/** A machine record with its version filled in. */
export function machineRecord(cells: number[], actions: MachineAction[], knobs: RunRecord['knobs'] = {}): RunRecord {
  return { engine: 'machine', engineVersion: MACHINE_VERSION, seed: 1, inputs: { cells: [...cells] }, knobs, actions }
}

/** What one run of a program did: the numbers it showed, why it halted, and how many steps it took. */
export interface ProgramRun {
  shown: number[]
  reason: 'stop' | 'limit' | 'not-an-instruction'
  /** the cell it halted on */
  at: number
  steps: number
}

/**
 * Runs a program to its end with some cells set first (a lab's inputs: { 14: n }),
 * as the lab's tests and Go deeper checks do.
 */
export async function runProgram(cells: readonly number[], inputs: Readonly<Record<number, number>> = {}, limit = DEFAULT_LIMIT): Promise<ProgramRun> {
  const start = Array.from({ length: CELLS }, (_, i) => cells[i] ?? 0)
  for (const [cell, value] of Object.entries(inputs)) start[Number(cell)] = value
  const engine = machineEngine()
  await engine.start(machineRecord(start, [{ type: 'run' }], { limit }))
  const events = [...engine.events()]
  engine.stop()
  const halt = events.find((e) => e.kind === 'machine.halt')?.data as { reason: ProgramRun['reason']; pc: number; count: number }
  return { shown: events.filter((e) => e.kind === 'machine.print').map((e) => (e.data as { value: number }).value), reason: halt.reason, at: halt.pc, steps: halt.count }
}
