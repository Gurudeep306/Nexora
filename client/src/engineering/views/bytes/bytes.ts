/*
  The Bytes view's picture (P42, lesson 15-02): how things become numbers a
  byte at a time. Built from the toy machine's events:

  - Text (machine.encode): one row per character, with its number in Unicode
    (U+0906) and the bytes UTF-8 writes for it (RFC 3629), each byte on a
    line of its own with its eight bits ("224 = 1110 0000"), so the table is
    narrow enough to read on a phone. A character whose bytes ran past cell 15 is a warning: it did not
    fit.
  - Numbers (machine.set, machine.step): one row per number put in a cell or
    worked out, with its bits; when it is too big for one byte, the bits that
    did not fit and the number that was kept (a warning).

  - Memory: each of the 16 cells with its number and its bits (an
    instruction is a number too: "add 14" is 62, 0011 1110). Not in a run
    that writes text: the text table already lists every byte with its bits,
    and the Machine view shows the cells. Both tables at once would be 28
    rows rewritten in one step, too much for a phone's frame (VISUALS.md
    §6.5) and too much to read.

  The text and numbers tables appear only when the run has their kind of
  event. The rows of the
  current step are "changed", what did not fit is a risk, and the cell the
  machine runs is the current item (views/grammar.ts). One frame per story
  step.
*/
import type { EngineEvent } from '../../contracts.ts'
import type { Translator } from '../../i18n/t.ts'
import type { Frame } from '../../../motion/model.ts'
import { motion } from '../../../motion/record.ts'
import { CELLS } from '../../engines/machine/core/machine.ts'
import { STATES } from '../grammar.ts'
import { type StepRange } from '../run.ts'
import { condensedLines } from '../machine/machine.ts'

export const BYTES_KINDS: ReadonlySet<string> = new Set(['machine.start', 'machine.encode', 'machine.set', 'machine.step', 'machine.reset'])

/** A whole number's bits, in groups of four from the right: 300 → "1 0010 1100". */
export function bits(n: number, width = 8): string {
  let s = n.toString(2)
  if (s.length < width) s = s.padStart(width, '0')
  const out: string[] = []
  for (let i = s.length; i > 0; i -= 4) out.unshift(s.slice(Math.max(0, i - 4), i))
  return out.join(' ')
}

/** U+0041 */
export const codePoint = (p: number) => `U+${p.toString(16).toUpperCase().padStart(4, '0')}`

type Char = { text: string; point: number; bytes: number[] }

/** The text table's line width (px): one byte and its bits, "224 = 1110 0000", to a line. */
export const TEXT_WRAP = 140

/** A byte and its bits, as the text table writes it: "224 = 1110 0000". */
export const byteLine = (b: number) => `${b} = ${bits(b)}`

/** The number a step worked out before it was kept to one byte (null when it did not work one out). */
function rawSum(e: EngineEvent, events: readonly EngineEvent[]): number | null {
  const d = e.data as { op: string; read: { value: number }[]; wrote: { at: number | 'acc'; from: number; to: number }[]; acc: number; wrapped: boolean }
  if (!d.wrapped || (d.op !== 'add' && d.op !== 'subtract')) return null
  // the working number before this step: the last value it had
  let before = 0
  for (const x of events) {
    if (x.seq >= e.seq) break
    if (x.kind === 'machine.step') before = (x.data as { acc: number }).acc
    if (x.kind === 'machine.reset' || x.kind === 'machine.start') before = 0
  }
  const v = d.read[0]?.value ?? 0
  return d.op === 'add' ? before + v : before - v
}

