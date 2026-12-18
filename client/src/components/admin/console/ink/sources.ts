/*
  Admin → Problem sources under Nexora Ink (docs/redesign/06 §F6): the pure
  words and numbers. No '@/' imports, so tests/redesign-admin-sources.test.js
  can load it.
*/

export type Tone = 'ok' | 'warn' | 'err' | 'off'
export type Tab = 'sources' | 'gaps' | 'topics' | 'backfill'
export const TABS: { id: Tab; label: string }[] = [
  { id: 'sources', label: 'Sources' },
  { id: 'gaps', label: 'What is missing' },
  { id: 'topics', label: 'Topics' },
  { id: 'backfill', label: 'Fetching ahead' },
]
export const tabOf = (v: string | null): Tab => (TABS.some((t) => t.id === v) ? (v as Tab) : 'sources')

export interface SourceTest {
  at: string
  ok: boolean
  list: { ok: boolean; count?: number; rated?: number; tagged?: number; ms: number; error?: string; example?: { problem_id: string; title: string; rating: number; url: string } | null } | null
  statement: {
    ok: boolean
    problem: { problem_id: string; title: string; url?: string }
    chars?: number
    preview?: string
    timeLimit?: string
    memLimit?: string
    samples?: { input: string; output: string }[]
    sampleCount?: number
    interactive?: boolean
    ms: number
    error?: string
  } | null
}
export interface Source {
  id: string
  name: string
  label: string
  description: string
  origin: string
  kind: 'stdin' | 'function' | 'answer'
  enabled: boolean
  note: string
  autoSync: boolean
  problems: number
  statements: number
  lastSync: string | null
  lastCount: number | null
  lastAdded: number | null
  lastUpdated: number | null
  lastError: string | null
  lastTest: SourceTest | null
  running: { startedAt: number; phase: string } | null
  updatedBy: string | null
  updatedAt: string | null
}

export const KIND_LABEL: Record<Source['kind'], string> = { stdin: 'Judged with samples', function: 'Function problems', answer: 'Answer-only' }
const n = (v: number) => v.toLocaleString('en-IN')

/** "just now", "5 min ago", "2 h ago", "3 days ago". */
export function agoText(ts: string | number | null, now: number): string {
  if (ts == null) return ''
  const t = typeof ts === 'number' ? ts : Date.parse(ts)
  if (!Number.isFinite(t)) return ''
  const s = Math.max(0, Math.round((now - t) / 1000))
  if (s < 60) return 'just now'
  if (s < 3600) return `${Math.round(s / 60)} min ago`
  if (s < 86400) return `${Math.round(s / 3600)} h ago`
  const d = Math.round(s / 86400)
  return `${d} ${d === 1 ? 'day' : 'days'} ago`
}

/** A source as a status dot and words (06 F1). */
export function sourceStatus(s: Pick<Source, 'running' | 'lastError' | 'lastSync'>, now: number): { tone: Tone; text: string } {
  if (s.running) return { tone: 'warn', text: `Syncing · ${s.running.phase}` }
  if (s.lastError) return { tone: 'err', text: 'Failing' }
  if (s.lastSync) return { tone: 'ok', text: `Synced ${agoText(s.lastSync, now)}` }
  return { tone: 'off', text: 'Never synced' }
}

/** The strip at the top: "6 of 11 on · 12,400 problems shown · 3,100 statements saved". */
export function stripText(list: Pick<Source, 'enabled' | 'problems' | 'statements'>[]): string {
  const on = list.filter((s) => s.enabled)
  const problems = on.reduce((a, s) => a + s.problems, 0)
  const statements = on.reduce((a, s) => a + s.statements, 0)
  return `${on.length} of ${list.length} on · ${n(problems)} problems shown · ${n(statements)} statements saved`
}

/** The last sync's result in one line, or nothing. */
export function lastSyncText(s: Pick<Source, 'lastSync' | 'lastAdded' | 'lastUpdated' | 'running'>): string {
  if (!s.lastSync || s.running || s.lastAdded == null) return ''
  return `${n(s.lastAdded)} new, ${n(s.lastUpdated ?? 0)} updated`
}

/** A live test's result in words. */
export function testLines(t: SourceTest): { list: string | null; statement: string | null } {
  const l = t.list
  const st = t.statement
  return {
    list: l ? (l.ok ? `${n(l.count ?? 0)} problems, ${n(l.rated ?? 0)} rated, ${n(l.tagged ?? 0)} tagged, ${(l.ms / 1000).toFixed(1)} s` : `Couldn't read the list: ${l.error || 'no reason given'}`) : null,
    statement: st
      ? st.ok
        ? [st.timeLimit || 'no time limit given', st.memLimit || 'no memory limit given', `${st.sampleCount ?? 0} sample${st.sampleCount === 1 ? '' : 's'}`, st.interactive ? 'interactive' : ''].filter(Boolean).join(' · ')
        : `Couldn't read the statement: ${st.error || 'it came back empty'}`
      : null,
  }
}

/**
 * "Sync all" one source at a time: the next to start once nothing is running,
 * or null. Ids already started are skipped.
 */
export function nextToSync(queue: string[], list: Pick<Source, 'id' | 'running' | 'enabled'>[]): string | null {
  if (list.some((s) => s.running)) return null
  for (const id of queue) {
    const s = list.find((x) => x.id === id)
    if (s && s.enabled) return id
  }
  return null
}

/** Can the name and note be saved? */
export function dirty(s: Pick<Source, 'label' | 'note'>, label: string, note: string): boolean {
  return label.trim() !== s.label || note.trim() !== s.note
}
