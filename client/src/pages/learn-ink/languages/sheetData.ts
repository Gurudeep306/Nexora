/*
  "On one page": a language's cheat sheet (docs/languages/PLAN.md §10). Every
  line comes from the lessons' own syntax cards (content/languages/<topic>/in/),
  named by the lesson page that teaches it, so the sheet can't disagree with
  the lessons and nobody writes it twice. Pure, for the tests.
*/
import type { LangPack } from '@/learn/content/languages/pack'
import type { Page } from '@/learn/types'

export interface SheetRow {
  /** The lesson page that teaches it, and its name. */
  page: string
  title: string
  code: string[]
}
export interface SheetStop {
  id: string
  title: string
  rows: SheetRow[]
}

/** A stop's rows, in the order its pages teach them; code shown before is not repeated. */
export function sheetRows(pages: readonly Pick<Page, 'id' | 'title' | 'blocks'>[], syntax: LangPack['syntax']): SheetRow[] {
  const seen = new Set<string>()
  const rows: SheetRow[] = []
  for (const p of pages) {
    const code: string[] = []
    for (const b of p.blocks) {
      if (b.t !== 'syntax') continue
      const parts = syntax[b.id]
      // Not in this language: the lesson says what to do instead; the sheet shows only what can be typed.
      if (!Array.isArray(parts)) continue
      const text = parts.map((x) => (typeof x === 'string' ? x : x[0])).join('').replace(/\s+$/, '')
      if (seen.has(text)) continue
      seen.add(text)
      code.push(text)
    }
    if (code.length) rows.push({ page: p.id, title: p.title, code })
  }
  return rows
}

/* ── Printing on two sides of A4 (languages.css, @page lh-sheet) ── */

const PT = 0.3528 // mm
const COLUMNS = 3
const COLUMN = { wide: 60, high: 262 } // mm, inside the margins and under the heading
const LARGEST = 9
const SMALLEST = 6

/** The height of the sheet in mm, set in `size` points as one column. */
export function sheetHeight(stops: readonly SheetStop[], size: number): number {
  const chars = Math.floor(COLUMN.wide / (size * PT * 0.6))
  const line = size * PT * 1.35
  let lines = 0
  for (const s of stops) {
    lines += 2.4
    for (const r of s.rows) {
      lines += 1.6
      for (const c of r.code) for (const l of c.split('\n')) lines += Math.max(1, Math.ceil(l.length / chars))
    }
  }
  return lines * line
}

/** The largest type, in points, that keeps the sheet on two sides; null when even the smallest doesn't. */
export function sheetSize(stops: readonly SheetStop[]): number | null {
  // A row is never split, so the columns don't fill to the last line.
  const room = 2 * COLUMNS * COLUMN.high * 0.92
  for (let size = LARGEST; size >= SMALLEST; size -= 0.25) if (sheetHeight(stops, size) <= room) return size
  return null
}
