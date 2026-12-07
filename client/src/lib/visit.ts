/*
  A per-device visit counter for pages whose suggestions should feel new each
  time you come back (Home, owner's ask 2026-12: "not static, it should change
  regularly"). Each call counts one visit of that page; storage that is blocked
  (private window) falls back to a time-based number, so picks still change.
*/
const KEY = 'nexora:visits'

export function bumpVisit(scope: string): number {
  try {
    const all = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Record<string, number>
    const n = (Number(all[scope]) || 0) + 1
    all[scope] = n
    localStorage.setItem(KEY, JSON.stringify(all))
    return n
  } catch {
    return Math.floor(Date.now() / 60_000)
  }
}
