/* A set as a box with things in it. A thing is a name or again a box; ∅ is an empty box. */
export type Thing = string | Thing[]
export const isSet = (t: Thing): t is Thing[] => Array.isArray(t)
export const say = (t: Thing): string => (isSet(t) ? (t.length ? `{${t.map(say).join(', ')}}` : '∅') : t)
/** The same set has the same key, in whatever order it was written. */
export const key = (t: Thing): string => (isSet(t) ? `{${t.map(key).sort().join(',')}}` : t)
export const same = (a: Thing, b: Thing) => key(a) === key(b)
export const has = (set: Thing, x: Thing) => isSet(set) && set.some((t) => same(t, x))
export const sub = (x: Thing, set: Thing) => isSet(x) && isSet(set) && x.every((t) => has(set, t))
export const depth = (t: Thing): number => (isSet(t) ? 1 + Math.max(0, ...t.map(depth)) : 0)
export const once = (l: Thing[]) => l.filter((t, i) => l.findIndex((u) => same(u, t)) === i)
export function power(set: Thing[]): Thing[] {
  const all = Array.from({ length: 2 ** set.length }, (_, m) => set.filter((_, i) => m & (1 << i)))
  return all.sort((a, b) => a.length - b.length)
}
export function readThing(source: string): Thing {
  const s = [...source.replace(/\s+/g, '').replace(/[φϕ]/g, '∅')]
  let i = 0
  const bad = (m: string): never => { throw new Error(m) }
  const one = (): Thing => {
    if (s[i] === '∅') { i++; return [] }
    if (s[i] === '{') {
      i++
      const list: Thing[] = []
      if (s[i] === '}') { i++; return list }
      for (;;) {
        list.push(one())
        const c = s[i++]
        if (c === '}') return once(list)
        if (c !== ',') bad(c ? 'Put a comma between two things.' : 'A box is not closed: } is missing.')
      }
    }
    let name = ''
    while (s[i] && /[a-z0-9]/i.test(s[i])) name += s[i++]
    if (!name) bad(s[i] ? `“${s[i]}” cannot stand here.` : 'Something is missing at the end.')
    if (name.length > 3) bad('Names of at most three letters or digits.')
    return name
  }
  const t = one()
  if (i < s.length) bad('There is something after the last }.')
  return t
}
const sizeOf = (t: Thing): number => (isSet(t) ? 1 + t.reduce((n, x) => n + sizeOf(x), 0) : 1)
export function readBox(source: string): Thing[] {
  const t = readThing(source)
  if (!isSet(t)) throw new Error('A set begins with { and ends with }.')
  if (sizeOf(t) > 26 || depth(t) > 5) throw new Error('This is too much for the table. Take fewer things.')
  return t
}

export type Ask = 'in' | 'sub' | 'inP' | 'subP'
/** The verdict, its reason, and the things that show it. */
export function verdict(ask: Ask, x: Thing, set: Thing[], name = 'A'): { ok: boolean; why: string; lit: Thing[]; bad?: Thing } {
  const X = say(x)
  if (ask === 'in') {
    if (has(set, x)) return { ok: true, why: `${X} itself lies in the box ${name}. It is one of its ${set.length === 1 ? 'things' : `${set.length} things`}.`, lit: [x] }
    const deeper = (t: Thing): boolean => isSet(t) && t.some((u) => same(u, x) || deeper(u))
    return { ok: false, why: deeper(set) ? `${X} lies one box further in. Only what lies directly in ${name} counts.` : `Nothing that lies directly in ${name} is ${X}.`, lit: [] }
  }
  if (ask === 'sub') {
    if (!isSet(x)) return { ok: false, why: `${X} is a thing, not a box, so it has no contents to compare.`, lit: [] }
    if (!x.length) return { ok: true, why: `∅ is empty: there is nothing in it that could be missing from ${name}.`, lit: [] }
    const miss = x.find((t) => !has(set, t))
    return miss === undefined ? { ok: true, why: `Open ${X}: everything in it also lies directly in ${name}.`, lit: x } : { ok: false, why: `Open ${X}: it holds ${say(miss)}, and that does not lie directly in ${name}.`, lit: x.filter((t) => has(set, t)), bad: miss }
  }
  if (ask === 'inP') { const v = verdict('sub', x, set, name); return { ...v, why: `P(${name}) holds exactly the subsets of ${name}. ${v.why}` } }
  if (!isSet(x)) return { ok: false, why: `${X} is a thing, not a box, so it is a subset of nothing.`, lit: [] }
  if (!x.length) return { ok: true, why: `∅ is a subset of every set, so of P(${name}) too.`, lit: [] }
  const miss = x.find((t) => !sub(t, set))
  return miss === undefined ? { ok: true, why: `Everything in ${X} is itself a subset of ${name}, so it lies in P(${name}).`, lit: x } : { ok: false, why: `${X} holds ${say(miss)}, and ${say(miss)} is no subset of ${name}${isSet(miss) ? '' : ': it is not even a set'}.`, lit: [], bad: miss }
}

export interface Spot { path: string; thing: Thing; x: number; z: number; /** Height of the floor it stands on. */ y: number; w: number; d: number; tall: number; level: number }
const [GAP, EDGE] = [0.2, 0.13]
interface Room { w: number; d: number; tall: number; rows?: { kids: { thing: Thing; room: Room }[]; w: number; d: number }[] }
/** The things in rows, one after the other, as close to the shape of the picture as they go. */
function room(t: Thing): Room {
  if (!isSet(t)) return { w: 0.86, d: 0.86, tall: 0.2 }
  if (!t.length) return { w: 1.1, d: 1.1, tall: 0.4 }
  const kids = t.map((thing) => ({ thing, room: room(thing) }))
  const tall = Math.max(...kids.map((k) => k.room.tall)) * 0.9 + 0.22
  let best: Room | null = null
  for (let most = 1; most <= kids.length; most++) {
    // Rows no longer than the first `most` things.
    const long = kids.slice(0, most).reduce((n, k) => n + k.room.w + GAP, 0)
    const rows: NonNullable<Room['rows']> = []
    for (const k of kids) {
      const last = rows.at(-1)
      if (last && last.w + GAP + k.room.w <= long) { last.kids.push(k); last.w += GAP + k.room.w; last.d = Math.max(last.d, k.room.d) } else rows.push({ kids: [k], w: k.room.w, d: k.room.d })
    }
    const now = { w: Math.max(...rows.map((r) => r.w)) + 2 * (GAP / 2 + EDGE), d: rows.reduce((n, r) => n + r.d + GAP, -GAP) + 2 * (GAP / 2 + EDGE), tall, rows }
    if (!best || Math.max(now.w / 1.5, now.d) < Math.max(best.w / 1.5, best.d) - 0.01) best = now
  }
  return best!
}
/** Where everything stands: the box itself first, then what lies in it. A path holds the number of each thing in its box. */
export function plan(t: Thing): Spot[] {
  const out: Spot[] = []
  const go = (thing: Thing, r: Room, path: string, x: number, z: number, y: number, level: number) => {
    out.push({ path, thing, x, z, y, w: r.w, d: r.d, tall: r.tall, level })
    let [at, i] = [z - r.d / 2 + GAP / 2 + EDGE, 0]
    for (const row of r.rows ?? []) {
      let left = x - row.w / 2
      for (const k of row.kids) { go(k.thing, k.room, `${path}.${i++}`, left + k.room.w / 2, at + row.d / 2, y + 0.06, level + 1); left += k.room.w + GAP }
      at += row.d + GAP
    }
  }
  go(t, room(t), '0', 0, 0, 0, 0)
  return out
}
