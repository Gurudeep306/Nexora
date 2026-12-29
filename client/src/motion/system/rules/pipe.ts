/* A pipe between a writer and a reader. The kernel keeps the bytes, puts to sleep whoever cannot go on, and counts the open write ends. */
export type End = 'close' | 'forget' | 'leave'
export type What = 'write' | 'read' | 'full' | 'empty' | 'closed' | 'eof' | 'hang' | 'left' | 'broken'
export interface Happens { t: number; what: What; item?: number }
export const ITEMS = 6
/** The reader that leaves early takes this many. */
export const EARLY = 2

export function run(room: number, make: number, use: number, end: End): Happens[] {
  const out: Happens[] = []
  let [made, taken] = [0, 0]
  let [writer, reader] = [make, 0]
  let [w, r]: ['works' | 'sleeps' | 'gone', 'works' | 'sleeps' | 'gone'] = ['works', 'works']
  for (let t = 0; t < 200; t++) {
    for (let again = true; again; ) {
      again = false
      if (w !== 'gone' && t >= writer) {
        if (r === 'gone') { out.push({ t, what: 'broken', item: made + 1 }); return out }
        if (made - taken < room) {
          out.push({ t, what: 'write', item: ++made })
          w = 'works'; writer = t + make; again = true
          if (made === ITEMS) { w = 'gone'; if (end !== 'forget') out.push({ t, what: 'closed' }) }
        } else if (w === 'works') { w = 'sleeps'; out.push({ t, what: 'full', item: made + 1 }) }
      }
      if (r !== 'gone' && t >= reader) {
        if (end === 'leave' && taken === EARLY) { out.push({ t, what: 'left' }); r = 'gone'; again = true } else if (made > taken) {
          out.push({ t, what: 'read', item: ++taken })
          r = 'works'; reader = t + use; again = true
        } else if (w === 'gone') { out.push({ t, what: end === 'forget' ? 'hang' : 'eof' }); return out } else if (r === 'works') { r = 'sleeps'; out.push({ t, what: 'empty' }) }
      }
    }
  }
  return out
}
