/*
  Rules for Admin → Settings under Nexora Ink (docs/redesign/06 §F9). No
  imports, so the server tests can load this file directly.
*/
export type SettingsTab = 'general' | 'access' | 'email' | 'appearance' | 'integrations'
export const SETTINGS_TABS: { id: SettingsTab; label: string }[] = [
  { id: 'general', label: 'General' },
  { id: 'access', label: 'Access' },
  { id: 'email', label: 'Email' },
  { id: 'appearance', label: 'Appearance' },
  { id: 'integrations', label: 'Integrations' },
]
export function tabFrom(v: string | null): SettingsTab {
  return SETTINGS_TABS.some((t) => t.id === v) ? (v as SettingsTab) : 'general'
}

export type SiteStatus = 'public' | 'private' | 'maintenance'
/** One word for the site: private wins, then maintenance (the banner or the full page), else public. */
export function siteStatus(s: { private_mode: { enabled: boolean }; maintenance: { enabled: boolean; full: boolean } }): SiteStatus {
  if (s.private_mode.enabled) return 'private'
  if (s.maintenance.enabled || s.maintenance.full) return 'maintenance'
  return 'public'
}

/** The calls that move the site from one status to another, in order. */
export function statusCalls(
  from: { private_mode: { enabled: boolean; message: string }; maintenance: { enabled: boolean; message: string; full: boolean } },
  to: SiteStatus,
): { path: string; body: Record<string, unknown> }[] {
  const calls: { path: string; body: Record<string, unknown> }[] = []
  const pm = (enabled: boolean) => ({ path: '/api/admin/site/private-mode', body: { enabled, message: from.private_mode.message } })
  const mt = (enabled: boolean, full: boolean) => ({ path: '/api/admin/site/maintenance', body: { enabled, message: from.maintenance.message, full } })
  const maint = from.maintenance.enabled || from.maintenance.full
  if (to === 'private') {
    if (maint) calls.push(mt(false, false))
    if (!from.private_mode.enabled) calls.push(pm(true))
  } else if (to === 'maintenance') {
    if (from.private_mode.enabled) calls.push(pm(false))
    if (!from.maintenance.enabled) calls.push(mt(true, from.maintenance.full))
  } else {
    if (from.private_mode.enabled) calls.push(pm(false))
    if (maint) calls.push(mt(false, false))
  }
  return calls
}

/** "67 of 280" while typing; the count turns to a warning past 95%. */
export function charCount(n: number, max: number): { text: string; warn: boolean } {
  return { text: `${n} of ${max}`, warn: n > max * 0.95 }
}

export type EmailState = { provider: 'brevo' | 'resend' | null; configured: boolean; keyLast4: string }
/** The email status in words, with a tone for its dot. */
export function emailStatus(e: EmailState | undefined): { tone: 'ok' | 'warn' | 'off'; label: string; line: string } {
  if (!e || !e.provider) return { tone: 'off', label: 'Off', line: "Members see: email isn't set up; ask staff for a link." }
  if (!e.configured) return { tone: 'warn', label: 'Not finished', line: 'Add the key and the sender address, then send a test.' }
  return { tone: 'ok', label: 'Working', line: `Sending through ${e.provider === 'brevo' ? 'Brevo' : 'Resend'} (key ending ${e.keyLast4}).` }
}

const IST_MS = 330 * 60 * 1000
/** "HH:MM" in India for an ISO time. */
export function istClock(iso: string): string {
  return new Date(Date.parse(iso) + IST_MS).toISOString().slice(11, 16)
}
/** An hour from now in India, to the next quarter hour. */
export function defaultBackBy(now = Date.now()): string {
  const q = 15 * 60 * 1000
  return istClock(new Date(Math.ceil((now + 60 * 60 * 1000) / q) * q).toISOString())
}
/** The next time the clock in India reads HH:MM, as an ISO time. */
export function nextIst(hhmm: string, now = Date.now()): string {
  const [h, m] = hhmm.split(':').map(Number)
  const nowIst = new Date(now + IST_MS)
  let t = Date.UTC(nowIst.getUTCFullYear(), nowIst.getUTCMonth(), nowIst.getUTCDate(), h, m) - IST_MS
  if (t <= now) t += 24 * 60 * 60 * 1000
  return new Date(t).toISOString()
}
