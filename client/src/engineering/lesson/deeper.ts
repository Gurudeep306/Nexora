/*
  "Go deeper" answers (UNIVERSITY.md §2, LESSON-SPEC.md §3): one function
  decides whether a practice answer is right, so the page (instant feedback),
  the checker (each problem's pass and fail examples) and the server (which
  records the answer, never as proof: CONTRACTS.md C7) always agree.

    value   a number within the tolerance, or the same text (case and outer
            spaces ignored)
    choice  the right option
    run     a function the lesson's deeper.ts exports, given the answer and
            the engines (passed in, so the same file runs in the page and
            in Node); it runs them and says whether the answer holds
*/

export type AutoCheck =
  | { type: 'value'; answer: number | string; tolerance?: number }
  | { type: 'choice'; options: string[]; answer: string }
  | { type: 'run'; engine: string; export: string }

export interface DeeperProblem {
  id: string
  level: 'routine' | 'harder' | 'hard'
  check?: AutoCheck
  examples?: { pass: unknown[]; fail: unknown[] }
}

/** The engines a run check may use, provided by whoever runs it (the page, the checker, the server). */
export interface DeeperEngines {
  /** a Sandbox app (ENGINES.md §1): `{ files, entry }` → an app with a request handler and its events */
  sandbox?: (options: { files: Record<string, string>; entry: string; maxSteps?: number }) => Promise<{
    handler: (req: { method: string; url: string; headers: [string, string][]; body: Uint8Array }) => Promise<{ status: number; headers: [string, string][]; body: Uint8Array }>
    events(): readonly { kind: string; data: unknown }[]
    stop(): void
  }>
}

/** The lesson's deeper.ts, loaded by whoever has it (the page, the checker, the server). */
export type RunChecks = Readonly<Record<string, unknown>>
type RunCheck = (answer: unknown, engines: DeeperEngines) => boolean | Promise<boolean>

/** Whether `answer` is right; null for a problem with only a model answer. */
export async function checkDeeper(problem: DeeperProblem, answer: unknown, run?: RunChecks, engines: DeeperEngines = {}): Promise<boolean | null> {
  const c = problem.check
  if (!c) return null
  if (c.type === 'value') {
    if (typeof c.answer === 'number') {
      const n = typeof answer === 'number' ? answer : typeof answer === 'string' && answer.trim() !== '' ? Number(answer) : NaN
      return Number.isFinite(n) && Math.abs(n - c.answer) <= (c.tolerance ?? 0)
    }
    return typeof answer === 'string' && answer.trim().toLowerCase() === c.answer.trim().toLowerCase()
  }
  if (c.type === 'choice') return answer === c.answer
  const fn = run?.[c.export]
  if (typeof fn !== 'function') throw new Error(`deeper: the lesson's deeper.ts has no export ${c.export}`)
  return (await (fn as RunCheck)(answer, engines)) === true
}
