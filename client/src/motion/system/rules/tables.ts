/* Page tables in levels, and the two kinds of table that are searched. */
/** The index at every level, the outer one first. */
export const split = (page: number, bits: number[]) => bits.map((b, k) => (page >> bits.slice(k + 1).reduce((x, y) => x + y, 0)) & ((1 << b) - 1))
/** Which tables there have to be: at each level the leading indices that lead to one. The outer table is always there. */
export function tables(pages: number[], bits: number[]): string[][] {
  return bits.map((_, k) => (k === 0 ? [''] : [...new Set(pages.map((p) => split(p, bits).slice(0, k).join('.')))].sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))))
}
export interface Owner { who: string; page: number }
/** The entries that are read until the right one is found; it is the last of them, unless `found` is missing. */
export function search(frames: (Owner | null)[], who: string, page: number, buckets?: number): { reads: number[]; found?: number } {
  const row = frames.flatMap((o, f) => (buckets === undefined ? [f] : o && o.page % buckets === page % buckets ? [f] : []))
  const k = row.findIndex((f) => frames[f]?.who === who && frames[f]?.page === page)
  return k < 0 ? { reads: row } : { reads: row.slice(0, k + 1), found: row[k] }
}
