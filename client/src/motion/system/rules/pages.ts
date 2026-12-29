/*
  Which page leaves: a reference string on n frames under any rule, or with the
  victims somebody chose. Frames start empty; the first page goes into frame 0.
  The second engine is _checks/os/oslib_c6_02.py.
*/
export type Rule = 'fifo' | 'lru' | 'opt' | 'clock' | 'enh' | 'lfu' | 'mfu' | 'mru' | 'lifo'

export interface Seen {
  i: number
  page: number
  write: boolean
  hit: boolean
  /** The frame it was found in, or came into. */
  slot: number
  victim?: number
  /** The victim had been changed, so it went back to the disk. */
  saved?: boolean
  /** Pages whose second chance was used up while the hand went round. */
  spared: number[]
  /** After this reference: the page in each frame, when it came, when it was last used, how often, its two marks. */
  frames: Frame[]
  /** Where the hand of the clock stands afterwards. */
  hand: number
}
export interface Frame { page: number; came: number; used: number; times: number; ref: boolean; dirty: boolean }

/** "1 2 3w 4": a w means the page is written. */
export function readRefs(text: string, most = 20, kinds = 8): { page: number; write: boolean }[] {
  const words = text.trim().split(/[\s,]+/).filter(Boolean)
  if (words.length < 2 || words.length > most) throw new Error(`Write 2 to ${most} page numbers with spaces between them, like 1 2 3 1 4.`)
  const refs = words.map((w) => {
    const m = w.match(/^(\d{1,2})(w?)$/i)
    if (!m) throw new Error(`“${w}” is not a page number. Write numbers from 0 to 99, like 1 2 3 1 4.`)
    return { page: Number(m[1]), write: !!m[2] }
  })
  if (new Set(refs.map((r) => r.page)).size > kinds) throw new Error(`These are more than ${kinds} different pages; the picture has room for ${kinds}.`)
  return refs
}

/** When this page is touched next after reference i; Infinity: never again. */
export const next = (refs: { page: number }[], page: number, i: number) => {
  const j = refs.findIndex((r, k) => k > i && r.page === page)
  return j < 0 ? Infinity : j
}

/** The frame whose page leaves. `turn` is told of every page the clock passes over. */
export function choose(rule: Rule, frames: Frame[], refs: { page: number }[], i: number, hand: number, turn: (slot: number) => void = () => {}): number {
  const least = (f: (x: Frame) => number[]) => frames.reduce((best, x, k) => {
    const [a, b] = [f(x), f(frames[best])]
    const d = a.findIndex((v, j) => v !== b[j])
    return d >= 0 && a[d] < b[d] ? k : best
  }, 0)
  if (rule === 'fifo') return least((x) => [x.came])
  if (rule === 'lifo') return least((x) => [-x.came])
  if (rule === 'lru') return least((x) => [x.used])
  if (rule === 'mru') return least((x) => [-x.used])
  if (rule === 'lfu') return least((x) => [x.times, x.used])
  if (rule === 'mfu') return least((x) => [-x.times, -x.used])
  if (rule === 'opt') return least((x) => [-next(refs, x.page, i)])
  const n = frames.length
  // Second chance: the first one without the mark. With two marks: the best class, in the order (0,0), (0,1), (1,0), (1,1).
  const wants = rule === 'clock' ? [null] : [[false, false], [false, true], [true, false], [true, true]]
  let at = hand
  const marks = frames.map((x) => x.ref)
  for (const want of wants) for (let k = 0; k < 2 * n; k++) {
    if (want ? marks[at] === want[0] && frames[at].dirty === want[1] : !marks[at]) return at
    if (marks[at]) turn(at)
    marks[at] = false
    at = (at + 1) % n
  }
  return at
}

/** `mine`: the frames somebody chose, in order; the run ends where a choice is missing. */
export function run(refs: { page: number; write: boolean }[], n: number, rule: Rule | 'mine', mine: number[] = []): { seen: Seen[]; asks?: number } {
  const frames: Frame[] = []
  const seen: Seen[] = []
  let hand = 0
  let picked = 0
  for (const [i, r] of refs.entries()) {
    let slot = frames.findIndex((f) => f.page === r.page)
    const hit = slot >= 0
    const spared: number[] = []
    let victim: number | undefined
    let saved = false
    if (hit) Object.assign(frames[slot], { used: i, times: frames[slot].times + 1, ref: true })
    else {
      slot = frames.length
      if (slot === n) {
        if (rule === 'mine') {
          if (picked >= mine.length) return { seen, asks: i }
          slot = mine[picked++]
        } else slot = choose(rule, frames, refs, i, hand, (k) => { spared.push(frames[k].page); frames[k].ref = false })
        victim = frames[slot].page
        saved = frames[slot].dirty
        hand = (slot + 1) % n
      }
      const times = seen.filter((s) => s.page === r.page).length
      frames[slot] = { page: r.page, came: i, used: i, times: times + 1, ref: true, dirty: false }
    }
    if (r.write) frames[slot].dirty = true
    seen.push({ i, page: r.page, write: r.write, hit, slot, victim, saved, spared: [...new Set(spared)], frames: frames.map((f) => ({ ...f })), hand })
  }
  return { seen }
}

export const faults = (seen: Seen[]) => seen.filter((s) => !s.hit).length
/** Faults with 1, 2, … frames. */
export const curve = (refs: { page: number; write: boolean }[], rule: Rule, most: number) => Array.from({ length: most }, (_, k) => faults(run(refs, k + 1, rule).seen))
