import type { PlLang } from '../../content/languages/langs'
import type { Block, Slip } from '../../types'

/* Which known mistake a reader's program made, from what the judge answered. */

export type Make = Extract<Block, { t: 'make' }>
export type Judged = Pick<Make, 'tests' | 'exact' | 'slips'>
export interface JudgeReply {
  verdict: string
  compileError?: string | null
  results: { input: string; expected: string; actual: string; stderr?: string; verdict: string; passed: boolean }[]
}

export const tidy = (s: string, exact?: boolean) =>
  exact
    ? s.replace(/\n+$/, '')
    : s
        .split('\n')
        .map((l) => l.trimEnd())
        .join('\n')
        .trim()

/** The known mistake that did exactly what this program did on every test: printed the same, never ended, or stopped with the same error. */
export function slipOf(b: Judged, lang: PlLang, reply: JudgeReply): Slip | undefined {
  return b.slips?.find(
    (s) =>
      (!s.langs || s.langs.includes(lang)) &&
      b.tests.every((_, i) => {
        const r = reply.results[i]
        const out = s.out[i]
        if (!r) return false
        if (out !== null && typeof out === 'object') {
          const word = typeof out.stops === 'string' ? out.stops : out.stops[lang]
          return r.verdict === 'RE' && !!word && (r.stderr ?? '').includes(word)
        }
        const ended = r.verdict === 'AC' || r.verdict === 'WA'
        return out === null ? r.verdict === 'TLE' : ended && tidy(r.actual, b.exact) === tidy(out, b.exact)
      }),
  )
}
