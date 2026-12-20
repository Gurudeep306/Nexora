/*
  Explore under Nexora Ink (docs/redesign/03-learn.md §B3): the search rules.
  Pure, with no imports from the app, so tests/ink-explore.test.js can load
  this file directly.
*/

export interface Findable {
  id: string
  name: string
  what: string
  where: string
  tags?: string
  syn?: string
  added?: string
}

export interface Grouped<F extends Findable> {
  id: string
  title: string
  items: F[]
}

/** The words of a search, lower case, without empty ones. */
export function terms(q: string): string[] {
  return q
    .toLowerCase()
    .split(/\s+/)
    .map((t) => t.trim())
    .filter(Boolean)
}

/** Every word must appear in the name, line, place, tags, synonyms or group. */
export function matches(f: Findable, group: string, words: string[]): boolean {
  if (!words.length) return true
  const hay = `${f.name} ${f.what} ${f.where} ${f.tags ?? ''} ${f.syn ?? ''} ${group}`.toLowerCase()
  return words.every((w) => hay.includes(w))
}

/** The groups with only their matching rows; empty groups drop out. */
export function filterGroups<F extends Findable, G extends Grouped<F>>(groups: G[], q: string): G[] {
  const words = terms(q)
  if (!words.length) return groups
  return groups.map((g) => ({ ...g, items: g.items.filter((f) => matches(f, g.title, words)) })).filter((g) => g.items.length > 0)
}

/** A text cut into plain and matched parts, for <mark>. */
export function highlight(text: string, words: string[]): { text: string; hit: boolean }[] {
  const ws = words.filter((w) => w.length > 1)
  if (!ws.length) return [{ text, hit: false }]
  const esc = ws.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).sort((a, b) => b.length - a.length)
  const re = new RegExp(`(${esc.join('|')})`, 'gi')
  const out: { text: string; hit: boolean }[] = []
  let last = 0
  for (const m of text.matchAll(re)) {
    const i = m.index ?? 0
    if (i > last) out.push({ text: text.slice(last, i), hit: false })
    out.push({ text: m[0], hit: true })
    last = i + m[0].length
  }
  if (last < text.length) out.push({ text: text.slice(last), hit: false })
  return out
}

const NEW_DAYS = 30

/** Added within the last 30 days. */
export function isNew(added: string | undefined, now: Date): boolean {
  if (!added) return false
  const t = Date.parse(`${added}T00:00:00`)
  if (!Number.isFinite(t)) return false
  const days = (now.getTime() - t) / 86_400_000
  return days >= 0 && days < NEW_DAYS
}

/** The Most used rows, in the given order, from whatever groups hold them. */
export function mostUsed<F extends Findable>(groups: Grouped<F>[], ids: string[]): F[] {
  const all = new Map(groups.flatMap((g) => g.items.map((f) => [f.id, f] as const)))
  return ids.map((id) => all.get(id)).filter((f): f is F => !!f)
}

/** "12 features", "1 feature". */
export function countLine(n: number): string {
  return `${n} ${n === 1 ? 'feature' : 'features'}`
}

/** "Courses → Data Structures" becomes "Courses › Data Structures" (03 §B3: Inter, never mono). */
export function whereLine(where: string): string {
  return where.replace(/\s*→\s*/g, ' › ')
}

/** Each group's area colour (components/ink/areas.ts names; kept as plain strings so this file stays import-free). */
export const GROUP_AREA: Record<string, 'learn' | 'practice' | 'gate' | 'community' | 'engineering' | 'progress' | 'career'> = {
  learn: 'learn',
  code: 'practice',
  gate: 'gate',
  together: 'community',
  ai: 'engineering',
  you: 'progress',
  career: 'career',
}

/** The groups shown for a category chip: all of them, or the one named (an unknown name shows all). */
export function inGroup<G extends { id: string }>(groups: G[], only: string | null | undefined): G[] {
  if (!only) return groups
  const one = groups.filter((g) => g.id === only)
  return one.length ? one : groups
}
