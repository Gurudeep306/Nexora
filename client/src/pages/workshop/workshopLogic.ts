/*
  Nexora Ink: Workshop (docs/redesign/04-practice-gate.md §2.6). Pure helpers,
  tested in tests/ink-workshop.test.js: the five checks of a problem
  (statement · samples · tests · limits · editorial, after Polygon's pipeline),
  the status word, the outline's sections, what is sent to the server, and
  pairing uploaded test files.
*/

export interface Sample {
  input: string
  output: string
}
export interface Testcase {
  input: string
  expected_output: string
}

/** A row of GET /api/custom-problems: tags, samples and tests are JSON strings. */
export interface ProblemRow {
  id: number
  creator?: string | null
  title: string
  statement?: string
  input_spec?: string
  output_spec?: string
  difficulty?: number
  tags?: string
  samples?: string
  testcases?: string
  hidden_count?: number
  time_limit?: string
  memory_limit?: string
  created_at?: string
  updated_at?: string
  editorial?: string
  contest_only?: number
}

export interface ProblemForm {
  title: string
  statement: string
  input_spec: string
  output_spec: string
  difficulty: number
  tags: string
  samples: Sample[]
  testcases: Testcase[]
  time_limit: string
  memory_limit: string
  editorial: string
}

export const parseList = <T>(raw: string | undefined | null): T[] => {
  if (!raw) return []
  try {
    const v: unknown = JSON.parse(raw)
    return Array.isArray(v) ? (v as T[]) : []
  } catch {
    return []
  }
}

export function emptyForm(): ProblemForm {
  return { title: '', statement: '', input_spec: '', output_spec: '', difficulty: 1000, tags: '', samples: [], testcases: [], time_limit: '2 seconds', memory_limit: '256 MB', editorial: '' }
}

export function formOf(p: ProblemRow): ProblemForm {
  return {
    title: p.title ?? '',
    statement: p.statement ?? '',
    input_spec: p.input_spec ?? '',
    output_spec: p.output_spec ?? '',
    difficulty: Number(p.difficulty) || 1000,
    tags: parseList<string>(p.tags).join(', '),
    samples: parseList<Sample>(p.samples),
    testcases: parseList<Testcase>(p.testcases),
    time_limit: p.time_limit || '2 seconds',
    memory_limit: p.memory_limit || '256 MB',
    editorial: p.editorial ?? '',
  }
}

const filledSample = (s: Sample) => !!(s.input.trim() || s.output.trim())
const filledTest = (t: Testcase) => !!(t.input.trim() || t.expected_output.trim())

/** What the server stores: empty rows dropped, tags split. */
export function payloadOf(f: ProblemForm) {
  return {
    title: f.title.trim(),
    statement: f.statement,
    input_spec: f.input_spec,
    output_spec: f.output_spec,
    difficulty: Math.min(4000, Math.max(0, Math.round(Number(f.difficulty) || 1000))),
    tags: f.tags.split(',').map((t) => t.trim()).filter(Boolean).slice(0, 12),
    samples: f.samples.filter(filledSample),
    testcases: f.testcases.filter(filledTest),
    time_limit: f.time_limit.trim() || '2 seconds',
    memory_limit: f.memory_limit.trim() || '256 MB',
    editorial: f.editorial,
  }
}

/** "2 seconds", "1.5 s", "1000 ms" → seconds; null when it can't be read. */
export function seconds(s: string): number | null {
  const m = /^\s*(\d+(?:\.\d+)?)\s*(ms|milliseconds?|s|secs?|seconds?)?\s*$/i.exec(s)
  if (!m) return null
  const n = Number(m[1])
  return /^m/i.test(m[2] ?? '') ? n / 1000 : n
}
/** "256 MB", "512 megabytes", "1 GB" → MB; null when it can't be read. */
export function megabytes(s: string): number | null {
  const m = /^\s*(\d+(?:\.\d+)?)\s*(mb|megabytes?|gb|gigabytes?)?\s*$/i.exec(s)
  if (!m) return null
  const n = Number(m[1])
  return /^g/i.test(m[2] ?? '') ? n * 1024 : n
}

export type CheckId = 'statement' | 'samples' | 'tests' | 'limits' | 'editorial'
export type CheckState = 'ok' | 'bad' | 'none'
export interface Check {
  id: CheckId
  label: string
  state: CheckState
  /** Why it is not ok, as a phrase that stands alone ("only one test"). */
  why?: string
}
export const CHECK_LABEL: Record<CheckId, string> = { statement: 'Statement', samples: 'Samples', tests: 'Tests', limits: 'Limits', editorial: 'Editorial' }

/**
 * The five checks, in the order a problem is written. "none" is not started,
 * "bad" is started but not right, "ok" is done.
 */
