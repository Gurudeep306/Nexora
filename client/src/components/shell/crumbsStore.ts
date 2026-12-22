/*
  Pages name their own last crumbs (docs/redesign/02-shell.md §1.4): the
  subject's title on /courses/:subject, the paper on /gate/tests/:testId.

    useCrumbs([{ label: subject.title }])

  The crumbs belong to the history entry that set them and go when the page
  unmounts. The breadcrumb, the tab title and ⌘K read them with usePageCrumbs.
*/
import { useEffect, useSyncExternalStore } from 'react'
import { useLocation } from 'react-router-dom'
import { crumbs, mergeCrumbs, type Crumb, type NavViewer } from './nav'
import { rememberName } from './pageNames'

let current: { key: string; list: Crumb[] } | null = null
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())
const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

export function useCrumbs(list: Crumb[] | null | undefined): void {
  const { key, pathname } = useLocation()
  const sig = JSON.stringify(list ?? null)
  useEffect(() => {
    const parsed = JSON.parse(sig) as Crumb[] | null
    current = parsed?.length ? { key, list: parsed } : null
    if (parsed?.length) rememberName(pathname, parsed)
    emit()
    return () => {
      if (current?.key === key) {
        current = null
        emit()
      }
    }
  }, [key, pathname, sig])
}

/** The full trail for the page on screen. */
export function usePageCrumbs(viewer?: NavViewer): Crumb[] {
  const { pathname, search, key } = useLocation()
  const page = useSyncExternalStore(subscribe, () => current, () => null)
  const base = crumbs(pathname, search, viewer)
  return page && page.key === key ? mergeCrumbs(base, page.list) : base
}
