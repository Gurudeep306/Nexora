/* Nexora Motion, compiler, chapters 1 and 2: small drawing helpers the scanner and pipeline views share. */
import type { ArrayApi, Motion } from '../../record.ts'
import type { Tone } from '../../model.ts'

/** A line of text as a tape, one small cell for each character; a blank is shown as ␣. */
export function tape(m: Motion, id: string, text: string, title: string): ArrayApi {
  const a = m.array(id, [...text].map((c) => (/\s/.test(c) ? '␣' : c)), { title, index: false })
  a.s.tape = true
  for (const b of a.s.order!) m.block(b!).group = 'char'
  a.s.ranges = []
  return a
}

/** Box the cells from `from` up to and without `to`. */
export function box(a: ArrayApi, id: string, from: number, to: number, tone: Tone) {
  a.s.ranges = [...a.s.ranges!.filter((r) => r.id !== id), { id, r0: 0, r1: 0, c0: from, c1: to - 1, tone }]
}
export const unbox = (a: ArrayApi, id: string) => void (a.s.ranges = a.s.ranges!.filter((r) => r.id !== id))

/** Paint cells from `from` up to and without `to`. */
export function paint(a: ArrayApi, from: number, to: number, tone: Tone | null) {
  for (let i = from; i < to; i++) a.mark(i, tone)
}

/** Take structures off the stage, with everything they hold. What comes next may use their place. */
export function clear(m: Motion, ...ids: string[]) {
  for (const id of ids) {
    const i = m.structures.findIndex((s) => s.id === id)
    if (i < 0) continue
    m.structures.splice(i, 1)
    for (const b of Object.values(m.blocks)) if (b.of === id) m.removeBlock(b.id)
  }
}

export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`
/** Text in quotes for a sentence, cut when it is long. */
export const said = (t: string, max = 24) => (t.length > max ? `${t.slice(0, max - 1)}…` : t)

/** Lines of code under each other, without frames. */
export function listing(m: Motion, id: string, title: string, lines: string[]): ArrayApi {
  const a = m.array(id, lines, { title, index: false })
  a.s.listing = true
  a.s.ranges = []
  for (const b of a.s.order!) m.block(b!).group = 'line'
  return a
}
/** Light one line of a listing (null: none). */
export function light(a: ArrayApi, i: number | null, tone: Tone = 'active') {
  a.s.ranges = i === null ? [] : [{ id: `${a.s.id}-lit`, r0: 0, r1: 0, c0: i, c1: i, tone }]
}
/** Add a line at the end of a listing. */
export function addLine(m: Motion, a: ArrayApi, text: string) {
  const id = a.make(text)
  m.block(id).group = 'line'
  a.s.order!.push(id)
}
/** A table that keeps no room for pointers, so it fits a phone. */
export function sheet(m: Motion, id: string, columns: string[], title?: string) {
  const t = m.table(id, columns, [], { title })
  t.s.tight = true
  return t
}