export function checksOf(f: ProblemForm, hiddenCount?: number): Check[] {
  const st = f.statement.trim()
  const samples = f.samples.filter(filledSample)
  const halfSample = samples.some((s) => !s.input.trim() || !s.output.trim())
  const tests = f.testcases.filter(filledTest)
  const nTests = hiddenCount ?? tests.length
  const halfTest = tests.some((t) => !t.input.trim() || !t.expected_output.trim())
  const sec = seconds(f.time_limit)
  const mb = megabytes(f.memory_limit)
  const c = (id: CheckId, state: CheckState, why?: string): Check => ({ id, label: CHECK_LABEL[id], state, ...(why ? { why } : {}) })
  return [
    !st ? c('statement', 'none', 'statement missing') : !f.title.trim() ? c('statement', 'bad', 'no title') : st.length < 20 ? c('statement', 'bad', 'statement too short') : c('statement', 'ok'),
    !samples.length ? c('samples', 'none', 'samples missing') : halfSample ? c('samples', 'bad', 'a sample has no output') : c('samples', 'ok'),
    !nTests ? c('tests', 'none', 'tests missing') : halfTest ? c('tests', 'bad', 'a test has no expected output') : nTests < 2 ? c('tests', 'bad', 'only one test') : c('tests', 'ok'),
    sec == null ? c('limits', 'bad', 'time limit unreadable') : mb == null ? c('limits', 'bad', 'memory limit unreadable') : sec <= 0 || sec > 15 ? c('limits', 'bad', 'time limit out of range') : mb < 16 || mb > 1024 ? c('limits', 'bad', 'memory limit out of range') : c('limits', 'ok'),
    f.editorial.trim() ? c('editorial', 'ok') : c('editorial', 'none', 'editorial missing'),
  ]
}

/** The checks' text equivalent: "4 of 5 checks pass; editorial missing". */
export const passCount = (checks: Check[]) => `${checks.filter((c) => c.state === 'ok').length} of ${checks.length} checks pass`

export function checksLine(checks: Check[]): string {
  const ok = checks.filter((c) => c.state === 'ok').length
  const gaps = checks.filter((c) => c.state !== 'ok').map((c) => c.why ?? `${c.label.toLowerCase()} missing`)
  return `${ok} of ${checks.length} checks pass${gaps.length ? `; ${gaps.join(', ')}` : ''}`
}

/** "Ready" when a contest could use it (statement, samples and tests right), else "Draft". */
export function statusWord(checks: Check[]): 'Ready' | 'Draft' {
  const need: CheckId[] = ['statement', 'samples', 'tests']
  return checks.filter((c) => need.includes(c.id)).every((c) => c.state === 'ok') ? 'Ready' : 'Draft'
}

/** What a save needs at the least (the server refuses a problem without a title). */
export function saveBlocker(f: ProblemForm): string | null {
  if (!f.title.trim()) return 'Give the problem a title first'
  const d = Number(f.difficulty)
  if (!Number.isFinite(d) || d < 0 || d > 4000) return 'Difficulty is a rating between 0 and 4000'
  return null
}

export const SECTIONS = ['statement', 'samples', 'tests', 'limits', 'editorial'] as const
export type Section = (typeof SECTIONS)[number]
export const pickSection = (s: string | null): Section => (SECTIONS as readonly string[]).includes(String(s)) ? (s as Section) : 'statement'

/** "12 B", "4.2 kB", "1.3 MB" (UTF-8 bytes). */
export function sizeText(s: string): string {
  const n = new TextEncoder().encode(s).length
  if (n < 1000) return `${n} B`
  if (n < 1_000_000) return `${(n / 1000).toFixed(1)} kB`
  return `${(n / 1_000_000).toFixed(1)} MB`
}

/** The first line of a test, shortened, with "↵" for further lines. */
export function preview(s: string, n = 28): string {
  const lines = s.replace(/\r\n?/g, '\n').split('\n')
  const first = lines[0].length > n ? `${lines[0].slice(0, n - 1)}…` : lines[0]
  return lines.length > 1 && lines.slice(1).some((l) => l.trim()) ? `${first} ↵` : first
}

/**
 * Uploaded test files paired by name: "01.in" with "01.out" or "01.ans",
 * "a.txt" with "a.a.txt" is not guessed. Unpaired inputs come back in `alone`.
 */
export function pairFiles(files: { name: string; text: string }[]): { tests: Testcase[]; alone: string[] } {
  const ins = new Map<string, string>()
  const outs = new Map<string, string>()
  for (const f of files) {
    const m = /^(.*)\.(in|input|out|output|ans|answer)$/i.exec(f.name)
    if (!m) continue
    ;(/^in/i.test(m[2]) ? ins : outs).set(m[1], f.text)
  }
  const names = [...ins.keys()].sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
  return {
    tests: names.filter((k) => outs.has(k)).map((k) => ({ input: ins.get(k) as string, expected_output: outs.get(k) as string })),
    alone: names.filter((k) => !outs.has(k)),
  }
}

/** "just now", "5 min ago", "2 h ago", "3 d ago", else the date. */
export function editedText(iso: string | undefined, now: number): string {
  const t = iso ? Date.parse(iso) : NaN
  if (!Number.isFinite(t)) return ''
  const s = Math.max(0, Math.round((now - t) / 1000))
  if (s < 60) return 'just now'
  if (s < 3600) return `${Math.floor(s / 60)} min ago`
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`
  if (s < 30 * 86400) return `${Math.floor(s / 86400)} d ago`
  return new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

/** "Saved just now", "Saved 3 s ago", "Saved 2 min ago". */
export function savedText(at: number | null, now: number): string {
  if (at == null) return ''
  const s = Math.max(0, Math.round((now - at) / 1000))
  if (s < 2) return 'Saved just now'
  if (s < 60) return `Saved ${s} s ago`
  return `Saved ${Math.floor(s / 60)} min ago`
}
