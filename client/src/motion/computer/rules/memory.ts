/*
  Main memory: what cells, chips, decoders, banks and levels do and cost, without any drawing.
  The second engine is content/gate-notes/_checks/coa/_memory.py; tests/computer-memory.test.js compares both.
*/

/** Wires that name so many things. */
export const lines = (things: number) => {
  let n = 0
  while (2 ** n < things) n++
  return n
}

/** The share of a full charge that is left `t` after the last refresh; half of it is gone after `half`. */
export const charge = (t: number, half: number) => 0.5 ** (t / half)

/** Every row once in a period: how long that takes, its share, and the time between two rows when they are spread evenly. */
export const refresh = (rows: number, ns: number, periodMs: number) => {
  const busy = rows * ns
  return { busy, share: busy / (periodMs * 1e6), every: (periodMs * 1e6) / rows }
}

export interface Size { words: number; bits: number }
/** Chips side by side make the word wider, rows of them make more words. */
export const chips = (memory: Size, chip: Size) => {
  const wide = Math.ceil(memory.bits / chip.bits)
  const deep = Math.ceil(memory.words / chip.words)
  return { wide, deep, total: wide * deep, inside: lines(chip.words), choose: lines(deep) }
}
/** Decoders with `outs` outputs and an enable that choose one of `rows`: the last level first. */
export const decoders = (rows: number, outs: number): number[] => {
  const levels = [Math.ceil(rows / outs)]
  while (levels.at(-1)! > 1) levels.push(Math.ceil(levels.at(-1)! / outs))
  return levels
}

/** A select pattern, highest line first: "1" and "0" are tested, "x" goes into the chip, "?" is looked at by nobody. */
export const matches = (pattern: string, address: number) => [...pattern].every((c, i) => (c !== '0' && c !== '1') || Number(c) === Math.floor(address / 2 ** (pattern.length - 1 - i)) % 2)
/** The stretches of addresses that wake the chip, `to` included; at most `most` of them. */
export function ranges(pattern: string, most = Infinity): [from: number, to: number][] {
  // Free lines at the low end make one stretch; each free line above a tested one doubles the number of stretches.
  const low = /[x?]*$/.exec(pattern)![0].length
  const high = pattern.slice(0, pattern.length - low)
  const free = [...high].flatMap((c, i) => (c === 'x' || c === '?' ? [high.length - 1 - i] : [])).reverse()
  const base = [...high].reduce((a, c) => a * 2 + (c === '1' ? 1 : 0), 0)
  const out: [number, number][] = []
  for (let n = 0; n < Math.min(2 ** free.length, most); n++) {
    const from = (base + free.reduce((a, bit, i) => a + (Math.floor(n / 2 ** i) % 2) * 2 ** bit, 0)) * 2 ** low
    out.push([from, from + 2 ** low - 1])
  }
  return out
}
export const hex = (n: number, bits: number) => n.toString(16).toUpperCase().padStart(Math.ceil(bits / 4), '0')

/** Which bank holds a word, and where in it. Low: the last bits choose the bank; high: the first ones. */
export const bankOf = (word: number, banks: number, size: number, low: boolean) => (low ? { bank: word % banks, row: Math.floor(word / banks) } : { bank: Math.floor(word / size), row: word % size })
/** Different banks that every `step`-th word meets. */
export const banksMet = (step: number, banks: number) => new Set(Array.from({ length: banks }, (_, i) => (i * step) % banks)).size

export interface Piece { word: number; bank: number; work: [from: number, to: number]; bus: [from: number, to: number] }
/** Reading a block: the address goes out once, the banks work side by side, and the bus carries one word at a time. A bank starts its next word when the last one has left it. */
export function readBlock(words: number, banks: number, ask: number, work: number, send: number): Piece[] {
  const free = Array<number>(banks).fill(ask)
  let bus = 0
  return Array.from({ length: words }, (_, word) => {
    const bank = word % banks
    const ready = free[bank] + work
    const from = Math.max(ready, bus)
    const p: Piece = { word, bank, work: [free[bank], ready], bus: [from, from + send] }
    bus = free[bank] = from + send
    return p
  })
}
/** Writing words one after another: the bus is needed for `send`, and the bank goes on for `rest`. */
export function storeWords(words: number, banks: number, send: number, rest: number): Piece[] {
  const free = Array<number>(banks).fill(0)
  let bus = 0
  return Array.from({ length: words }, (_, word) => {
    const bank = word % banks
    const from = Math.max(bus, free[bank])
    bus = from + send
    free[bank] = bus + rest
    return { word, bank, bus: [from, bus], work: [from, free[bank]] }
  })
}

export interface Level { name: string; time: number; hit: number }
/** Average time. One after another: a miss has paid for every level it was looked for in. At once: only the level that has it counts. */
export function average(levels: Level[], inTurn: boolean): number {
  let [reach, spent, sum] = [1, 0, 0]
  for (const l of levels) {
    spent = inTurn ? spent + l.time : l.time
    sum += reach * l.hit * spent
    reach *= 1 - l.hit
  }
  return sum
}
/** How many of `n` requests each level answers. */
export function caught(levels: Level[], n: number): number[] {
  let left = n
  return levels.map((l) => {
    const c = left * l.hit
    left -= c
    return c
  })
}

/** Hits when a run of addresses is read through one block that is remembered: the simplest cache there is. */
export function blockHits(trace: number[], block: number): boolean[] {
  let have = -1
  return trace.map((a) => {
    const b = Math.floor(a / block)
    const hit = b === have
    have = b
    return hit
  })
}
/** The addresses of a matrix that is read by rows or by columns; it is stored row after row. */
export const walk = (rows: number, cols: number, byRow: boolean) => Array.from({ length: rows * cols }, (_, n) => (byRow ? n : (n % rows) * cols + Math.floor(n / rows)))

export interface Laid { name: string; size: number; from: number; to: number }
/** Chips laid into the address space in this order; each begins at the next multiple of its own size, so that its first lines alone can choose it. */
export function layMap(parts: { name: string; size: number }[]): Laid[] {
  let next = 0
  return parts.map((p) => {
    const from = Math.ceil(next / p.size) * p.size
    next = from + p.size
    return { ...p, from, to: next - 1 }
  })
}
/** The select pattern of a chip whose place is a multiple of its size. */
export const patternOf = (from: number, size: number, bits: number) => {
  const free = lines(size)
  return Math.floor(from / size).toString(2).padStart(bits - free, '0').slice(-(bits - free)) + 'x'.repeat(free)
}
