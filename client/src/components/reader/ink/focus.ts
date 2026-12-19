/*
  Focus mode (docs/redesign/03-learn.md §E17): `f` (or ⋯ → Focus) folds both
  panels and dims every block outside the reading band (the middle 60% of the
  window) to 40%, so the block being read always keeps full contrast. Esc
  exits. Remembered on this device (`nx.reader.focus`). Visual only: screen
  readers are unaffected.
*/
import { useCallback, useEffect, useState, type RefObject } from 'react'
import { announce } from '@/lib/announce'

const KEY = 'nx.reader.focus'
const read = () => {
  try {
    return localStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
}

export function useFocusMode(prose: RefObject<HTMLElement | null>, key: string) {
  const [on, setOn] = useState(read)
  const set = useCallback((v: boolean) => {
    setOn(v)
    try {
      localStorage.setItem(KEY, v ? '1' : '0')
    } catch {
      /* in-memory only */
    }
    announce(v ? 'Focus mode on' : 'Focus mode off')
  }, [])

  // f toggles, Esc leaves.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return
      const t = e.target as HTMLElement | null
      if (t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable || t.closest('.cm-editor'))) return
      if (e.key === 'f') {
        e.preventDefault()
        set(!on)
      } else if (e.key === 'Escape' && on) set(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [on, set])

  // Mark the blocks inside the reading band; CSS dims the rest while focus is on.
  useEffect(() => {
    const root = prose.current
    if (!on || !root || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) (e.target as HTMLElement).toggleAttribute('data-rf-band', e.isIntersecting)
      },
      { rootMargin: '-20% 0px -20% 0px' },
    )
    const blocks = [...root.children] as HTMLElement[]
    blocks.forEach((b) => io.observe(b))
    return () => {
      io.disconnect()
      blocks.forEach((b) => b.removeAttribute('data-rf-band'))
    }
  }, [on, prose, key])

  return { on, set, toggle: () => set(!on) }
}
