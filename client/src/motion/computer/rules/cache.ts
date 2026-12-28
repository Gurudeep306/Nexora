/*
  What a cache does, without any drawing: where a block may stand, which one has
  to go, what a write costs, and how two levels work together. Everything counts in
  blocks unless it says bytes. The proof is _checks/coa/_cache.py; tests/computer-cache.test.js
  runs both on random input.
*/
export type Policy = 'lru' | 'fifo' | 'opt'
export interface Shape { sets: number; ways: number }
export interface Op { kind: 'R' | 'W'; block: number }
export interface Line { block: number; dirty: boolean }
export interface Rules extends Shape {
  policy?: Policy
  /** back: a write stays in the cache until the block leaves. through: every write goes to memory at once. */
  write?: 'back' | 'through'
  /** Is the block fetched when a write misses? Usual: yes for back, no for through. */
  allocate?: boolean
}
export interface Event {
  op: Op
  set: number
  tag: number
  hit: boolean
  /** The way it stands in afterwards; undefined for a write that did not fetch its block. */
  way?: number
  /** What had to leave, and whether it went back to memory. */
  out?: Line
  /** Blocks read from memory, blocks written back, single words written through. */
  fetched: number
  back: number
  words: number
  /** All lines afterwards, [set][way]. */
  lines: (Line | null)[][]
  /** The blocks of this set, the next one to go first. */
  queue: number[]
}

export const log2 = (n: number) => Math.round(Math.log2(n))
export const isPower = (n: number) => n >= 1 && Number.isInteger(Math.log2(n))
export const reads = (blocks: number[]): Op[] => blocks.map((block) => ({ kind: 'R', block }))

export function run(ops: Op[], r: Rules): Event[] {
  const { sets, ways, policy = 'lru', write = 'back' } = r
  const allocate = r.allocate ?? write === 'back'
  const lines: (Line | null)[][] = Array.from({ length: sets }, () => Array(ways).fill(null))
  const came = new Map<number, number>()
  const used = new Map<number, number>()
  return ops.map((op, t) => {
    const set = op.block % sets
    const here = lines[set]
    const next = (b: number) => { const i = ops.findIndex((o, k) => k > t && o.block === b); return i < 0 ? Infinity : i }
    /** The next to go first: longest unused, longest here, or needed last (the older one when none is needed again). */
    const order = () => here.filter((l) => l !== null).map((l) => l.block).sort((a, b) => (policy === 'opt' && next(a) !== next(b) ? (next(a) > next(b) ? -1 : 1) : (policy === 'lru' ? used : came).get(a)! - (policy === 'lru' ? used : came).get(b)!))
    let way = here.findIndex((l) => l?.block === op.block)
    const hit = way >= 0
    let out: Line | undefined
    let [fetched, back, words] = [0, 0, 0]
    if (!hit && (op.kind === 'R' || allocate)) {
      way = here.indexOf(null)
      if (way < 0) {
        const gone = order()[0]
        way = here.findIndex((l) => l!.block === gone)
        out = here[way]!
        if (out.dirty) back = 1
      }
      here[way] = { block: op.block, dirty: false }
      came.set(op.block, t)
      fetched = 1
    }
    if (way >= 0) used.set(op.block, t)
    if (op.kind === 'W') {
      if (write === 'through' || way < 0) words = 1
      else here[way] = { block: op.block, dirty: true }
    }
    return { op, set, tag: Math.floor(op.block / sets), hit, way: way < 0 ? undefined : way, out, fetched, back, words, lines: lines.map((s) => s.map((l) => l && { ...l })), queue: order() }
  })
}
export const misses = (es: Event[]) => es.filter((e) => !e.hit).length

/** hit; first: never here before; capacity: a cache of this size with free choice of the line misses too; conflict: it would not. */
export type Kind = 'hit' | 'first' | 'capacity' | 'conflict'
export function kinds(blocks: number[], s: Shape): Kind[] {
  const real = run(reads(blocks), { sets: s.sets, ways: s.ways })
  const free = run(reads(blocks), { sets: 1, ways: s.sets * s.ways })
  return blocks.map((b, i) => (real[i].hit ? 'hit' : blocks.indexOf(b) === i ? 'first' : free[i].hit ? 'conflict' : 'capacity'))
}

/** How many different other blocks were used since the last use of the one at i; undefined at its first use. */
export function between(blocks: number[], i: number): number[] | undefined {
  const last = blocks.lastIndexOf(blocks[i], i - 1)
  return i === 0 || last < 0 ? undefined : [...new Set(blocks.slice(last + 1, i))]
}

