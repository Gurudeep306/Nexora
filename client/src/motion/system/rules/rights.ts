/* Who may do what: one table, kept as it is, or cut by columns (a list at each object), or by rows (tickets of each user). */
export type Matrix = Record<string, Record<string, string>>
export type Kept = 'table' | 'lists' | 'tickets'
export interface Look { who: string; obj: string }
/** Every entry that is looked at, in order, until the answer is known. */
export function ask(m: Matrix, kept: Kept, who: string, obj: string, op: string): { ok: boolean; looks: Look[] } {
  const ok = (m[who][obj] ?? '').includes(op)
  if (kept === 'table') return { ok, looks: [{ who, obj }] }
  const all: Look[] = kept === 'lists' ? Object.keys(m).filter((w) => m[w][obj]).map((w) => ({ who: w, obj })) : Object.keys(m[who]).filter((o) => m[who][o]).map((o) => ({ who, obj: o }))
  const k = all.findIndex((l) => l.who === who && l.obj === obj)
  return { ok, looks: k < 0 ? all : all.slice(0, k + 1) }
}
/** Take everybody's rights on one object away: the entries looked at, and those that go. */
export function clear(m: Matrix, kept: Kept, obj: string): { looks: Look[]; gone: Look[] } {
  const users = Object.keys(m)
  const gone = users.filter((w) => m[w][obj]).map((w) => ({ who: w, obj }))
  if (kept === 'table') return { looks: users.map((w) => ({ who: w, obj })), gone }
  if (kept === 'lists') return { looks: gone, gone }
  return { looks: users.flatMap((w) => ask(m, 'tickets', w, obj, '').looks), gone }
}
