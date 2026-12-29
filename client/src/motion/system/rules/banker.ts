/* The banker's tables: what each process has and may want at most, what is free, and whether all can still end. */
export interface Bank { free: number[]; who: { name: string; has: number[]; most: number[] }[]; asks?: { who: number; v: number[] } }
export const need = (w: Bank['who'][number]) => w.most.map((m, k) => m - w.has[k])
export const fits = (a: number[], b: number[]) => a.every((x, k) => x <= b[k])
export const plus = (a: number[], b: number[], sign = 1) => a.map((x, k) => x + sign * b[k])

/** "free: 4 1 3", then "P0: 1 0 2 / 5 2 4" for has / at most, and perhaps "P1 asks 1 0 1". */
export function readBank(text: string): Bank {
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean)
  const row = (t: string, at: string) => {
    const v = t.trim().split(/[\s,]+/).map(Number)
    if (!v.length || v.some((x) => !Number.isInteger(x) || x < 0 || x > 99)) throw new Error(`“${at}” is not clear. Write whole numbers from 0 to 99.`)
    return v
  }
  let free: number[] | undefined
  const who: Bank['who'] = []
  let ask: [name: string, v: number[], at: string] | undefined
  for (const l of lines) {
    const a = l.match(/^free\s*:?\s*(.+)$/i)
    const b = l.match(/^(\w{1,3})\s*:\s*([^/]+)\/([^/]+)$/)
    const c = l.match(/^(\w{1,3})\s+asks\s+(.+)$/i)
    if (a) free = row(a[1], l)
    else if (b) who.push({ name: b[1].toUpperCase(), has: row(b[2], l), most: row(b[3], l) })
    else if (c) ask = [c[1].toUpperCase(), row(c[2], l), l]
    else throw new Error(`“${l}” is not clear. Write a process like P0: 1 0 2 / 5 2 4, that is: has / at most.`)
  }
  if (!free) throw new Error('One line must say what is free, like free: 4 1 3.')
  if (who.length < 2 || who.length > 6) throw new Error('Use 2 to 6 processes.')
  if (free.length > 4) throw new Error('At most 4 kinds of resources, please.')
  if (new Set(who.map((w) => w.name)).size < who.length) throw new Error('Two processes have the same name.')
  for (const w of who) {
    if (w.has.length !== free.length || w.most.length !== free.length) throw new Error(`${w.name} needs ${free.length} numbers on each side, as many as the line “free”.`)
    if (!fits(w.has, w.most)) throw new Error(`${w.name} has more than it said it would ever need.`)
  }
  if (!ask) return { free, who }
  const p = who.findIndex((w) => w.name === ask[0])
  if (p < 0) throw new Error(`${ask[0]} asks, but there is no line for it.`)
  if (ask[1].length !== free.length) throw new Error(`“${ask[2]}” needs ${free.length} numbers.`)
  return { free, who, asks: { who: p, v: ask[1] } }
}
export type Verdict = 'more than it said' | 'not there' | 'unsafe' | 'granted'
/** The tables as they would be after the request. */
export const pretend = (b: Bank): Bank => (b.asks ? { free: plus(b.free, b.asks.v, -1), who: b.who.map((w, i) => (i === b.asks!.who ? { ...w, has: plus(w.has, b.asks!.v) } : w)) } : b)
/** Goes through the rows; `mine`: the reader's own order first. Stops where nobody fits. */
export function walk(b: Bank, mine?: number[]): { order: number[]; free: number[][]; fit: number[][]; stuck: number[] } {
  const order: number[] = []
  const free = [b.free]
  const fit: number[][] = []
  for (;;) {
    const can = b.who.flatMap((w, i) => (!order.includes(i) && fits(need(w), free.at(-1)!) ? [i] : []))
    fit.push(can)
    const p = mine ? mine[order.length] : can[0]
    if (p === undefined || !can.includes(p)) return { order, free, fit, stuck: can.length ? [] : b.who.flatMap((_, i) => (order.includes(i) ? [] : [i])) }
    order.push(p)
    free.push(plus(free.at(-1)!, b.who[p].has))
  }
}
export function verdict(b: Bank): Verdict {
  const a = b.asks!
  if (!fits(a.v, need(b.who[a.who]))) return 'more than it said'
  if (!fits(a.v, b.free)) return 'not there'
  return walk(pretend(b)).stuck.length ? 'unsafe' : 'granted'
}
