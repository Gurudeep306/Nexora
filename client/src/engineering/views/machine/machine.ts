/*
  The Machine view's picture (P42, ENGINES.md §11, VISUALS.md): the toy
  machine's 16 memory cells as a table (the cell, the number it holds, and
  what that number means as an instruction when the program runs it, "add
  14"), and the processor beside it: the working number and what the screen
  shows. A pointer, "now", sits on the cell whose instruction runs next. On a
  step of one instruction the cell just run is the current item (a run of
  many lights only what it changed); a cell or number it changed is "changed",
  the cell that runs next is "waiting", and a number that wrapped past 255
  is a risk (the states of views/grammar.ts). The cells it read are named in
  the step's sentence.

  Built from the toy machine's events. One frame per story step.
*/
import type { EngineEvent } from '../../contracts.ts'
import type { Translator } from '../../i18n/t.ts'
import type { Frame, Tone } from '../../../motion/model.ts'
import { motion } from '../../../motion/record.ts'
import { CELLS, decode } from '../../engines/machine/core/machine.ts'
import { STATES } from '../grammar.ts'
import { eventLine, rangeOf, stepLines, type StepRange } from '../run.ts'

export const MACHINE_KINDS: ReadonlySet<string> = new Set(['machine.start', 'machine.step', 'machine.print', 'machine.halt', 'machine.set', 'machine.encode', 'machine.reset'])

type Wrote = { at: number | 'acc'; from: number; to: number }

/** What a cell's number means: its instruction in words when the program runs it, else nothing ("–"). */
export function meaning(value: number, code: boolean, t: Translator): string {
  const ins = code ? decode(value) : null
  if (!ins) return code ? t('eng.ui.machine.not-an-instruction') : '–'
  return t(`eng.ui.machine.op.${ins.op}`, { cell: ins.cell })
}

/** The cells the program runs somewhere in the whole run (they show words from the start). */
export function codeCells(events: readonly EngineEvent[]): Set<number> {
  const out = new Set<number>()
  for (const e of events) if (e.kind === 'machine.step') out.add((e.data as { pc: number }).pc)
  return out
}

export function machineFrames(events: readonly EngineEvent[], steps: readonly StepRange[], t: Translator): { frames: Frame[]; ids: string[] } {
  const code = codeCells(events)
  const m = motion({ id: 'eng-machine', eyebrow: '', title: '' })
  const start = events.find((e) => e.kind === 'machine.start')
  const cells: number[] = start ? [...((start.data as { cells: number[] }).cells ?? [])] : Array(CELLS).fill(0)
  const NOW = t('eng.ui.machine.now')
  const T = m.table('memory', [t('eng.ui.machine.next'), t('eng.ui.bytes.cell'), t('eng.ui.bytes.number'), t('eng.ui.machine.means')], [], { title: t('eng.ui.machine.memory') })
  // teaching labels wrap to whole lines, never cut (AGENTS.md: Nexora Motion)
  m.structure('memory').textMode = 'wrap'
  const rows = cells.map((v, i) => T.add(['', String(i), String(v), meaning(v, code.has(i), t)], undefined, `c${i}`))
  const ids = rows.map((r) => T.cell(r, 1))
  let shownAt = -1
  const pointAt = (i: number) => {
    if (shownAt >= 0) T.set(rows[shownAt], 0, '')
    T.set(rows[i], 0, NOW)
    T.mark(rows[i], STATES.waiting.tone, 0)
    shownAt = i
  }
  const A = {
    at: (i: number) => ids[i],
    set: (i: number, v: number) => T.set(rows[i], 2, String(v)).set(rows[i], 3, meaning(v, code.has(i), t)),
    mark: (i: number, tone: Tone) => T.mark(rows[i], tone),
  }
  const cpu = m.scope('cpu', {}, { title: t('eng.ui.machine.processor') })
  const ACC = t('eng.ui.machine.acc')
  const SHOWN = t('eng.ui.machine.shown')
  cpu.set(ACC, '0')
  cpu.set(SHOWN, '–')
  let pc = 0
  let next = 0
  steps.forEach((s) => {
    m.calm(false)
    cpu.settle()
    // A step that ran many instructions (a "run") lights only what it changed and where it ended:
    // lighting every cell it passed through redraws most of the memory at once, and the step's
    // title already says how it ended.
    let ran = 0
    for (let q = next; q < events.length && events[q].seq <= s.to; q++) if (events[q].kind === 'machine.step') ran++
    for (; next < events.length && events[next].seq <= s.to; next++) {
      const e = events[next]
      const d = e.data as Record<string, unknown>
      switch (e.kind) {
        case 'machine.step': {
          const at = d.pc as number
          if (ran === 1) A.mark(at, STATES.current.tone)
          for (const w of d.wrote as Wrote[]) {
            if (w.at === 'acc') cpu.set(ACC, String(w.to))
            else {
              cells[w.at] = w.to
              A.set(w.at, w.to)
              A.mark(w.at, STATES.changed.tone)
            }
          }
          if (d.wrapped) m.mark(cpu.id(ACC), STATES.risk.tone)
          pc = d.next as number
          break
        }
        case 'machine.print':
          cpu.set(SHOWN, screenText(d.shown as number[], t))
          // the screen already lists what it showed before: no "was" line under it
          m.block(cpu.id(SHOWN)).under = undefined
          break
        case 'machine.halt':
          A.mark(d.pc as number, d.reason === 'stop' ? STATES.done.tone : STATES.blocked.tone)
          break
        case 'machine.set':
          cells[d.cell as number] = d.to as number
          A.set(d.cell as number, d.to as number)
          A.mark(d.cell as number, d.wrapped ? STATES.risk.tone : STATES.changed.tone)
          break
        case 'machine.encode': {
          const from = d.cell as number
          const bytes = (d.chars as { bytes: number[] }[]).flatMap((c) => c.bytes).slice(0, CELLS - from)
          bytes.forEach((b, i) => {
            cells[from + i] = b
            A.set(from + i, b)
            A.mark(from + i, STATES.changed.tone)
          })
          break
        }
        case 'machine.reset':
          pc = 0
          cpu.set(ACC, '0')
          cpu.set(SHOWN, '–')
          break
      }
    }
    pointAt(pc)
    m.step('')
  })
  if (!steps.length) {
    pointAt(0)
    m.step('')
  }
  return { frames: m.done().frames, ids }
}

