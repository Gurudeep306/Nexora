/*
  Admin → Code runners under Nexora Ink (docs/redesign/06 §F12): the pure
  words and numbers the page shows. No '@/' imports, so the node tests can
  load this file (tests/redesign-admin-runners.test.js).
*/

export type Tone = 'ok' | 'warn' | 'err' | 'off'
export type RunnerKind = 'piston' | 'judge0'

export interface RunnerTest {
  ok: boolean
  at: number
  ms: number
  error: string | null
  languages: string[]
  runtimes?: number
}
export interface Runner {
  id: string
  kind: RunnerKind
  name: string
  host: string
  url: string
  last4: string
  hasToken: boolean
  enabled: boolean
  resting: boolean
  restingFor: number
  test: RunnerTest | null
}
export interface ServiceCatalog {
  at: number
  ok: boolean
  error: string | null
  count: number
}
export interface Service {
  id: string
  name: string
  site: string
  note: string
  lists: boolean
  on: boolean
  restingFor: number
  catalog: ServiceCatalog | null
}
export interface SyncResult {
  engine: string
  lang: string
  from: string
  to: string
  ok: boolean
  held?: boolean
  detail: string
}
export interface HourCheck {
  hour: number
  ok: boolean | null
  ms: number | null
}

/** "1.2 s" or "840 ms". */
export function duration(ms: number): string {
  if (!Number.isFinite(ms) || ms < 0) return ''
  return ms >= 1000 ? `${(ms / 1000).toFixed(1)} s` : `${Math.round(ms)} ms`
}

/** One of our runners as a status dot and words (06 F1 status language). */
export function runnerStatus(r: Pick<Runner, 'enabled' | 'test' | 'resting' | 'restingFor'>): { tone: Tone; text: string } {
  if (!r.enabled) return { tone: 'off', text: 'Off' }
  if (!r.test) return { tone: 'warn', text: 'Not tested' }
  if (!r.test.ok) return { tone: 'err', text: `Error: ${r.test.error || 'not working'}` }
  if (r.resting) return { tone: 'warn', text: `Resting ${Math.ceil(r.restingFor / 1000)} s after failures` }
  return { tone: 'ok', text: `Working · ${duration(r.test.ms)}` }
}

/** "34 languages", "1 language", or "" before a test. */
export function languageCount(r: Pick<Runner, 'test'>): string {
  const n = r.test?.runtimes || r.test?.languages.length || 0
  return n ? `${n} language${n === 1 ? '' : 's'}` : ''
}

/** A public runner as a status dot and words. */
export function serviceStatus(s: Pick<Service, 'on' | 'restingFor' | 'catalog'>): { tone: Tone; text: string } {
  if (!s.on) return { tone: 'off', text: 'Off' }
  if (s.restingFor > 0) return { tone: 'warn', text: `Resting ${Math.ceil(s.restingFor / 1000)} s after failures` }
  if (s.catalog && !s.catalog.ok) return { tone: 'warn', text: 'Working · list not read' }
  return { tone: 'ok', text: 'Working' }
}

/** The 24-hour tracker as text: "23 of 24 hours working", or why there is nothing yet. */
export function trackerSummary(hours: HourCheck[]): string {
  const checked = hours.filter((h) => h.ok !== null)
  if (!checked.length) return 'No checks yet'
  const ok = checked.filter((h) => h.ok).length
  return `${ok} of ${checked.length} ${checked.length === 1 ? 'hour' : 'hours'} working`
}

/** One tracker bar: its tone and the words for its tooltip and screen readers. */
export function hourCell(h: HourCheck, fmtHour: (t: number) => string): { tone: Tone; label: string } {
  const at = fmtHour(h.hour)
  if (h.ok === null) return { tone: 'off', label: `${at}: not checked` }
  if (!h.ok) return { tone: 'err', label: `${at}: not working` }
  const slow = h.ms != null && h.ms > 5000
  return { tone: slow ? 'warn' : 'ok', label: `${at}: working${h.ms != null ? `, ${duration(h.ms)}` : ''}${slow ? ' (slow)' : ''}` }
}

/** The last check of new compiler versions, in one sentence. */
export function syncSummary(results: SyncResult[]): string {
  if (!results.length) return 'Everything was already up to date.'
  const used = results.filter((r) => r.ok).length
  const held = results.filter((r) => r.held).length
  const failed = results.length - used - held
  const parts = [`${used} updated`]
  if (held) parts.push(`${held} waiting for a check by hand`)
  if (failed) parts.push(`${failed} failed the test`)
  return `${parts.join(', ')}.`
}

const LABEL: Record<string, string> = {
  cpp: 'C++', c: 'C', python: 'Python', java: 'Java', javascript: 'JavaScript', typescript: 'TypeScript', csharp: 'C#', go: 'Go', rust: 'Rust',
  kotlin: 'Kotlin', swift: 'Swift', ruby: 'Ruby', php: 'PHP', perl: 'Perl', lua: 'Lua', shell: 'Bash', r: 'R', scala: 'Scala', julia: 'Julia',
  pascal: 'Pascal', haskell: 'Haskell', d: 'D', nim: 'Nim', zig: 'Zig', groovy: 'Groovy', commonlisp: 'Common Lisp', dart: 'Dart', fsharp: 'F#',
  ocaml: 'OCaml', crystal: 'Crystal', objectivec: 'Objective-C', elixir: 'Elixir', scheme: 'Scheme',
}
/** A language id as people write it. */
export const langLabel = (l: string) => LABEL[l] ?? l.charAt(0).toUpperCase() + l.slice(1)

/** Where a language runs, in order: "Our runner, then Wandbox, then Compiler Explorer". */
export function chainText(chain: string[], names: Map<string, string>): string {
  if (!chain.length) return 'No runner is on for it'
  return chain.map((e) => names.get(e) ?? 'Our runner').join(', then ')
}

/** Languages matching a search by name or id. */
export function matchLanguages<T extends { lang: string }>(list: T[], q: string): T[] {
  const s = q.trim().toLowerCase()
  return s ? list.filter((l) => langLabel(l.lang).toLowerCase().includes(s) || l.lang.includes(s)) : list
}

/** Can the add form be sent? Piston needs its password; Judge0 may have no key. */
export function canAdd(f: { kind: RunnerKind; url: string; token: string }): boolean {
  return /^https:\/\/\S+$/.test(f.url.trim()) && (f.kind === 'judge0' || f.token.trim().length > 0)
}
