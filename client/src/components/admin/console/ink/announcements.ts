/*
  Admin → Announcements under Nexora Ink (docs/redesign/06 §F8): the pure
  words and rules. No '@/' imports (tests/redesign-admin-announcements.test.js).
*/

export type Kind = 'banner' | 'broadcast'
export type Tone = 'info' | 'success' | 'warning'
export type Ends = 'never' | '1d' | '1w' | 'custom'

export const TONES: { value: Tone; label: string }[] = [
  { value: 'info', label: 'Info' },
  { value: 'success', label: 'Success' },
  { value: 'warning', label: 'Warning' },
]
export const ENDS: { value: Ends; label: string }[] = [
  { value: 'never', label: 'Never' },
  { value: '1d', label: '1 day' },
  { value: '1w', label: '1 week' },
  { value: 'custom', label: 'Custom' },
]
export const MESSAGE_MAX = 200

/** The server's `hours`: null for never, else whole hours (custom is days, 1 to 365). */
export function hoursFor(ends: Ends, customDays: string): number | null | 'bad' {
  if (ends === 'never') return null
  if (ends === '1d') return 24
  if (ends === '1w') return 168
  const d = Number(customDays)
  if (!Number.isFinite(d) || d < 1 || d > 365 || Math.round(d) !== d) return 'bad'
  return d * 24
}

/** A link the server will take: a path like /contests, or an http(s) address. */
export function linkOk(v: string): boolean {
  const s = v.trim()
  if (!s) return true
  if (s.startsWith('/') && !s.startsWith('//')) return true
  try {
    const u = new URL(s)
    return u.protocol === 'https:' || u.protocol === 'http:'
  } catch {
    return false
  }
}

export interface Draft {
  kind: Kind
  title: string
  body: string
  link: string
  tone: Tone
  ends: Ends
  customDays: string
  pinned: boolean
}
export const BLANK: Draft = { kind: 'banner', title: '', body: '', link: '', tone: 'info', ends: 'never', customDays: '3', pinned: false }

/** What's wrong with the draft, field by field (empty when it can be sent). */
export function problems(d: Draft): Partial<Record<'body' | 'link' | 'customDays' | 'title', string>> {
  const out: Partial<Record<'body' | 'link' | 'customDays' | 'title', string>> = {}
  const b = d.body.trim()
  if (b.length < 2) out.body = 'Write the message (at least 2 characters).'
  else if (b.length > MESSAGE_MAX) out.body = `Keep it to ${MESSAGE_MAX} characters.`
  if (d.title.trim().length > 120) out.title = 'Keep the title to 120 characters.'
  if (!linkOk(d.link)) out.link = 'Use a path like /contests or an address starting with https://.'
  if (d.ends === 'custom' && hoursFor('custom', d.customDays) === 'bad') out.customDays = 'Between 1 and 365 whole days.'
  return out
}

/** The request body for POST /api/admin/announcements. */
export function toRequest(d: Draft) {
  const h = hoursFor(d.ends, d.customDays)
  return {
    kind: d.kind,
    title: d.title.trim(),
    body: d.body.trim(),
    link: d.link.trim() || null,
    tone: d.tone,
    hours: h === 'bad' ? null : h,
    pinned: d.kind === 'banner' && d.pinned,
  }
}

/** "Send to 4,210 members? This can't be unsent." */
export function sendQuestion(members: number | null): string {
  return members == null ? "Send to every member? This can't be unsent." : `Send to ${members.toLocaleString('en-IN')} ${members === 1 ? 'member' : 'members'}? This can't be unsent.`
}

export interface Posted {
  id: number
  kind: Kind
  title: string | null
  body: string
  link: string | null
  tone: Tone
  pinned: number
  active: number
  expires_at: number | null
  created_by: string
  created_at: number
}

/** "Live · ends in 3 d", "Live", "Ended", "Turned off", "Sent" (broadcasts). */
export function stateOf(a: Pick<Posted, 'kind' | 'active' | 'expires_at'>, now: number): { live: boolean; text: string } {
  if (a.kind === 'broadcast') return { live: false, text: 'Sent' }
  if (!a.active) return { live: false, text: 'Turned off' }
  if (a.expires_at != null && a.expires_at <= now) return { live: false, text: 'Ended' }
  if (a.expires_at == null) return { live: true, text: 'Live' }
  const h = Math.max(1, Math.round((a.expires_at - now) / 3600000))
  return { live: true, text: `Live · ends in ${h < 48 ? `${h} h` : `${Math.round(h / 24)} d`}` }
}
