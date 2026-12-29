/* The memory of a process: stack from the top, heap from below, and what happens when they meet. Sizes are small, so that they can be seen. */
export interface Block { id: number; from: number; to: number; free: boolean }
export interface Image { top: number; heap: number; frames: number[]; blocks: Block[]; made: number }
export const TOP = 1000
/** Fixed from the start: the code, the variables with a value, those without. */
export const FIXED = { text: 160, data: 230, bss: 300 }
export const FRAME = 90
export const PIECE = 80
export const start = (): Image => ({ top: TOP - FRAME, heap: FIXED.bss, frames: [TOP], blocks: [], made: 0 })
export type Did = 'call' | 'overflow' | 'return' | 'more' | 'again' | 'null' | 'free' | 'shrink' | 'twice' | 'last'

export function call(m: Image): { m: Image; did: Did } {
  if (m.top - FRAME < m.heap) return { m, did: 'overflow' }
  return { m: { ...m, frames: [...m.frames, m.top], top: m.top - FRAME }, did: 'call' }
}
export function back(m: Image): { m: Image; did: Did } {
  if (m.frames.length < 2) return { m, did: 'last' }
  return { m: { ...m, frames: m.frames.slice(0, -1), top: m.top + FRAME }, did: 'return' }
}
/** The first free place is used again before the heap grows. */
export function malloc(m: Image): { m: Image; did: Did } {
  const hole = m.blocks.findIndex((b) => b.free)
  const id = m.made + 1
  if (hole >= 0) return { m: { ...m, made: id, blocks: m.blocks.map((b, i) => (i === hole ? { ...b, id, free: false } : b)) }, did: 'again' }
  if (m.heap + PIECE > m.top) return { m, did: 'null' }
  return { m: { ...m, made: id, heap: m.heap + PIECE, blocks: [...m.blocks, { id, from: m.heap, to: m.heap + PIECE, free: false }] }, did: 'more' }
}
export function free(m: Image, id: number): { m: Image; did: Did } {
  if (!m.blocks.some((b) => b.id === id && !b.free)) return { m, did: 'twice' }
  const blocks = m.blocks.map((b) => (b.id === id ? { ...b, free: true } : b))
  let n = blocks.length
  while (n && blocks[n - 1].free) n--
  const heap = n ? blocks[n - 1].to : FIXED.bss
  return { m: { ...m, blocks: blocks.slice(0, n), heap }, did: heap < m.heap ? 'shrink' : 'free' }
}
