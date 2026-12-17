// The /inbox page's rules (docs/redesign/05 §7). Dependency-free so
// tests/redesign-inbox-page.test.js can import it directly.

export type PageView = 'priority' | 'all' | 'snoozed' | 'cleared'
const VIEWS: PageView[] = ['priority', 'all', 'snoozed', 'cleared']

/** The page's view tabs, in order. */
export const PAGE_VIEWS: { id: PageView; label: string }[] = [
  { id: 'priority', label: 'Priority' },
  { id: 'all', label: 'All' },
  { id: 'snoozed', label: 'Snoozed' },
  { id: 'cleared', label: 'Done' },
]

/** The view from ?view=, Priority when missing or unknown. */
export function pageView(v: string | null): PageView {
  return VIEWS.includes(v as PageView) ? (v as PageView) : 'priority'
}

/** The selection after selecting (on) or unselecting some rows; the same set when nothing changes. */
export function selectIds(current: ReadonlySet<number>, ids: number[], on: boolean): ReadonlySet<number> {
  if (ids.every((id) => current.has(id) === on)) return current
  const next = new Set(current)
  for (const id of ids) {
    if (on) next.add(id)
    else next.delete(id)
  }
  return next
}
