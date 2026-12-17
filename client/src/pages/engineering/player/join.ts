/*
  Try before signing up, the second half (phase P30; PRESENTATION.md §4,
  CONTRACTS.md C7 POST /api/engineering/me/join): when someone who learned
  as a visitor signs in, what their device kept joins their account once.
  The server grades every answer again and decides what is done; when it
  answers, the device copy is cleared, so nothing is sent twice. A learner
  who chose to keep their learning on this device (RISKS.md R15) is never
  joined: that copy is theirs and stays.
*/
import type { KeyValue } from './store'

const KEY = 'eng.progress'

export interface Joined {
  lessons: number
  done: number
  placement: number
}

/** The device copy when it holds anything worth joining, else null. */
export function deviceCopy(storage: KeyValue | null): { lessons: Record<string, unknown>; placement: Record<string, unknown> } | null {
  if (!storage) return null
  try {
    const raw = storage.getItem(KEY)
    if (!raw) return null
    const d = JSON.parse(raw) as { lessons?: Record<string, unknown>; placement?: Record<string, unknown> }
    const lessons = d.lessons && typeof d.lessons === 'object' ? d.lessons : {}
    const placement = d.placement && typeof d.placement === 'object' ? d.placement : {}
    return Object.keys(lessons).length || Object.keys(placement).length ? { lessons, placement } : null
  } catch {
    return null
  }
}

let running: Promise<Joined | null> | null = null

/**
  Join the device copy to the signed-in account (once at a time); `post`
  sends it to POST /api/engineering/me/join. Resolves
  to what joined, or null when there was nothing to join. The copy is
  cleared only after the server has answered.
*/
export function joinDeviceProgress(storage: KeyValue | null, post: (body: unknown) => Promise<{ joined: Joined }>): Promise<Joined | null> {
  if (running) return running
  const copy = deviceCopy(storage)
  if (!copy) return Promise.resolve(null)
  running = post(copy)
    .then((r) => {
      storage?.removeItem(KEY)
      return r.joined
    })
    .finally(() => {
      running = null
    })
  return running
}
