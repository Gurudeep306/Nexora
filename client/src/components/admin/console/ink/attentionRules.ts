/* The console's "needs you" list in words, free of React so it can be tested. */

export interface Attention {
  /** Null where the person may not open that section. */
  reports: number | null
  deviceErrors: number | null
  serverErrors: number | null
  database: { warning: boolean; share: number } | null
}
export interface AttentionItem {
  id: 'reports' | 'errors' | 'server' | 'database'
  /** The section it opens. */
  to: string
  text: string
}

const count = (n: number, one: string, many: string) => `${n.toLocaleString('en-IN')} ${n === 1 ? one : many}`

export function attentionItems(a: Attention | null): AttentionItem[] {
  if (!a) return []
  const out: AttentionItem[] = []
  if (a.reports) out.push({ id: 'reports', to: 'moderation', text: `${count(a.reports, 'report', 'reports')} waiting in Moderation` })
  if (a.deviceErrors) out.push({ id: 'errors', to: 'errors', text: `${count(a.deviceErrors, 'page error', 'page errors')} on members' devices` })
  if (a.serverErrors) out.push({ id: 'server', to: 'system', text: `${count(a.serverErrors, 'server error', 'server errors')} in the last 24 hours` })
  if (a.database?.warning) out.push({ id: 'database', to: 'system', text: `The database is on course for ${Math.round(a.database.share * 100)}% of its free plan` })
  return out
}
