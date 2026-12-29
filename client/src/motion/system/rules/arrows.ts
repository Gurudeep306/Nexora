/* Statements with "before" arrows: what an arrow adds, which orders are left, and the semaphores that enforce it. */
export interface Arrows {
  names: string[]
  /** Pairs of places in `names`. */
  arrows: [number, number][]
  /** Those that other arrows already say. */
  spare: boolean[]
  /** How far from the start: the longest way to it. */
  layer: number[]
}
export const MOST = { nodes: 8, arrows: 14 }

export function readArrows(text: string): Arrows {
  const names: string[] = []
  const at = (n: string) => {
    if (!/^[A-Za-z]\w{0,2}$/.test(n)) throw new Error(`“${n}”: a statement's name is a letter and up to 2 more signs, like S1.`)
    if (!names.includes(n)) names.push(n)
    return names.indexOf(n)
  }
  const arrows: [number, number][] = []
  for (const l of text.split('\n').map((x) => x.trim()).filter(Boolean)) {
    const [a, b, ...more] = l.split(/\s*(?:->|→)\s*/)
    if (!a || !b || more.length) throw new Error(`“${l}”: write it like S1 -> S2, or S1 -> S2, S3.`)
    for (const t of b.split(/[\s,]+/).filter(Boolean)) {
      const [i, j] = [at(a), at(t)]
      if (i === j) throw new Error(`${a} cannot come before itself.`)
      if (arrows.some(([x, y]) => x === i && y === j)) throw new Error(`The arrow ${a} → ${t} is there twice.`)
      arrows.push([i, j])
    }
  }
  if (!arrows.length) throw new Error('Write one arrow on each line, like S1 -> S2.')
  if (names.length > MOST.nodes || arrows.length > MOST.arrows) throw new Error(`The picture has room for ${MOST.nodes} statements and ${MOST.arrows} arrows.`)
  const layer = names.map(() => 0)
  for (let k = 0; k <= names.length; k++) {
    let moved = false
    for (const [a, b] of arrows) if (layer[b] <= layer[a]) {
      layer[b] = layer[a] + 1
      moved = true
    }
    if (!moved) break
    if (k === names.length) throw new Error('These arrows go round in a circle, so no statement of it could ever start.')
  }
  /** Is there a way from a to b that does not use the arrow `but`? */
  const way = (a: number, b: number, but: number): boolean => arrows.some(([x, y], i) => i !== but && x === a && (y === b || way(y, b, but)))
  return { names, arrows, spare: arrows.map(([a, b], i) => way(a, b, i)), layer }
}

/** Those that may run next, when these are done. */
export const ready = (g: Arrows, done: number[]) => g.names.flatMap((_, i) => (!done.includes(i) && g.arrows.every(([a, b]) => b !== i || done.includes(a)) ? [i] : []))

/** In how many orders the statements can run, one after the other. */
export function orders(g: Arrows): number {
  const memo = new Map<number, number>()
  const all = (1 << g.names.length) - 1
  const go = (set: number): number => {
    if (set === all) return 1
    const old = memo.get(set)
    if (old !== undefined) return old
    let n = 0
    g.names.forEach((_, i) => {
      if (!(set & (1 << i)) && g.arrows.every(([a, b]) => b !== i || set & (1 << a))) n += go(set | (1 << i))
    })
    memo.set(set, n)
    return n
  }
  return go(0)
}
