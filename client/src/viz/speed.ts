/*
  One speed for every lesson animation (owner, 2026-12): the GATE notes
  player and the DSA frame player read and set the same value, remembered on
  this device, so a student who likes 1.5× gets it everywhere.
*/
import { useSyncExternalStore } from 'react'

export const SPEEDS = [0.5, 1, 1.5, 2, 3] as const
export type Speed = (typeof SPEEDS)[number]
const KEY = 'nx:viz-speed'

function read(): Speed {
  try {
    const n = Number(localStorage.getItem(KEY))
    return (SPEEDS as readonly number[]).includes(n) ? (n as Speed) : 1
  } catch {
    return 1
  }
}

let current: Speed = typeof window === 'undefined' ? 1 : read()
const subs = new Set<() => void>()

export function setVizSpeed(s: Speed) {
  current = s
  try {
    localStorage.setItem(KEY, String(s))
  } catch {
    /* private mode: still applies for this visit */
  }
  subs.forEach((f) => f())
}

/** One step faster or slower ('normal' is 1×). */
export function nudgeVizSpeed(to: 'faster' | 'slower' | 'normal') {
  if (to === 'normal') return setVizSpeed(1)
  const k = SPEEDS.indexOf(current)
  setVizSpeed(SPEEDS[Math.max(0, Math.min(SPEEDS.length - 1, k + (to === 'faster' ? 1 : -1)))]!)
}

export function useVizSpeed(): [Speed, (s: Speed) => void] {
  const s = useSyncExternalStore(
    (f) => {
      subs.add(f)
      return () => subs.delete(f)
    },
    () => current,
    () => 1 as Speed,
  )
  return [s, setVizSpeed]
}

export const speedLabel = (s: number) => `${s}×`
