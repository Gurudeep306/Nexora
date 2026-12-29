/* Where the blocks of a file lie, and every trip to the disk that it takes to read one or to put one more in between. */
export type Way = 'row' | 'linked' | 'fat' | 'index'
/** `file`: the block of the file it is about, counted from 0; none for a list of numbers. */
export interface Trip { block: number; does: 'read' | 'write'; file?: number }
/** `places`: the blocks of the file in their order. `list`: where the index block, or the table, lies. */
export function read(way: Way, places: number[], k: number, list: number): Trip[] {
  if (way === 'linked') return places.slice(0, k + 1).map((block, file) => ({ block, does: 'read', file }))
  const it: Trip = { block: places[k], does: 'read', file: k }
  return way === 'index' ? [{ block: list, does: 'read' }, it] : [it]
}
/** A new block after the first `p` ones, 1 <= p <= n. `free`: a block nobody uses; a file in a row needs the one behind its end. */
export function insert(way: Way, places: number[], p: number, list: number, free: number): { trips: Trip[]; places: number[] } {
  const n = places.length
  if (way === 'row') {
    const trips: Trip[] = []
    for (let i = n - 1; i >= p; i--) trips.push({ block: places[i], does: 'read', file: i }, { block: places[i] + 1, does: 'write', file: i + 1 })
    return { trips: [...trips, { block: places[0] + p, does: 'write', file: p }], places: [...places, places[n - 1] + 1] }
  }
  const now = [...places.slice(0, p), free, ...places.slice(p)]
  const fresh: Trip = { block: free, does: 'write', file: p }
  if (way === 'linked') return { trips: [...places.slice(0, p).map((block, file): Trip => ({ block, does: 'read', file })), fresh, { block: places[p - 1], does: 'write', file: p - 1 }], places: now }
  return { trips: [...(way === 'index' ? [{ block: list, does: 'read' } as Trip] : []), fresh, { block: list, does: 'write' }], places: now }
}
