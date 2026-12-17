/*
  j / k (and the arrows, Home, End) move focus through a list of rows
  (docs/redesign/03-learn.md §A1, §0.5). The rows' links stay ordinary tab
  stops; this only adds the list keys. Single-letter keys are skipped while
  typing in a field, or when a modifier is held.
*/
import { useEffect, type RefObject } from 'react'
import { rowKeyTarget } from './logic'

const ROW_LINK = '[data-lk-row-link]'

function typing(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false
  return el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)
}

export function useRowKeys(listRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const list = listRef.current
    if (!list) return
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || typing(e.target)) return
      if ((e.key === 'j' || e.key === 'k') && e.shiftKey) return
      const links = [...list.querySelectorAll<HTMLElement>(ROW_LINK)]
      const at = links.indexOf(document.activeElement as HTMLElement)
      const to = rowKeyTarget(e.key, at, links.length)
      if (to === null) return
      e.preventDefault()
      links[to]?.focus()
    }
    list.addEventListener('keydown', onKey)
    return () => list.removeEventListener('keydown', onKey)
  }, [listRef])
}