export function bytesFrames(events: readonly EngineEvent[], steps: readonly StepRange[], t: Translator): Frame[] {
  const m = motion({ id: 'eng-bytes', eyebrow: '', title: '' })
  const hasText = events.some((e) => e.kind === 'machine.encode')
  const hasNumbers = events.some((e) => e.kind === 'machine.set' || (e.kind === 'machine.step' && (e.data as { wrapped: boolean }).wrapped))
  const text = hasText ? m.table('text', [t('eng.ui.bytes.char'), t('eng.ui.bytes.point'), t('eng.ui.bytes.bytes-bits')], [], { title: t('eng.ui.bytes.text') }) : null
  const nums = hasNumbers ? m.table('numbers', [t('eng.ui.bytes.number'), t('eng.ui.bytes.bits'), t('eng.ui.bytes.kept')], [], { title: t('eng.ui.bytes.numbers') }) : null
  const start = events.find((e) => e.kind === 'machine.start')
  const cells: number[] = start ? [...(start.data as { cells: number[] }).cells] : Array(CELLS).fill(0)
  const mem = hasText ? null : m.table('memory', [t('eng.ui.bytes.cell'), t('eng.ui.bytes.number'), t('eng.ui.bytes.bits')], [], { title: t('eng.ui.bytes.memory') })
  const memRows = mem ? cells.map((v, i) => mem.add([String(i), String(v), bits(v)], undefined, `m${i}`)) : []
  const put = (cell: number, v: number) => void mem?.set(memRows[cell], 1, String(v)).set(memRows[cell], 2, bits(v)).mark(memRows[cell], STATES.changed.tone)
  // whole lines, never cut
  for (const [id, on] of [['text', text], ['numbers', nums], ['memory', mem]] as const) if (on) m.structure(id).textMode = 'wrap'
  // one byte and its bits to a line
  if (text) m.structure('text').wrapMax = TEXT_WRAP
  // before anything is written, the text table says so (a stage is never empty)
  const textRows: string[] = text ? [text.add(['–', '–', t('eng.ui.bytes.none')], undefined, 'c0')] : []
  let next = 0
  let n = 0
  steps.forEach((s) => {
    m.calm(false)
    for (; next < events.length && events[next].seq <= s.to; next++) {
      const e = events[next]
      const d = e.data as Record<string, unknown>
      if (e.kind === 'machine.encode' && text) {
        // A new word rewrites the rows in place (row i is always the i-th
        // character), then adds or removes rows for the difference.
        let room = CELLS - (d.cell as number)
        ;(d.chars as Char[]).forEach((c, i) => {
          const values = [c.text, codePoint(c.point), c.bytes.map(byteLine).join(' ')]
          let row = textRows[i]
          if (row === undefined) textRows.push((row = text.add(values, undefined, `c${i}`)))
          else values.forEach((v, k) => text.set(row, k, v))
          room -= c.bytes.length
          text.mark(row, room < 0 ? STATES.risk.tone : STATES.changed.tone)
        })
        for (const r of textRows.splice((d.chars as Char[]).length)) text.remove(r)
      } else if (e.kind === 'machine.set' && nums) {
        const asked = d.asked as number
        const row = nums.add([String(asked), asked >= 0 ? bits(asked) : String(asked), d.wrapped ? `${d.to} (${bits(d.to as number)})` : String(d.to)], undefined, `n${n++}`)
        nums.mark(row, d.wrapped ? STATES.risk.tone : STATES.changed.tone)
      }
      if (e.kind === 'machine.step') {
        mem?.mark(memRows[d.pc as number], STATES.current.tone)
        for (const w of d.wrote as { at: number | 'acc'; to: number }[]) if (w.at !== 'acc') put(w.at, w.to)
      } else if (e.kind === 'machine.set') put(d.cell as number, d.to as number)
      else if (e.kind === 'machine.encode') (d.chars as Char[]).flatMap((c) => c.bytes).slice(0, CELLS - (d.cell as number)).forEach((b, i) => put((d.cell as number) + i, b))
      if (e.kind === 'machine.step' && nums) {
        const raw = rawSum(e, events)
        if (raw !== null) {
          const row = nums.add([String(raw), raw >= 0 ? bits(raw) : `${raw}`, `${d.acc} (${bits(d.acc as number)})`], undefined, `n${n++}`)
          nums.mark(row, STATES.risk.tone)
        }
      }
    }
    m.step('')
  })
  if (!steps.length) m.step('')
  return m.done().frames
}

/** The step list: what each step did to the bytes, as sentences (the machine's own lines). */
export function stepList(events: readonly EngineEvent[], steps: readonly StepRange[], step: number, t: Translator) {
  return condensedLines(events, steps, step, t, BYTES_KINDS)
}
