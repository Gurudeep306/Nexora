import { useCallback, useEffect, useSyncExternalStore } from 'react'

/*
 * The reader's two side panels — the lesson list on the left and "On this
 * page" on the right — fold to slim strips. One setting for every reader on
 * the site (GATE notes, DSA lessons), remembered on this device, with the
 * reading width. Keyboard: [ folds the left panel, ] the right one, \ both
 * (focus).
 */

export interface ReaderPanels {
  /** The lesson list is folded to a strip. */
  left: boolean
  /** "On this page" is folded to a strip. */
  right: boolean
  /** How much of the window the reading column takes. */
  width: ReaderWidth
}

/** standard: a classic book measure; wide (default): most of the window; full: all of it. */
export type ReaderWidth = 'standard' | 'wide' | 'full'
export const READER_WIDTHS: { id: ReaderWidth; label: string }[] = [
  { id: 'standard', label: 'Standard' },
  { id: 'wide', label: 'Wide' },
  { id: 'full', label: 'Full' },
]
const isWidth = (w: unknown): w is ReaderWidth => w === 'standard' || w === 'wide' || w === 'full'

const KEY = 'nexora:reader:panels'
const DEFAULTS: ReaderPanels = { left: false, right: false, width: 'wide' }

function read(): ReaderPanels {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null') as Partial<ReaderPanels> | null
    if (raw && typeof raw === 'object') return { left: raw.left === true, right: raw.right === true, width: isWidth(raw.width) ? raw.width : DEFAULTS.width }
    // Before this setting, the DSA reader remembered a folded rail here.
    return { ...DEFAULTS, left: localStorage.getItem('nexora:reader-rail') === 'mini' }
  } catch {
    return { ...DEFAULTS }
  }
}

let state: ReaderPanels = typeof window === 'undefined' ? DEFAULTS : read()
const listeners = new Set<() => void>()

function set(patch: Partial<ReaderPanels>) {
  state = { ...state, ...patch }
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* the in-memory setting still applies */
  }
  listeners.forEach((l) => l())
}

export function useReaderPanels() {
  const panels = useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => state,
    () => DEFAULTS,
  )
  const toggleLeft = useCallback(() => set({ left: !state.left }), [])
  const toggleRight = useCallback(() => set({ right: !state.right }), [])
  const setWidth = useCallback((width: ReaderWidth) => set({ width }), [])
  /** Focus: fold both panels; again: open both. */
  const toggleFocus = useCallback(() => {
    const focused = state.left && state.right
    set({ left: !focused, right: !focused })
  }, [])

  // [ and ] fold the panels, unless you are typing.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return
      const t = e.target as HTMLElement | null
      if (t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)) return
      if (e.key === '[') {
        e.preventDefault()
        set({ left: !state.left })
      } else if (e.key === ']') {
        e.preventDefault()
        set({ right: !state.right })
      } else if (e.key === '\\') {
        e.preventDefault()
        const focused = state.left && state.right
        set({ left: !focused, right: !focused })
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return { ...panels, toggleLeft, toggleRight, toggleFocus, setWidth, setPanels: set }
}

/** Reading pages (a lesson open in the reader) use the whole window. */
export function isReaderRoute(pathname: string): boolean {
  // A written lesson (/courses/<subject>/<lesson>) or a DSA lesson (/courses/dsa/<topic>[/<page>]);
  // a skill (/courses/<id>/skill/…) and practice are not reading pages.
  if (/\/(practice|skill)(\/|$)/.test(pathname)) return false
  // An Engineering lesson (/engineering/<id>-<slug>) and its staff preview (BLUEPRINT.md §5).
  if (/^\/engineering\/[0-9]{2}-[0-9]{2}-[a-z0-9-]+\/?$/.test(pathname) || /^\/engineering-preview\/?$/.test(pathname)) return true
  return /^\/courses\/[^/]+\/[^/_][^/]*\/?$/.test(pathname) || /^\/courses\/dsa\/[^/]+\/[^/]+\/?$/.test(pathname)
}
