/* Memory cut into blocks as programs come and go: the holes, and the rule that chooses one. */
export interface Block { name: string; at: number; size: number }
export interface Hole { at: number; size: number }
export type Fit = 'first' | 'best' | 'worst' | 'next'
/** A program that comes, or one that ends. */
export interface Event { name: string; size?: number }
export interface Moment {
  ev: Event
  /** Before anything happened. */
  before: Block[]
  after: Block[]
  /** The holes that are large enough, and the one that was taken. */
  fits: Hole[]
  took?: Hole
  /** It found no hole: all blocks were pushed together first, or it was turned away. */
  packed?: Block[]
  refused?: boolean
}

export const MOST = 12
/** "A 200, B 120, -A" */
export function readEvents(text: string, total: number): Event[] {
  const parts = text.split(',').map((t) => t.trim()).filter(Boolean)
  if (!parts.length) throw new Error('Write what comes and goes, like A 200, B 120, -A.')
  if (parts.length > MOST) throw new Error(`At most ${MOST} events, please.`)
  const seen = new Set<string>()
  const gone = new Set<string>()
  return parts.map((p) => {
    const out = p.match(/^-\s*([A-Za-z])$/)
    const come = p.match(/^([A-Za-z])\s*(\d{1,5})$/)
    if (!out && !come) throw new Error(`“${p}” is not clear. A 200 lets A come with 200 KB, -A ends it.`)
    const name = (out ?? come)![1].toUpperCase()
    if (out) {
      if (!seen.has(name) || gone.has(name)) throw new Error(`${name} can't end: it is not there.`)
      gone.add(name)
      return { name }
    }
    if (seen.has(name)) throw new Error(`${name} comes twice. Give the second one another letter.`)
    seen.add(name)
    const size = Number(come![2])
    if (size < 40 || size > total) throw new Error(`${name} needs a size from 40 to ${total} KB.`)
    return { name, size }
  })
}
export function holes(blocks: Block[], total: number): Hole[] {
  const out: Hole[] = []
  let at = 0
  for (const b of [...blocks].sort((x, y) => x.at - y.at)) {
    if (b.at > at) out.push({ at, size: b.at - at })
    at = b.at + b.size
  }
  if (at < total) out.push({ at, size: total - at })
  return out
}
export function choose(fits: Hole[], rule: Fit, pointer: number): Hole | undefined {
  const by = (f: (a: Hole, b: Hole) => boolean) => fits.reduce<Hole | undefined>((a, b) => (a && !f(b, a) ? a : b), undefined)
  if (rule === 'best') return by((b, a) => b.size < a.size)
  if (rule === 'worst') return by((b, a) => b.size > a.size)
  if (rule === 'next') return fits.find((h) => h.at >= pointer) ?? fits[0]
  return fits[0]
}
/** The whole run. With `mine` the reader's choices are the places of the holes among those that fit; `asks`: the event that waits for the next one. */
export function run(events: Event[], total: number, rule: Fit | 'mine', o: { pack?: boolean; mine?: number[] } = {}): { seen: Moment[]; asks?: number; fits?: Hole[] } {
  let blocks: Block[] = []
  let pointer = 0
  const mine = [...(o.mine ?? [])]
  const seen: Moment[] = []
  const put = (h: Hole, e: Event) => {
    blocks = [...blocks, { name: e.name, at: h.at, size: e.size! }].sort((a, b) => a.at - b.at)
    pointer = h.at + e.size!
  }
  for (const [i, ev] of events.entries()) {
    const before = blocks
    if (ev.size === undefined) {
      blocks = blocks.filter((b) => b.name !== ev.name)
      seen.push({ ev, before, after: blocks, fits: [] })
      continue
    }
    const all = holes(blocks, total)
    const fits = all.filter((h) => h.size >= ev.size!)
    if (fits.length) {
      if (rule === 'mine' && fits.length > 1 && !mine.length) return { seen, asks: i, fits }
      const took = rule === 'mine' ? fits[fits.length > 1 ? Math.min(mine.shift()!, fits.length - 1) : 0] : choose(fits, rule, pointer)!
      put(took, ev)
      seen.push({ ev, before, after: blocks, fits, took })
      continue
    }
    if (o.pack && all.reduce((a, h) => a + h.size, 0) >= ev.size) {
      let at = 0
      blocks = blocks.map((b) => { const n = { ...b, at }; at += b.size; return n })
      const packed = blocks
      const took = { at, size: total - at }
      put(took, ev)
      seen.push({ ev, before, after: blocks, fits, packed, took })
      continue
    }
    seen.push({ ev, before, after: blocks, fits, refused: true })
  }
  return { seen }
}
/** An ending of a program that never got in changes nothing. */
export const turnedAway = (seen: Moment[]) => seen.filter((m) => m.refused).length
