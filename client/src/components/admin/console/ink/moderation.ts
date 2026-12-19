/*
  Admin → Moderation under Nexora Ink (docs/redesign/06 §F5), free of React
  so it can be tested: the filters the address holds (?status=&type=&reason=&r=),
  their chips, a report's row words and the author's record as plain lines.
*/

export type ReportStatus = 'open' | 'resolved' | 'dismissed' | 'all'
export const STATUSES: { id: ReportStatus; label: string }[] = [
  { id: 'open', label: 'Open' },
  { id: 'resolved', label: 'Resolved' },
  { id: 'dismissed', label: 'Dismissed' },
  { id: 'all', label: 'All' },
]

export interface ModFilters {
  status: ReportStatus
  type: string
  reason: string
  r: number | null
}

const TYPE_RE = /^[a-z][a-z0-9_]{1,31}$/
const REASON_RE = /^[a-z][a-z_ -]{0,39}$/i

export function modFiltersFrom(params: URLSearchParams): ModFilters {
  const s = params.get('status') as ReportStatus
  const type = params.get('type') ?? ''
  const reason = params.get('reason') ?? ''
  const r = Number(params.get('r'))
  return {
    status: STATUSES.some((x) => x.id === s) ? s : 'open',
    type: TYPE_RE.test(type) ? type : '',
    reason: REASON_RE.test(reason) ? reason : '',
    r: Number.isInteger(r) && r > 0 ? r : null,
  }
}

/** The address for a set of filters; Open is the default and is left out. */
export function modParams(f: ModFilters): URLSearchParams {
  const p = new URLSearchParams()
  if (f.status !== 'open') p.set('status', f.status)
  if (f.type) p.set('type', f.type)
  if (f.reason) p.set('reason', f.reason)
  if (f.r) p.set('r', String(f.r))
  return p
}

export const reasonLabel = (r: string) => (r ? r.charAt(0).toUpperCase() + r.slice(1).replace(/_/g, ' ') : '')

/** "Kind is Message", "Reason is Spam". */
export function modChips(f: ModFilters, typeLabel: (t: string) => string): { id: 'type' | 'reason'; label: string }[] {
  const out: { id: 'type' | 'reason'; label: string }[] = []
  if (f.type) out.push({ id: 'type', label: `Kind is ${typeLabel(f.type)}` })
  if (f.reason) out.push({ id: 'reason', label: `Reason is ${reasonLabel(f.reason)}` })
  return out
}

export const reportedBy = (n: number) => (n > 1 ? `Reported by ${n}` : 'Reported once')

export interface AuthorRecord {
  username: string
  joined_at: string | number | null
  prior_reports: number
  prior_removals: number
  warnings: number
  ban: { kind: string; until: number | null } | null
}

const times = (n: number, one: string, many: string) => (n === 1 ? one : `${many.replace('#', String(n))}`)

function day(v: string | number | null): string {
  if (v == null || v === '') return ''
  const t = typeof v === 'number' ? v : Date.parse(/^\d{4}-\d\d-\d\d \d/.test(v) ? v.replace(' ', 'T') + 'Z' : v)
  return Number.isFinite(t) ? new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : ''
}

/** The author's record as short lines: joined, earlier reports, removals, warnings, a ban now. */
export function insightLines(a: AuthorRecord | null, reportsHere: number): string[] {
  const lines = [reportsHere > 1 ? `This was reported ${reportsHere} times` : 'This was reported once']
  if (!a) return lines
  const joined = day(a.joined_at)
  if (joined) lines.push(`@${a.username} joined ${joined}`)
  lines.push(a.prior_reports ? times(a.prior_reports, '1 earlier report about other content', '# earlier reports about other content') : 'No earlier reports')
  if (a.prior_removals) lines.push(times(a.prior_removals, '1 post or message removed before', '# posts or messages removed before'))
  if (a.warnings) lines.push(times(a.warnings, 'Warned once', 'Warned # times'))
  if (a.ban) lines.push(a.ban.kind === 'suspend' && a.ban.until ? `Suspended until ${day(a.ban.until)}` : 'Banned now')
  return lines
}

/** After a report leaves the list, the next one to show: the one below it, else the one above. */
export function nextAfter(ids: number[], gone: number): number | null {
  const i = ids.indexOf(gone)
  if (i < 0) return ids[0] ?? null
  return ids[i + 1] ?? ids[i - 1] ?? null
}
