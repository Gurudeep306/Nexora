/*
  The admin Users page's rules under Nexora Ink (docs/redesign/06 §F3), free
  of React so they can be tested: the filters and their chips ("Role is
  Admin"), the address that holds them, each member's status line, the
  "last seen" wording and the summary after acting on several members.
*/

export type FilterField = 'role' | 'status' | 'joined' | 'seen'
export type Sort = 'joined' | 'seen' | 'name'

export interface UserFilters {
  q: string
  role: string
  status: string
  joined: string
  seen: string
  sort: Sort
}

export const FILTER_FIELDS: { id: FilterField; label: string; options: { value: string; label: string }[] }[] = [
  {
    id: 'role',
    label: 'Role',
    options: [
      { value: 'owner', label: 'Owner' },
      { value: 'admin', label: 'Admin' },
      { value: 'moderator', label: 'Moderator' },
      { value: 'teacher', label: 'Teacher' },
      { value: 'member', label: 'Member' },
    ],
  },
  {
    id: 'status',
    label: 'Status',
    options: [
      { value: 'active', label: 'Not banned' },
      { value: 'banned', label: 'Suspended or banned' },
      { value: 'verified', label: 'Verified' },
      { value: 'early', label: 'Early access' },
    ],
  },
  {
    id: 'joined',
    label: 'Joined',
    options: [
      { value: '1', label: 'today' },
      { value: '7', label: 'in the last 7 days' },
      { value: '30', label: 'in the last 30 days' },
    ],
  },
  {
    id: 'seen',
    label: 'Last seen',
    options: [
      { value: '1', label: 'today' },
      { value: '7', label: 'in the last 7 days' },
      { value: '30', label: 'in the last 30 days' },
    ],
  },
]

const SORTS: Sort[] = ['joined', 'seen', 'name']

/** The filters an address holds; anything unknown is dropped. */
export function filtersFrom(params: URLSearchParams): UserFilters {
  const pick = (id: FilterField) => {
    const v = params.get(id) ?? ''
    return FILTER_FIELDS.find((f) => f.id === id)?.options.some((o) => o.value === v) ? v : ''
  }
  const sort = params.get('sort') as Sort
  return { q: (params.get('q') ?? '').slice(0, 60), role: pick('role'), status: pick('status'), joined: pick('joined'), seen: pick('seen'), sort: SORTS.includes(sort) ? sort : 'joined' }
}

/** "Role is Admin", "Joined in the last 7 days". */
export function chipLabel(id: FilterField, value: string): string {
  const f = FILTER_FIELDS.find((x) => x.id === id)
  const o = f?.options.find((x) => x.value === value)
  if (!f || !o) return ''
  return id === 'role' || id === 'status' ? `${f.label} is ${o.label}` : `${f.label} ${o.label}`
}

export const activeFilters = (f: UserFilters) => FILTER_FIELDS.filter((x) => f[x.id]).map((x) => ({ id: x.id, value: f[x.id], label: chipLabel(x.id, f[x.id]) }))

/** The server's query for the list and the CSV (the server reads "seen", as the export does). */
export function toQuery(f: UserFilters, extra: Record<string, string | number> = {}): Record<string, string | number> {
  const out: Record<string, string | number> = {}
  if (f.q) out.q = f.q
  for (const k of ['role', 'status', 'joined', 'seen'] as const) if (f[k]) out[k] = f[k]
  if (f.sort !== 'joined') out.sort = f.sort
  return { ...out, ...extra }
}

export const queryString = (q: Record<string, string | number>) => new URLSearchParams(Object.entries(q).map(([k, v]) => [k, String(v)])).toString()

export interface StatusLine {
  tone: 'ok' | 'off' | 'warn' | 'err'
  label: string
}

/** One status per member: banned or suspended first, then online, else active. */
export function statusOf(u: { status?: string; ban?: { kind?: string; until?: string | null } | null }, now = Date.now()): StatusLine {
  if (u.ban) {
    if (u.ban.until) {
      const until = new Date(u.ban.until)
      return { tone: 'warn', label: `Suspended until ${until.getTime() - now < 864e5 * 300 ? until.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : until.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}` }
    }
    return { tone: 'err', label: 'Banned' }
  }
  if (u.status === 'online') return { tone: 'ok', label: 'Online now' }
  return { tone: 'off', label: 'Active' }
}

/** Relative under 7 days ("3 h ago", "yesterday"), a date after ("14 Mar 2026"); blank when unknown. */
export function seenLabel(iso: string | null | undefined, now = Date.now()): string {
  if (!iso) return ''
  const t = new Date(iso).getTime()
  if (!Number.isFinite(t)) return ''
  const s = Math.max(0, (now - t) / 1000)
  if (s < 60) return 'just now'
  if (s < 3600) return `${Math.floor(s / 60)} min ago`
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`
  if (s < 2 * 86400) return 'yesterday'
  if (s < 7 * 86400) return `${Math.floor(s / 86400)} days ago`
  return new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

/** "Suspended 3. 1 failed: @x (the owner can't be suspended)." */
export function bulkSummary(done: string, ok: number, failed: { username: string; why: string }[]): string {
  const head = `${done} ${ok}.`
  if (!failed.length) return head
  const list = failed.slice(0, 3).map((f) => `@${f.username}${f.why ? ` (${f.why})` : ''}`).join(', ')
  return `${head} ${failed.length} failed: ${list}${failed.length > 3 ? '…' : ''}.`
}
