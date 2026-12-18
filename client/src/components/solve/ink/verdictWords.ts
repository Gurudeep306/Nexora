/*
  The words of the Ink verdict strip (docs/redesign/04-practice-gate.md §2.3.5,
  §1.6). Pure: no React and no "@/" imports, so tests/run-verdict-words.test.js
  loads it directly.

  The one rule that matters most: a Run is not a judgement. A Run says "Ran",
  "matches" or "differs", never "Accepted". Only the judge (Submit) can say
  Accepted, and only when its own tests ran; on the examples alone it says
  "Passed the examples".
*/
import { firstMismatch, runSummary, type RunLike } from '../compare.ts'

export type VerdictTone = 'ok' | 'err' | 'warn' | 'info'

export interface VerdictWords {
  tone: VerdictTone
  /** The verdict itself: "Wrong answer on test 7", "Sample 1 matches". */
  title: string
  /** Facts after it: "46 ms", "line 3". */
  facts: string[]
  /** What the strip announces to screen readers (title and facts). */
  say: string
}

const NAMES: Record<string, string> = {
  AC: 'Accepted',
  WA: 'Wrong answer',
  TLE: 'Time limit exceeded',
  MLE: 'Memory limit exceeded',
  RE: 'Runtime error',
  RTE: 'Runtime error',
  CE: 'Compile error',
  OLE: 'Output limit exceeded',
  IE: 'Judge error',
}

/** The judge's verdict code in words ("WA" → "Wrong answer"). Run results never pass through here as AC. */
export function verdictName(code: string | undefined): string {
  const c = (code ?? '').toUpperCase()
  return NAMES[c] ?? (code || 'Unknown result')
}

const ms = (n: number | undefined) => (typeof n === 'number' && Number.isFinite(n) ? `${Math.round(n)} ms` : null)

function words(tone: VerdictTone, title: string, facts: (string | null | undefined)[]): VerdictWords {
  const f = facts.filter((x): x is string => !!x)
  return { tone, title, facts: f, say: [title, ...f].join(', ') }
}

export interface RunInput extends RunLike {
  timeMs?: number
}

/** A Run on one case: "Sample 2 differs · line 3", "Ran · 12 ms", "Runtime error". Never "Accepted". */
export function runWords(result: RunInput, expected?: string, label?: string): VerdictWords {
  const { ranOk, compared, match } = runSummary(result, expected)
  const what = label || 'Your input'
  if (!ranOk) {
    const v = (result.verdict ?? '').toUpperCase()
    // The runner may answer "AC"/"OK" with an error attached: it still didn't run cleanly.
    const name = v === 'OK' || v === 'AC' || !v ? 'Run failed' : verdictName(v)
    return words(v === 'TLE' ? 'warn' : 'err', name, [label ? `on ${label}` : null, ms(result.timeMs)])
  }
  if (!compared) return words('info', 'Ran', [label ? `on ${label}` : null, ms(result.timeMs)])
  if (match) return words('ok', `${what} matches`, [ms(result.timeMs)])
  const at = firstMismatch(expected ?? '', result.output ?? '')
  return words('err', `${what} differs`, [at ? `line ${at.line}` : null, ms(result.timeMs)])
}

export interface JudgeCaseLike {
  label?: string
  passed: boolean
  verdict?: string
  timeMs?: number
}

export interface JudgeLike {
  verdict: string
  results?: JudgeCaseLike[]
  compileError?: string | null
  message?: string
  coverage?: { full?: boolean } | null
}

/** The judge's verdict: "Wrong answer on test 7", "Accepted · 46 ms", "Passed the examples". */
export function judgeWords(res: JudgeLike): VerdictWords {
  const v = (res.verdict ?? '').toUpperCase()
  const results = res.results ?? []
  const slowest = results.reduce((m, r) => Math.max(m, r.timeMs ?? 0), 0)
  if (v === 'AC') {
    const examplesOnly = !!res.coverage && res.coverage.full === false
    const n = results.length
    return words('ok', examplesOnly ? 'Passed the examples' : 'Accepted', [
      n ? `${n} test${n === 1 ? '' : 's'}` : null,
      slowest ? ms(slowest) : null,
      examplesOnly ? "the judge's full tests aren't here" : null,
    ])
  }
  if (v === 'CE') return words('err', 'Compile error', ['see Output'])
  const at = results.findIndex((r) => !r.passed)
  const failed = at >= 0 ? results[at] : undefined
  const where = failed ? `on ${failed.label && !/^test \d+$/i.test(failed.label) ? failed.label : `test ${at + 1}`}` : null
  const title = where ? `${verdictName(v)} ${where}` : verdictName(v)
  const passed = results.filter((r) => r.passed).length
  return words(v === 'TLE' || v === 'MLE' ? 'warn' : 'err', title, [
    results.length ? `${passed} of ${results.length} passed` : res.message || null,
    failed ? ms(failed.timeMs) : null,
  ])
}

/** The status of one case in the Tests list after a run or a submit. */
export type CaseStatus = 'none' | 'pass' | 'fail' | 'run'