/* ------------------------------------------------------- the address */

/** Sizes in units of an address (bytes, or words when every address names a word). */
export interface Size { bits: number; size: number; block: number; ways: number }
export interface Fields { tag: number; index: number; offset: number; lines: number; sets: number }
export function fields(s: Size): Fields {
  const lines = s.size / s.block
  const sets = lines / s.ways
  if (![s.size, s.block, s.ways, lines, sets].every(isPower)) throw new Error('This cache does not come out even: size ÷ block ÷ ways must be a power of two.')
  const [index, offset] = [log2(sets), log2(s.block)]
  const tag = s.bits - index - offset
  if (tag < 0) throw new Error('The cache would be larger than the memory. Take more address bits or a smaller cache.')
  return { tag, index, offset, lines, sets }
}
export interface Split { tag: number; set: number; offset: number; block: number }
export function split(addr: number, sets: number, block: number): Split {
  const b = Math.floor(addr / block)
  return { tag: Math.floor(b / sets), set: b % sets, offset: addr % block, block: b }
}
export const binary = (n: number, w: number) => (w ? n.toString(2).padStart(w, '0') : '')

/* ------------------------------------------------------------- loops */

export interface Walk { rows: number; cols: number; /** Elements in a block. */ per: number; /** Elements before the array begins. */ start?: number }
/** The elements in the order of the loop, as [row, column]. */
export const walk = (w: Walk, by: 'rows' | 'cols'): [number, number][] =>
  by === 'rows' ? Array.from({ length: w.rows * w.cols }, (_, i) => [Math.floor(i / w.cols), i % w.cols]) : Array.from({ length: w.rows * w.cols }, (_, i) => [i % w.rows, Math.floor(i / w.rows)])
export const blockOf = (w: Walk, [r, c]: [number, number]) => Math.floor(((w.start ?? 0) + r * w.cols + c) / w.per)

/* -------------------------------------------------------------- time */

/** `extra`: what a miss costs on top of the look into the cache. */
export const average = (hitTime: number, missRate: number, extra: number) => hitTime + missRate * extra
/** Local miss rates; each time is what that level adds. */
export const average2 = (t1: number, m1: number, t2: number, m2: number, t3: number) => t1 + m1 * (t2 + m2 * t3)

/* -------------------------------------------------------- two levels */

export interface Two {
  op: number
  /** Where it was found. */
  at: 'L1' | 'L2' | 'memory'
  out1?: number
  out2?: number
  /** Thrown out of L1 only because L2 lost it. */
  forced?: number
  l1: (number | null)[][]
  l2: (number | null)[][]
  /** Blocks in L1 that L2 does not have. */
  alone: number[]
}
/** Both levels with LRU. L2 sees only what misses in L1, so its order of use is its own. */
export function runTwo(blocks: number[], a: Shape, b: Shape, inclusive: boolean): Two[] {
  const mk = (s: Shape) => ({ s, lines: Array.from({ length: s.sets }, () => Array<number | null>(s.ways).fill(null)), used: new Map<number, number>() })
  const [one, two] = [mk(a), mk(b)]
  const has = (c: typeof one, x: number) => c.lines[x % c.s.sets].includes(x)
  const put = (c: typeof one, x: number, t: number) => {
    const set = c.lines[x % c.s.sets]
    let way = set.indexOf(null)
    let out: number | undefined
    if (way < 0) {
      out = [...(set as number[])].sort((p, q) => c.used.get(p)! - c.used.get(q)!)[0]
      way = set.indexOf(out)
    }
    set[way] = x
    c.used.set(x, t)
    return out
  }
  return blocks.map((op, t) => {
    let at: Two['at'] = 'L1'
    let [out1, out2, forced]: (number | undefined)[] = []
    if (has(one, op)) one.used.set(op, t)
    else {
      if (has(two, op)) {
        at = 'L2'
        two.used.set(op, t)
      } else {
        at = 'memory'
        out2 = put(two, op, t)
        if (inclusive && out2 !== undefined && has(one, out2)) {
          forced = out2
          const set = one.lines[out2 % a.sets]
          set[set.indexOf(out2)] = null
        }
      }
      out1 = put(one, op, t)
    }
    return { op, at, out1, out2, forced, l1: one.lines.map((s) => [...s]), l2: two.lines.map((s) => [...s]), alone: one.lines.flat().filter((x): x is number => x !== null && !has(two, x)) }
  })
}
