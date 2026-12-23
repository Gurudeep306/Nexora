import { useEffect } from 'react'
import { isDone, mark, useProgress } from '../../../progress'
import { checkpointItem } from '@/pages/learn-ink/languages/parts'
import { itemOf, proveItem, type Checkpoint } from './shape'

/** How far the reader is, and "passed" written down once both parts are done. */
export function useCheckpoint(stage: string, c: Checkpoint | null) {
  const { items, loaded } = useProgress()
  const built = c ? c.steps.filter((s) => isDone(items[itemOf(stage, s.id)])).length : 0
  const proved = isDone(items[proveItem(stage)])
  const passed = isDone(items[checkpointItem(stage)])
  const all = !!c && built === c.steps.length && proved
  useEffect(() => {
    if (loaded && all && !passed) mark(checkpointItem(stage), 'correct')
  }, [loaded, all, passed, stage])
  return { items, loaded, built, proved, passed: passed || all }
}

/* What the reader wrote, kept on this device. */
export function readKept<T>(key: string, none: T): T {
  try {
    const s = localStorage.getItem(key)
    return s ? (JSON.parse(s) as T) : none
  } catch {
    return none
  }
}
export function keep(key: string, value: unknown) {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* kept for this visit */
  }
}
