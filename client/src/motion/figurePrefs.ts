/*
  Site-wide figure choices (docs/redesign/03 §G2, G3): the speed every
  figure plays at (`nx.figures.speed`) and "Pause all figures"
  (`nx.figures.paused`, Ciechanowski's global toggle). Kept in localStorage
  and shared live between figures on the page and between tabs.
*/
import { useSyncExternalStore } from 'react'

export const SPEED_KEY = 'nx.figures.speed'
export const PAUSED_KEY = 'nx.figures.paused'
/** The speeds on the control; 1.5× is in the menu (03 §G3). */
export const SPEEDS = [0.5, 1, 2] as const
export const MORE_SPEEDS = [1.5] as const

const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

function subscribe(cb: () => void) {
  listeners.add(cb)
  const onStorage = (e: StorageEvent) => (e.key === SPEED_KEY || e.key === PAUSED_KEY) && cb()
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(cb)
    window.removeEventListener('storage', onStorage)
  }
}

function read(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}
function write(key: string, v: string | null) {
  try {
    if (v === null) localStorage.removeItem(key)
    else localStorage.setItem(key, v)
  } catch {
    /* storage blocked: the choice lasts for this page */
  }
  emit()
}

export function figureSpeed(): number {
  const n = Number(read(SPEED_KEY))
  return [...SPEEDS, ...MORE_SPEEDS].includes(n as never) ? n : 1
}
export const setFigureSpeed = (s: number) => write(SPEED_KEY, String(s))

export const figuresPaused = () => read(PAUSED_KEY) === '1'
export const setFiguresPaused = (p: boolean) => write(PAUSED_KEY, p ? '1' : null)

export function useFigureSpeed(): number {
  return useSyncExternalStore(subscribe, figureSpeed, () => 1)
}
export function useFiguresPaused(): boolean {
  return useSyncExternalStore(subscribe, figuresPaused, () => false)
}
