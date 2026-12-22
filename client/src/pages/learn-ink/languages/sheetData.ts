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
const COLUMN = { wide: 60, high: 255 } // mm, inside the margins and under the heading
const LARGEST = 8.5
const SMALLEST = 5.5
const LINE = 1.35

/** The height of the sheet in mm, set in `size` points as one column. */
export function sheetHeight(stops: readonly SheetStop[], size: number): number {
  const em = size * PT
  const chars = Math.floor(COLUMN.wide / (em * 0.6))
  let height = 0
  for (const s of stops) {
    height += 2.9 * em
    for (const r of s.rows) {
      const lines = r.code.flatMap((c) => c.split('\n'))
      const code = lines.reduce((n, l) => n + Math.max(1, Math.ceil(l.length / chars)), 0) * LINE
      // A name and one short line of code share a line.
      const beside = lines.length === 1 && r.title.length * 0.5 * 0.92 + 1 + lines[0].length * 0.6 <= COLUMN.wide / em
      height += ((beside ? 0 : 1.25) + code + 0.4) * em
    }
  }
  return height
}

/** The largest type, in points, that keeps the sheet on two sides; null when even the smallest doesn't. */
export function sheetSize(stops: readonly SheetStop[]): number | null {
  // A row is never split, so the columns don't fill to the last line.
  const room = 2 * COLUMNS * COLUMN.high * 0.95
  for (let size = LARGEST; size >= SMALLEST; size -= 0.25) if (sheetHeight(stops, size) <= room) return size
  return null
}
