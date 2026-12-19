/*
  The Picture view (P42, lesson 15-02): the toy machine's 16 cells read as a
  picture, to show that a picture is kept as numbers. Built from the
  machine's events (the same data as the Machine and Bytes views):

  - As grey: the cells in four rows of four, one pixel each, its shade the
    cell's number (0 black, 255 white), with the number on it and the cell's
    number in its corner.
  - As colour: the cells read in threes, red, green and blue, one pixel per
    three cells (cells 0 to 14 make five pixels; cell 15 is left over).

  The same 16 numbers give both pictures; how they are read decides what
  they mean. A cell changed by the step is lit "changed" in both
  (views/grammar.ts); the pixel's own colour is data, drawn with Nexora
  Motion's `paint`. One frame per story step.
*/
import type { EngineEvent } from '../../contracts.ts'
import type { Translator } from '../../i18n/t.ts'
import type { Frame } from '../../../motion/model.ts'
import { motion } from '../../../motion/record.ts'
import { CELLS } from '../../engines/machine/core/machine.ts'
import { STATES } from '../grammar.ts'
import { type StepRange } from '../run.ts'
import { condensedLines } from '../machine/machine.ts'

export const PICTURE_KINDS: ReadonlySet<string> = new Set(['machine.start', 'machine.encode', 'machine.set', 'machine.step', 'machine.reset'])

/** Grey pictures are this many pixels a side; 4 × 4 is the machine's 16 cells. */
export const SIDE = 4
/** Colour pixels in the cells: three cells each (red, green, blue). */
export const COLOUR_PIXELS = Math.floor(CELLS / 3)

const hex2 = (n: number) => n.toString(16).padStart(2, '0')
/** A shade of grey as a colour: 0 is black, 255 white. */
export const grey = (v: number) => `#${hex2(v)}${hex2(v)}${hex2(v)}`
/** Three numbers as a colour: red, green, blue, each 0 to 255. */
export const rgb = (r: number, g: number, b: number) => `#${hex2(r)}${hex2(g)}${hex2(b)}`

/** The cells each step changed, and the cells after it: the start, a set, text written in, an instruction that stored a number. */
function changes(e: EngineEvent): [number, number][] {
  const d = e.data as Record<string, unknown>
  if (e.kind === 'machine.set') return [[d.cell as number, d.to as number]]
  if (e.kind === 'machine.encode') {
    const bytes = (d.chars as { bytes: number[] }[]).flatMap((c) => c.bytes).slice(0, CELLS - (d.cell as number))
    return bytes.map((b, i) => [(d.cell as number) + i, b])
  }
  if (e.kind === 'machine.step') return (d.wrote as { at: number | 'acc'; to: number }[]).filter((w) => w.at !== 'acc').map((w) => [w.at as number, w.to])
  return []
}

export function pictureFrames(events: readonly EngineEvent[], steps: readonly StepRange[], t: Translator): Frame[] {
  const m = motion({ id: 'eng-picture', eyebrow: '', title: '' })
  const start = events.find((e) => e.kind === 'machine.start')
  const cells: number[] = start ? [...(start.data as { cells: number[] }).cells] : Array(CELLS).fill(0)
  const rows = Array.from({ length: SIDE }, (_, r) => cells.slice(r * SIDE, r * SIDE + SIDE))
  const g = m.grid('grey', rows, { title: t('eng.ui.picture.grey') })
  const c = m.grid(
    'colour',
    Array.from({ length: COLOUR_PIXELS }, (_, p) => [cells[3 * p], cells[3 * p + 1], cells[3 * p + 2], '']),
    { title: t('eng.ui.picture.colour'), colHeads: [t('eng.ui.picture.red'), t('eng.ui.picture.green'), t('eng.ui.picture.blue'), t('eng.ui.picture.pixel')], rowHeads: Array.from({ length: COLOUR_PIXELS }, (_, p) => t('eng.ui.picture.cells', { from: 3 * p, to: 3 * p + 2 })) },
  )
  m.structure('grey').textMode = 'wrap'
  m.structure('colour').textMode = 'wrap'
  const paint = () => {
    for (let i = 0; i < CELLS; i++) g.set(Math.floor(i / SIDE), i % SIDE, cells[i]).paint(Math.floor(i / SIDE), i % SIDE, grey(cells[i]))
    for (let p = 0; p < COLOUR_PIXELS; p++) {
      for (let k = 0; k < 3; k++) c.set(p, k, cells[3 * p + k])
      c.paint(p, 3, rgb(cells[3 * p], cells[3 * p + 1], cells[3 * p + 2]))
    }
  }
  for (let i = 0; i < CELLS; i++) g.corner(Math.floor(i / SIDE), i % SIDE, String(i))
  paint()
  let next = 0
  steps.forEach((s) => {
    m.calm(false)
    const changed = new Set<number>()
    for (; next < events.length && events[next].seq <= s.to; next++) {
      for (const [at, v] of changes(events[next])) {
        cells[at] = v
        changed.add(at)
      }
    }
    paint()
    for (const i of changed) {
      g.mark(Math.floor(i / SIDE), i % SIDE, STATES.changed.tone)
      const p = Math.floor(i / 3)
      if (p < COLOUR_PIXELS) c.mark(p, i % 3, STATES.changed.tone).mark(p, 3, STATES.changed.tone)
    }
    m.step('')
  })
  if (!steps.length) m.step('')
  return m.done().frames
}

/** The step list: what each step did to the cells, in the machine's own lines. */
export function stepList(events: readonly EngineEvent[], steps: readonly StepRange[], step: number, t: Translator) {
  return condensedLines(events, steps, step, t, PICTURE_KINDS)
}
