// Rules for Community's People sections under Nexora Ink (docs/redesign/05 §4–§6).
// Dependency-free so tests/redesign-social-people.test.js can import it directly.

export type FriendsView = 'friends' | 'requests' | 'sent'

interface Named {
  username: string
  display_name?: string | null
}

/** Online friends first, then by name (case- and accent-insensitive). */
export function sortFriends<T extends Named>(list: T[], online: (f: T) => boolean): T[] {
  const name = (f: T) => (f.display_name || f.username).toLocaleLowerCase()
  return [...list].sort((a, b) => Number(online(b)) - Number(online(a)) || name(a).localeCompare(name(b), undefined, { sensitivity: 'base' }))
}

/** "12 friends · 4 online" (no "0 online"). */
export function friendsFact(total: number, online: number): string {
  const head = `${total} ${total === 1 ? 'friend' : 'friends'}`
  return online > 0 ? `${head} · ${online} online` : head
}

export type Metric = 'solved' | 'lessons' | 'days'
export type Period = 'week' | 'month' | 'all'
export type Scope = 'everyone' | 'friends'

export const METRICS: { id: Metric; label: string; unit: string }[] = [
  { id: 'solved', label: 'Solved', unit: 'Solved' },
  { id: 'lessons', label: 'Lessons done', unit: 'Lessons' },
  { id: 'days', label: 'Active days', unit: 'Days' },
]
export const PERIODS: { id: Period; label: string }[] = [
  { id: 'week', label: 'This week' },
  { id: 'month', label: 'This month' },
  { id: 'all', label: 'All time' },
]
export const SCOPES: { id: Scope; label: string }[] = [
  { id: 'everyone', label: 'Everyone' },
  { id: 'friends', label: 'Friends' },
]

const pick = <T extends string>(v: string | null, list: { id: T }[], d: T): T => (list.some((x) => x.id === v) ? (v as T) : d)

/** The board's choice from the address (?metric=&period=&scope=), defaulting to Solved, this week, everyone. */
export function boardQuery(get: (k: string) => string | null): { metric: Metric; period: Period; scope: Scope } {
  return { metric: pick(get('metric'), METRICS, 'solved'), period: pick(get('period'), PERIODS, 'week'), scope: pick(get('scope'), SCOPES, 'everyone') }
}

/** Whether your own row needs pinning under the table: you are ranked but not among the rows shown. */
export function pinYou(rows: Named[], you: Named | null): boolean {
  return !!you && !rows.some((r) => r.username === you.username)
}

/** The board's one empty sentence, or null when it has rows worth showing. */
export function boardEmpty(rows: Named[], me: string, scope: Scope, period: Period): string | null {
  const when = period === 'week' ? ' this week' : period === 'month' ? ' this month' : ''
  if (rows.length === 0) return scope === 'friends' ? 'Add friends to compare.' : `No one has done this yet${when}.`
  if (rows.length === 1 && rows[0].username === me) return scope === 'friends' ? 'Add friends to compare.' : `Only you so far${when}.`
  return null
}

/** "3 open" / "1 open" for the Rooms header. */
export function roomsFact(n: number): string | undefined {
  return n > 0 ? `${n} open` : undefined
}
