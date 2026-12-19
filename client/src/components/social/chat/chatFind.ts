/*
  Search inside one chat (⌘F, docs/redesign/05-social-live-ai.md §8.5): pure
  parts, so node tests can check them. Hits come newest first; Enter goes to
  the next older one, Shift+Enter back to a newer one, and both wrap.
*/

/** The hit to show after a step (`dir` 1 = older, -1 = newer), wrapping at either end. */
export function stepFind(i: number, n: number, dir: 1 | -1): number {
  if (n <= 0) return -1
  if (i < 0) return dir === 1 ? 0 : n - 1
  return (((i + dir) % n) + n) % n
}

/** The count beside the field: "3 of 12", "No matches", or nothing while too short or busy. */
export function findLabel(i: number, n: number, q: string, busy: boolean): string {
  if (q.trim().length < 2 || busy) return ''
  if (n === 0) return 'No matches'
  return `${Math.max(1, i + 1)} of ${n}`
}

/** ⌘F (Mac) or Ctrl+F, with no other modifier. */
export function isFindKey(e: { key: string; metaKey: boolean; ctrlKey: boolean; altKey: boolean; shiftKey: boolean }): boolean {
  return (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'f'
}
