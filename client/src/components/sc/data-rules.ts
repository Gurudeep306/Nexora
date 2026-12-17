/*
  Nexora Ink: the pure rules behind the kit's data and content parts
  (docs/redesign/01 §11.27–11.40). Dependency free so tests/ink-kit.test.js
  can import it.
*/

/** "1–50 of 1,204" for a table page (01 §11.27, §11.28). */
export function rangeText(pageIndex: number, pageSize: number, total: number, locale = 'en-IN'): string {
  const fmt = (n: number) => n.toLocaleString(locale)
  if (!Number.isFinite(total) || total <= 0) return '0 of 0'
  const from = Math.min(total, Math.max(0, pageIndex) * pageSize + 1)
  const to = Math.min(total, from + pageSize - 1)
  return `${fmt(from)}–${fmt(to)} of ${fmt(total)}`
}

export type PageSlot = number | 'gap'

/**
 * Numbered pages with gaps (01 §11.28): the first and last page, the current
 * one and `around` on each side; a gap of one page is shown as the page.
 * Pages count from 1.
 */
export function pageWindow(current: number, total: number, around = 1): PageSlot[] {
  if (total <= 0) return []
  const cur = Math.min(total, Math.max(1, current))
  const want = new Set<number>([1, total])
  for (let p = cur - around; p <= cur + around; p++) if (p >= 1 && p <= total) want.add(p)
  const pages = [...want].sort((a, b) => a - b)
  const out: PageSlot[] = []
  for (let i = 0; i < pages.length; i++) {
    if (i > 0) {
      const gap = pages[i] - pages[i - 1]
      if (gap === 2) out.push(pages[i] - 1)
      else if (gap > 2) out.push('gap')
    }
    out.push(pages[i])
  }
  return out
}

/** Breadcrumbs (01 §11.29): more than `max` levels keeps the first and the last two; the middle folds into "…". */
export function collapseCrumbs<T>(items: T[], max = 4): { head: T[]; hidden: T[]; tail: T[] } {
  if (items.length <= max) return { head: items, hidden: [], tail: [] }
  return { head: items.slice(0, 1), hidden: items.slice(1, -2), tail: items.slice(-2) }
}

/** Per-table preferences remembered on this device (01 §11.27). */
export interface TablePrefs {
  hidden: string[]
  density: 'comfortable' | 'compact'
}
export function tablePrefsKey(id: string): string {
  return `nexora:table:${id}`
}
export function readTablePrefs(raw: string | null | undefined): TablePrefs {
  const fallback: TablePrefs = { hidden: [], density: 'comfortable' }
  if (!raw) return fallback
  try {
    const v = JSON.parse(raw) as Partial<TablePrefs>
    return {
      hidden: Array.isArray(v.hidden) ? v.hidden.filter((x): x is string => typeof x === 'string') : [],
      density: v.density === 'compact' ? 'compact' : 'comfortable',
    }
  } catch {
    return fallback
  }
}

/** Above this many rows a data table draws only the rows in view (01 §11.27). */
export const VIRTUAL_FROM = 100
/** Phones draw a long list this many rows at a time, with "Show more" (01 §11.27). */
export const PHONE_STEP = 50

/** Long code collapses to this many lines with "Show all n lines" (01 §11.34). */
export const CODE_COLLAPSE_AT = 24
export function codeFold(lineCount: number, expanded: boolean): { shown: number; more: number } {
  if (expanded || lineCount <= CODE_COLLAPSE_AT + 4) return { shown: lineCount, more: 0 }
  return { shown: CODE_COLLAPSE_AT, more: lineCount - CODE_COLLAPSE_AT }
}

/** "Fig. 3.2" (01 §11.37): chapter and number, or just the number on the landing. */
export function figureLabel(n: number, chapter?: number | string | null): string {
  return chapter == null || chapter === '' ? `Fig. ${n}` : `Fig. ${chapter}.${n}`
}

/** A delta with its word, never colour alone (01 §11.38). */
export function deltaText(delta: number, unit = '', locale = 'en-IN'): { text: string; trend: 'up' | 'down' | 'flat' } {
  if (!Number.isFinite(delta) || delta === 0) return { text: `No change`, trend: 'flat' }
  const abs = Math.abs(delta).toLocaleString(locale)
  return delta > 0 ? { text: `Up ${abs}${unit}`, trend: 'up' } : { text: `Down ${abs}${unit}`, trend: 'down' }
}
