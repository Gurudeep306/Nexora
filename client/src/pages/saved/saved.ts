// The Saved page's rules (docs/redesign/05 §12). Dependency-free so
// tests/redesign-saved-page.test.js can import it directly.

export type Kind = 'problem' | 'gate' | 'lesson' | 'post' | 'message'
export type Tab = 'all' | Kind
export type Sort = 'recent' | 'oldest' | 'todo'

export interface SavedItem {
  kind: Kind
  id: string
  title: string
  fact: string
  link: string
  savedAt: number | null
  done: boolean | null
}

/** Tabs in order; the address uses the plural word (?tab=problems). */
export const TABS: { id: Tab; param: string; label: string }[] = [
  { id: 'all', param: 'all', label: 'All' },
  { id: 'problem', param: 'problems', label: 'Problems' },
  { id: 'gate', param: 'gate', label: 'GATE questions' },
  { id: 'lesson', param: 'lessons', label: 'Lessons' },
  { id: 'post', param: 'posts', label: 'Posts' },
  { id: 'message', param: 'messages', label: 'Messages' },
]

export const SORTS: { id: Sort; label: string }[] = [
  { id: 'recent', label: 'Recently saved' },
  { id: 'oldest', label: 'Oldest' },
  { id: 'todo', label: 'Not done first' },
]

export function tabFrom(param: string | null): Tab {
  return TABS.find((t) => t.param === param || t.id === param)?.id ?? 'all'
}
export function paramOf(tab: Tab): string {
  return TABS.find((t) => t.id === tab)!.param
}
export function sortFrom(v: string | null): Sort {
  return SORTS.some((s) => s.id === v) ? (v as Sort) : 'recent'
}

/** Tabs worth showing: All, the one open, and any kind with something saved. */
export function visibleTabs(counts: Partial<Record<Tab, number>>, current: Tab): typeof TABS {
  return TABS.filter((t) => t.id === 'all' || t.id === current || (counts[t.id] ?? 0) > 0)
}

const NAMES: Record<Kind, string> = { problem: 'problems', gate: 'GATE questions', lesson: 'lessons', post: 'posts', message: 'messages' }

/** One line per source that could not be read, e.g. "Couldn't load posts". */
export function failedLine(kind: string): string {
  return `Couldn't load ${NAMES[kind as Kind] ?? kind}`
}

/** Old addresses: /bookmarks?… opens the Problems tab, keeping its query. */
export function fromBookmarks(search: string): string {
  const q = new URLSearchParams(search)
  q.delete('tab')
  const rest = q.toString()
  return `/saved?tab=problems${rest ? `&${rest}` : ''}`
}

/** The CSV of a list (formulas defused: a cell that starts with = + - @ gets a quote). */
export function toCsv(items: SavedItem[]): string {
  const cell = (v: unknown) => {
    let s = v == null ? '' : String(v)
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  }
  const head = ['Kind', 'Title', 'Detail', 'Link', 'Saved']
  const rows = items.map((x) => [x.kind, x.title, x.fact, x.link, x.savedAt ? new Date(x.savedAt).toISOString() : ''])
  return [head, ...rows].map((r) => r.map(cell).join(',')).join('\n') + '\n'
}
