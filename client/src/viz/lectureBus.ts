import { useSyncExternalStore } from 'react'

/*
  The lecture (docs/lecture/DESIGN.md) drives the lesson's animations: it
  names a block, the frame to show and the parts to spotlight. The animation
  with that block id follows; every other one carries on as before.
*/
export interface LectureCue {
  blockId: string
  step: number
  spot?: string[]
}

let cue: LectureCue | null = null
const listeners = new Set<() => void>()

export function setLectureCue(next: LectureCue | null) {
  cue = next
  listeners.forEach((l) => l())
}

export function useLectureCue(): LectureCue | null {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => cue,
    () => null,
  )
}
