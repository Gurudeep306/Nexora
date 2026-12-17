/*
  The Machine view's picture (P42, ENGINES.md §11, VISUALS.md): the toy
  machine's 16 memory cells as a table (the cell, the number it holds, and
  what that number means as an instruction when the program runs it, "add
  14"), and the processor beside it: the working number and what the screen
  shows. A pointer, "now", sits on the cell whose instruction runs next. On each step the cell
  just run is the current item, a cell or number it changed is "changed",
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
import { stepLines, type StepRange } from '../run.ts'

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
    for (; next < events.length && events[next].seq <= s.to; next++) {
      const e = events[next]
      const d = e.data as Record<string, unknown>
      switch (e.kind) {
        case 'machine.step': {
          const at = d.pc as number
          A.mark(at, STATES.current.tone)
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
          cpu.set(SHOWN, (d.shown as number[]).join(', '))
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
  return stepLines(events, steps, step, t, MACHINE_KINDS)
}
