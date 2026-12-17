/* Reading progress for the Ink reader: a tiny store, so only the meters
   re-draw while scrolling, and the hook that measures it. */
import { useEffect, useRef, useState, useSyncExternalStore, type RefObject } from 'react'
import { readShare } from './readerLogic'

export interface ReadStore {
  get: () => number
  set: (v: number) => void
  sub: (f: () => void) => () => void
}
export function makeReadStore(): ReadStore {
  let v = 0
  const subs = new Set<() => void>()
  return {
    get: () => v,
    set: (n) => {
      if (n === v) return
      v = n
      subs.forEach((f) => f())
    },
    sub: (f) => {
      subs.add(f)
      return () => subs.delete(f)
    },
  }
}
export const useReadShare = (s: ReadStore) => useSyncExternalStore(s.sub, s.get, s.get)

/** Measures how far through `target` the reader is (0–1) into a store; calls `onShare` per frame. */
export function useMeasureRead(target: RefObject<HTMLElement | null>, onShare?: (v: number) => void, key?: string): ReadStore {
  const [store] = useState(makeReadStore)
  const report = useRef(onShare)
  useEffect(() => {
    report.current = onShare
  })
  useEffect(() => {
    let raf = 0
    const measure = () => {
      raf = 0
      const el = target.current
      if (!el) return
      const r = el.getBoundingClientRect()
      const v = Math.round(readShare(r.top, r.height, window.innerHeight) * 1000) / 1000
      store.set(v)
      report.current?.(v)
    }
    const on = () => {
      if (!raf) raf = requestAnimationFrame(measure)
    }
    on()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => {
      window.removeEventListener('scroll', on)
      window.removeEventListener('resize', on)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [target, store, key])
  return store
}

