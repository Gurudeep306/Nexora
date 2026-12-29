/*
  Computer Organisation, beyond: what today's memory does. How a bank of a DRAM chip answers when its open row fits or
  does not, how banks work side by side, how a cell forgets, what it costs to fetch the numbers of a matrix, and how an
  SSD hides that flash can only be erased in whole blocks. No drawing here.
*/

/* ---------------------------------------------------------- rows and banks */

/** Nanoseconds, in round numbers: close the open row, open another, read from the open one, and one burst on the wires. */
export const DRAM = { close: 20, open: 20, read: 20, burst: 5 }

export type Act = 'close' | 'open' | 'read'
export interface Command { act: Act; /** Which read it belongs to. */ job: number; row: number; bank: number; from: number; to: number }
/** Reads that arrive together; each bank does its own in order, and the data share one set of wires. */
export function serve(jobs: { row: number; bank?: number }[], t = DRAM): { commands: Command[]; total: number } {
  const open = new Map<number, number>()
  const free = new Map<number, number>()
  let wires = 0
  const commands: Command[] = []
  jobs.forEach(({ row, bank = 0 }, job) => {
    let now = free.get(bank) ?? 0
    const add = (act: Act, r: number, long: number) => { commands.push({ act, job, row: r, bank, from: now, to: now + long }); now += long }
    const was = open.get(bank)
    if (was !== row) {
      if (was !== undefined) add('close', was, t.close)
      add('open', row, t.open)
      open.set(bank, row)
    }
    // The burst is the end of the read; it waits until the wires are free.
    now = Math.max(now, wires - (t.read - t.burst))
    add('read', row, t.read)
    wires = now
    free.set(bank, now)
  })
  return { commands, total: Math.max(0, ...commands.map((c) => c.to)) }
}

/** What is left of a full charge after `ms`, when half of it is gone after `half` ms. */
export const left = (ms: number, half: number) => 0.5 ** (ms / half)

/* ------------------------------------------------------------ a walk over a matrix */

/** Picojoule for one 32-bit number: add it, read it from a small memory on the chip, read it from DRAM. */
export const COST = { add: 0.1, near: 5, far: 640 }
/** Numbers in one line, and lines in the cache. */
export const LINE = 8
export const LINES = 8

export type Order = 'rows' | 'columns' | 'tiles'
export function visits(n: number, order: Order): [row: number, col: number][] {
  const out: [number, number][] = []
  if (order === 'tiles') {
    for (let r = 0; r < n; r += LINE) for (let c = 0; c < n; c += LINE) for (let j = 0; j < LINE; j++) for (let i = 0; i < LINE; i++) out.push([r + i, c + j])
  } else for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) out.push(order === 'rows' ? [a, b] : [b, a])
  return out
}
export interface Visit { row: number; col: number; /** The line that came from the main memory for it. */ fetched: boolean; /** Lines in the cache after it, the newest last. */ cache: number[]; fetches: number; joule: number }
/** Adds up all numbers of an n × n matrix that lies row by row in memory. The cache keeps the lines used last. */
export function walk(n: number, order: Order): Visit[] {
  let cache: number[] = []
  let fetches = 0
  return visits(n, order).map(([row, col], i) => {
    const line = Math.floor((row * n + col) / LINE)
    const fetched = !cache.includes(line)
    if (fetched) fetches++
    cache = [...cache.filter((l) => l !== line), line].slice(-LINES)
    return { row, col, fetched, cache, fetches, joule: (i + 1) * (COST.add + COST.near) + fetches * LINE * COST.far }
  })
}

/* ------------------------------------------------------------------- flash */

export type PageState = 'free' | 'valid' | 'old'
export interface Flash { /** For each block, the state of each page. */ pages: PageState[][]; erased: number[]; says: string; what: 'write' | 'move' | 'erase'; block: number; page: number | null; /** Pages that the computer wrote, and pages that were written in truth. */ asked: number; done: number }

/**
 * An SSD whose computer writes the same `hot` pages again and again, while the others lie still. Pages cannot be written
 * over: the new version goes to a free page and the old one is marked. When only one block is free, the one with the most
 * old pages is emptied and erased. `spread`: the least worn block is taken first, and quiet data are moved out of blocks
 * that are worn too little.
 */
export function ssd(blocks: number, pages: number, full: number, hot: number, writes: number, spread: boolean): Flash[] {
  const state: PageState[][] = Array.from({ length: blocks }, () => Array<PageState>(pages).fill('free'))
  const owner: (number | null)[][] = Array.from({ length: blocks }, () => Array<number | null>(pages).fill(null))
  const where = new Map<number, [number, number]>()
  const erased = Array<number>(blocks).fill(0)
  const log: Flash[] = []
  let [asked, done] = [0, 0]
  let open = 0
  let next = 0
  const note = (what: Flash['what'], block: number, page: number | null, says: string) => log.push({ pages: state.map((b) => [...b]), erased: [...erased], what, block, page, says, asked, done })
  const free = () => state.flatMap((b, i) => (i !== open && b.every((s) => s === 'free') ? [i] : []))
  const put = (logical: number) => {
    if (next === pages) {
      const f = free()
      open = spread ? f.reduce((a, b) => (erased[b] < erased[a] ? b : a)) : f[0]
      next = 0
    }
    const old = where.get(logical)
    if (old) state[old[0]][old[1]] = 'old'
    state[open][next] = 'valid'
    owner[open][next] = logical
    where.set(logical, [open, next])
    done++
    return [open, next++] as const
  }
  const clean = (b: number) => {
    for (let k = 0; k < pages; k++) if (state[b][k] === 'valid') {
      const [to, page] = put(owner[b][k]!)
      note('move', to, page, `Block ${b + 1} is to be emptied. A page that is still needed moves to block ${to + 1}.`)
    }
    state[b].fill('free')
    owner[b].fill(null)
    erased[b]++
    note('erase', b, null, `Block ${b + 1} is erased, all ${pages} pages at once.`)
  }
  for (let i = 0; i < full; i++) put(i)
  done = 0
  note('write', open, null, `${full} pages are full. Now the computer writes the same ${hot} pages again and again.`)
  for (let w = 0; w < writes; w++) {
    while (free().length < 2) {
      const closed = state.map((_, i) => i).filter((i) => i !== open && state[i].some((s) => s !== 'free'))
      const olds = (i: number) => state[i].filter((s) => s === 'old').length
      let from = closed.reduce((a, b) => (olds(b) > olds(a) ? b : a))
      const calm = closed.reduce((a, b) => (erased[b] < erased[a] ? b : a))
      if (spread && Math.max(...erased) - erased[calm] > 4) from = calm
      if (from !== calm && !olds(from)) throw new Error('No old page left to win room from.')
      clean(from)
    }
    const logical = w % hot
    asked++
    const [b, k] = put(logical)
    note('write', b, k, `Page ${logical + 1} is written again: into a free page of block ${b + 1}. Its old place is only marked.`)
  }
  return log
}
