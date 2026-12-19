/** Pages whose address is closest to a missing one (docs/redesign/06 D1), by edit distance. */
export interface PageRef {
  label: string
  hint: string
  to: string
}

export function editDistance(a: string, b: string): number {
  if (a === b) return 0
  const row = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0]
    row[0] = i
    for (let j = 1; j <= b.length; j++) {
      const tmp = row[j]
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1))
      prev = tmp
    }
  }
  return row[b.length]
}

const norm = (p: string) => p.toLowerCase().replace(/[?#].*$/, '').replace(/\/+$/, '') || '/'

/**
 * Up to `n` pages near `path`: a page whose address starts the missing one
 * (a deeper path under it) counts as close; otherwise the edit distance must
 * be at most a third of the longer address, so unrelated pages never show.
 */
export function closestPages(path: string, pages: PageRef[], n = 3): PageRef[] {
  const p = norm(path)
  const seen = new Set<string>()
  const scored: { page: PageRef; d: number }[] = []
  for (const page of pages) {
    const to = norm(page.to)
    if (to === '/' || seen.has(to)) continue
    seen.add(to)
    const prefix = p.startsWith(`${to}/`)
    const d = prefix ? 0.5 : editDistance(p, to)
    if (prefix || d <= Math.max(2, Math.floor(Math.max(p.length, to.length) / 3))) scored.push({ page, d })
  }
  return scored
    .sort((a, b) => a.d - b.d || b.page.to.length - a.page.to.length)
    .slice(0, n)
    .map((s) => s.page)
}
