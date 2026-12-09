/*
  The event queue of the simulator: a binary heap ordered by time (whole
  microseconds), then by the order events were scheduled, so two events at
  the same microsecond always run in the same order (determinism, C1).
*/
export interface Scheduled<T> {
  at: number
  seq: number
  item: T
}

export function eventQueue<T>() {
  const heap: Scheduled<T>[] = []
  let seq = 0
  const less = (a: Scheduled<T>, b: Scheduled<T>) => a.at < b.at || (a.at === b.at && a.seq < b.seq)
  const swap = (i: number, j: number) => {
    const t = heap[i]
    heap[i] = heap[j]
    heap[j] = t
  }
  return {
    push(at: number, item: T) {
      if (!Number.isSafeInteger(at) || at < 0) throw new RangeError(`event time must be whole microseconds, got ${at}`)
      heap.push({ at, seq: seq++, item })
      let i = heap.length - 1
      while (i > 0) {
        const p = (i - 1) >> 1
        if (!less(heap[i], heap[p])) break
        swap(i, p)
        i = p
      }
    },
    pop(): Scheduled<T> | undefined {
      if (!heap.length) return undefined
      const top = heap[0]
      const last = heap.pop()!
      if (heap.length) {
        heap[0] = last
        let i = 0
        for (;;) {
          const l = 2 * i + 1
          const r = l + 1
          let m = i
          if (l < heap.length && less(heap[l], heap[m])) m = l
          if (r < heap.length && less(heap[r], heap[m])) m = r
          if (m === i) break
          swap(i, m)
          i = m
        }
      }
      return top
    },
    peek: () => heap[0],
    size: () => heap.length,
  }
}