/** The block a selected event lights: the cell it ran or changed. */
export function blockForSeq(events: readonly EngineEvent[], seq: number | undefined, ids: readonly string[]): string | null {
  if (seq === undefined) return null
  const e = events[seq]
  if (!e) return null
  const d = e.data as Record<string, unknown>
  if (e.kind === 'machine.step' || e.kind === 'machine.halt') return ids[d.pc as number] ?? null
  if (e.kind === 'machine.set' || e.kind === 'machine.encode') return ids[d.cell as number] ?? null
  return null
}

/** The event a picked cell stands for in the current step (the last one that touched it). */
export function seqOfBlock(events: readonly EngineEvent[], steps: readonly StepRange[], step: number, id: string, ids: readonly string[]): number | null {
  const i = ids.indexOf(id)
  if (i < 0) return null
  const r = steps[step]
  if (!r) return null
  for (let q = r.to; q >= r.from; q--) {
    const e = events[q]
    const d = e?.data as Record<string, unknown> | undefined
    if (!d) continue
    if ((e.kind === 'machine.step' && (d.pc === i || (d.wrote as Wrote[]).some((w) => w.at === i))) || (e.kind === 'machine.set' && d.cell === i)) return e.seq
  }
  return null
}

export function stepList(events: readonly EngineEvent[], steps: readonly StepRange[], step: number, t: Translator) {
  return condensedLines(events, steps, step, t, MACHINE_KINDS)
}

/**
 * A step's list, already shortened by `condense`, writing out only the lines
 * it keeps: a run of 1,000 instructions formats 19 lines, not 1,000, so
 * stepping through a long run makes no garbage to collect.
 */
export function condensedLines(events: readonly EngineEvent[], steps: readonly StepRange[], step: number, t: Translator, kinds: ReadonlySet<string>): { seq: number; text: string }[] {
  const r = rangeOf(steps, step)
  if (!r) return []
  const at: number[] = []
  for (let q = r.from; q <= r.to; q++) if (events[q] && kinds.has(events[q].kind)) at.push(q)
  if (at.length <= LIST_HEAD + LIST_TAIL + 1) return stepLines(events, steps, step, t, kinds)
  const line = (q: number) => ({ seq: events[q].seq, text: eventLine(t, events[q]) })
  return [...at.slice(0, LIST_HEAD).map(line), { seq: events[at[LIST_HEAD]].seq, text: t('eng.ui.machine.left-out', { count: at.length - LIST_HEAD - LIST_TAIL }) }, ...at.slice(-LIST_TAIL).map(line)]
}

/** A step's list keeps this many lines from its start and from its end; a longer step (a run of hundreds of instructions) says how many it left out between them. */
export const LIST_HEAD = 12
export const LIST_TAIL = 6

/**
 * Shortens a long step's list: its first lines (the first rounds, read in
 * order), one line saying how many were left out, and its last lines (how
 * the run ended). A run of 1,000 instructions would otherwise be 1,000 lines
 * to read and to draw on every step change.
 */
export function condense(lines: { seq: number; text: string }[], t: Translator): { seq: number; text: string }[] {
  if (lines.length <= LIST_HEAD + LIST_TAIL + 1) return lines
  const left = lines.length - LIST_HEAD - LIST_TAIL
  return [...lines.slice(0, LIST_HEAD), { seq: lines[LIST_HEAD].seq, text: t('eng.ui.machine.left-out', { count: left }) }, ...lines.slice(-LIST_TAIL)]
}

/** The most the screen lists; a longer run shows its last numbers and how many there were. */
export const SCREEN_LAST = 3

/** What the screen shows: every number shown so far, or for a long run its last few and the count. */
export function screenText(shown: readonly number[], t: Translator): string {
  if (shown.length <= SCREEN_LAST) return shown.join(', ')
  return t('eng.ui.machine.shown-many', { last: shown.slice(-SCREEN_LAST).join(', '), count: shown.length })
}

/**
 * A step's title when it ran more than one instruction (a "run"): how it
 * ended, rather than its first instruction. Null for a step of one
 * instruction, whose first event already says what it did.
 */
export function stepTitle(events: readonly EngineEvent[], steps: readonly StepRange[], step: number, t: Translator): string | null {
  const r = rangeOf(steps, step)
  if (!r) return null
  let ran = 0
  let last: EngineEvent | null = null
  for (let q = r.from; q <= r.to; q++) {
    const e = events[q]
    if (e?.kind === 'machine.step') ran++
    if (e?.kind === 'machine.step' || e?.kind === 'machine.halt') last = e
  }
  return ran > 1 && last ? eventLine(t, last) : null
}
