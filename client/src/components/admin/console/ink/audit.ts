/*
  Admin → Audit log under Nexora Ink (docs/redesign/06 §F16): filters in
  the address, the sentence for each action, and the before → after diff
  with secrets sealed. No '@/' imports (tests/redesign-admin-audit.test.js).
*/
import { auditLabel } from '../../auditLabels.ts'

export interface AuditFilters {
  /** Search by target. */
  q: string
  actor: string
  /** An action code or its first part ("user", "site.maintenance"). */
  action: string
  /** today | 7d | 30d, or empty for any time. */
  range: '' | 'today' | '7d' | '30d'
}

export const ACTION_GROUPS: { id: string; label: string }[] = [
  { id: 'user', label: 'Members' },
  { id: 'staff', label: 'Staff access' },
  { id: 'site', label: 'Site settings' },
  { id: 'ai', label: 'AI models' },
  { id: 'runner', label: 'Code runners' },
  { id: 'compilers', label: 'Public runners' },
  { id: 'announcement', label: 'Announcements' },
  { id: 'report', label: 'Reports' },
  { id: 'content', label: 'Content' },
  { id: 'system', label: 'System' },
  { id: 'users', label: 'Exports' },
  { id: 'audit', label: 'This log' },
]
export const RANGES: { id: AuditFilters['range']; label: string }[] = [
  { id: 'today', label: 'Today' },
  { id: '7d', label: 'Last 7 days' },
  { id: '30d', label: 'Last 30 days' },
]

const clean = (v: string | null, max = 60) => (v ?? '').trim().slice(0, max)

export function filtersFrom(p: URLSearchParams): AuditFilters {
  const r = p.get('range')
  return { q: clean(p.get('q')), actor: clean(p.get('actor')), action: clean(p.get('action')), range: r === 'today' || r === '7d' || r === '30d' ? r : '' }
}

/** The address (only what is set). */
export function toParams(f: AuditFilters): Record<string, string> {
  const out: Record<string, string> = {}
  if (f.q) out.q = f.q
  if (f.actor) out.actor = f.actor
  if (f.action) out.action = f.action
  if (f.range) out.range = f.range
  return out
}

const isoDay = (t: number) => new Date(t).toISOString().slice(0, 10)
/** The server's query: target, actor, action, and the range as from (a UTC date). */
export function toQuery(f: AuditFilters, now: number): Record<string, string> {
  const out: Record<string, string> = {}
  if (f.q) out.target = f.q
  if (f.actor) out.actor = f.actor
  if (f.action) out.action = f.action
  if (f.range) out.from = isoDay(now - (f.range === 'today' ? 0 : f.range === '7d' ? 6 : 29) * 86400000)
  return out
}

/** Linear-style chips for the filters that are on ("Action is Members"). */
export function chipsOf(f: AuditFilters): { key: keyof AuditFilters; text: string }[] {
  const out: { key: keyof AuditFilters; text: string }[] = []
  if (f.actor) out.push({ key: 'actor', text: `Actor is @${f.actor}` })
  if (f.action) out.push({ key: 'action', text: `Action is ${ACTION_GROUPS.find((g) => g.id === f.action)?.label ?? auditLabel(f.action)}` })
  if (f.range) out.push({ key: 'range', text: `Date is ${RANGES.find((r) => r.id === f.range)!.label.toLowerCase()}` })
  return out
}

/** "Changed a role · @ravi" — the label and, when there is one, the target. */
export function sentence(e: { action: string; target_type: string | null; target: string | null }): string {
  const t = targetText(e)
  return t ? `${auditLabel(e.action)} · ${t}` : auditLabel(e.action)
}
export function targetText(e: { target_type: string | null; target: string | null }): string {
  if (!e.target) return ''
  return e.target_type === 'user' ? `@${e.target}` : e.target
}

/** "just now", "5 min ago", "3 h ago", "2 days ago", then the date. */
export function relative(t: number, now: number): string {
  const s = Math.max(0, Math.round((now - t) / 1000))
  if (s < 60) return 'just now'
  if (s < 3600) return `${Math.round(s / 60)} min ago`
  if (s < 86400) return `${Math.round(s / 3600)} h ago`
  const d = Math.round(s / 86400)
  if (d < 14) return `${d} ${d === 1 ? 'day' : 'days'} ago`
  return new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

const SECRET = /(key|token|secret|password|passwd|pass|vapid|private|auth)/i
/** Never show a secret: a value under a secret-looking key prints as "sealed" (only last4 survives). */
export function sealed(key: string, v: unknown): unknown {
  if (/last4$/i.test(key)) return v
  return SECRET.test(key) && v != null && v !== '' ? 'sealed' : v
}

export type DiffRow = { key: string; before: string; after: string; changed: boolean }
const show = (v: unknown): string => (v === undefined ? '—' : v === null ? 'none' : typeof v === 'string' ? v : JSON.stringify(v))

/**
 * Before → after as rows: every key of either side, in order, values
 * printed (objects as JSON), secrets sealed, and whether it changed. A
 * side that is not an object is one row called "value".
 */
export function diffRows(before: unknown, after: unknown): DiffRow[] {
  const obj = (v: unknown) => v !== null && typeof v === 'object' && !Array.isArray(v)
  if (before == null && after == null) return []
  if (!obj(before) && !obj(after)) {
    const b = show(before ?? undefined)
    const a = show(after ?? undefined)
    return [{ key: 'value', before: b, after: a, changed: b !== a }]
  }
  const B = (obj(before) ? before : {}) as Record<string, unknown>
  const A = (obj(after) ? after : {}) as Record<string, unknown>
  const keys = [...new Set([...Object.keys(B), ...Object.keys(A)])]
  return keys.map((k) => {
    const b = show(k in B ? sealed(k, B[k]) : undefined)
    const a = show(k in A ? sealed(k, A[k]) : undefined)
    return { key: k, before: b, after: a, changed: b !== a }
  })
}

/** Long values are cut in the table and open with "Show all". */
export const LONG = 160
export const isLong = (s: string) => s.length > LONG
