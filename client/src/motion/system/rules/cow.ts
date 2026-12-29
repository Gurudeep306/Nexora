/* Copy-on-write for a parent and one child. The second engine is in _checks/os/_memory.py. */
export interface Entry { frame: number; free: boolean }
export interface Both { p: Entry[]; c?: Entry[]; frames: { page: number; version: number; users: number }[] }

export const start = (n: number): Both => ({ p: Array.from({ length: n }, (_, k) => ({ frame: k, free: true })), frames: Array.from({ length: n }, (_, page) => ({ page, version: 0, users: 1 })) })
export const fork = (s: Both): Both => ({ p: s.p.map((e) => ({ ...e, free: false })), c: s.p.map((e) => ({ ...e, free: false })), frames: s.frames.map((f) => ({ ...f, users: 2 })) })
/** copy: the page is shared, so the writer gets its own. last: it traps, but nobody else is left. own: nothing special. */
export function write(s: Both, who: 'p' | 'c', page: number): { now: Both; what: 'copy' | 'last' | 'own' } {
  const now: Both = { p: s.p.map((e) => ({ ...e })), c: s.c?.map((e) => ({ ...e })), frames: s.frames.map((f) => ({ ...f })) }
  const e = now[who]![page]
  if (e.free) return { now, what: 'own' }
  e.free = true
  const f = now.frames[e.frame]
  if (f.users === 1) return { now, what: 'last' }
  f.users--
  e.frame = now.frames.length
  now.frames.push({ page, version: 1, users: 1 })
  return { now, what: 'copy' }
}
