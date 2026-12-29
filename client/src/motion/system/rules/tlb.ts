/* A small, fully associative TLB with LRU, and two ways to live with a change of process. */
export interface Touch { who: string; page: number }
export interface Line extends Touch { frame: number; used: number }
export interface Look { touch: Touch; hit: boolean; slot: number; /** The line that was pushed out. */ out?: Line; /** Thrown away because another process runs now. */ flushed?: number; lines: (Line | undefined)[] }

/** "A1 A2 B1" */
export function readTouches(text: string): Touch[] {
  const parts = text.trim().split(/[\s,]+/).filter(Boolean)
  if (!parts.length) throw new Error('Write who touches which page, like A1 A2 B1.')
  if (parts.length > 24) throw new Error('At most 24 touches, please.')
  return parts.map((p) => {
    const m = p.match(/^([A-Ca-c])(\d)$/)
    if (!m) throw new Error(`“${p}” is not clear. Write a process A, B or C and a page from 0 to 9, like A1.`)
    return { who: m[1].toUpperCase(), page: Number(m[2]) }
  })
}
/** The same page number of another process lies somewhere else. */
export const frameOf = (t: Touch) => (t.who.charCodeAt(0) - 64) * 10 + t.page
export function run(touches: Touch[], n: number, marked: boolean): Look[] {
  let lines: (Line | undefined)[] = Array.from({ length: n })
  return touches.map((touch, i) => {
    let flushed: number | undefined
    if (!marked && i && touches[i - 1].who !== touch.who) {
      flushed = lines.filter(Boolean).length
      lines = Array.from({ length: n })
    }
    const at = lines.findIndex((l) => l && l.who === touch.who && l.page === touch.page)
    const free = lines.findIndex((l) => !l)
    const slot = at >= 0 ? at : free >= 0 ? free : lines.reduce((b, l, k) => (l!.used < lines[b]!.used ? k : b), 0)
    const out = at < 0 ? lines[slot] : undefined
    lines = lines.map((l, k) => (k === slot ? { ...touch, frame: frameOf(touch), used: i } : l))
    return { touch, hit: at >= 0, slot, out, flushed, lines }
  })
}
