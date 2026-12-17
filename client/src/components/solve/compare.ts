// How a Run's output is compared with a sample's expected output (judge-style: \r and trailing
// spaces ignored, trailing blank lines ignored). Pure, so tests/solve-run-compare.test.js runs it.

const norm = (s: string) => s.replace(/\r/g, '').split('\n').map((l) => l.trimEnd())
const trimLines = (a: string[]) => {
  const out = [...a]
  while (out.length && out[out.length - 1] === '') out.pop()
  return out
}

/** Shown where the program printed nothing at all. */
export const NO_OUTPUT = '(no output)'
/** Shown where one side has fewer lines than the other. */
export const NO_LINE = '(no line)'

/** First line where expected and actual differ, or null when they match. */
export function firstMismatch(expected: string, actual: string) {
  const e = trimLines(norm(expected))
  const a = trimLines(norm(actual))
  const n = Math.max(e.length, a.length)
  for (let i = 0; i < n; i++) {
    if ((e[i] ?? '') !== (a[i] ?? '')) {
      return {
        line: i + 1,
        expected: e[i] ?? NO_LINE,
        actual: a.length === 0 ? NO_OUTPUT : (a[i] ?? NO_LINE),
      }
    }
  }
  return null
}

export type RunLike = { verdict?: string; error?: string; output?: string }

/**
 * What a Run says. A Run is not a judgement: the program running without an error is "Ran", never
 * "Accepted". When a sample's expected output is known, the comparison decides the words.
 */
export function runSummary(result: RunLike, expected?: string) {
  const ranOk = !result.error && (result.verdict ?? '').toUpperCase() === 'OK'
  const compared = ranOk && expected != null && expected.trim() !== ''
  const match = compared && !firstMismatch(expected, result.output ?? '')
  return { ranOk, compared, match, badge: ranOk ? 'Ran' : result.verdict }
}
