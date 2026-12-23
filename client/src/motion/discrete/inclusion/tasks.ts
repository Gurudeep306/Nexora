/* Nexora Motion, discrete, chapters 9 and 10: a question with gaps; a wrong answer shows the run that explains it. */
import type { Input, Task, View } from '../../compiler/view.ts'

export interface Gaps {
  ask: string
  lines?: string[]
  clue?: string
  gaps: { label: string; answer: string | number; options?: string[]; /** Said when this gap is wrong. */ hint: string }[]
  right: string
  /** The figure a wrong answer opens: a view of the same file, with its data and input. */
  show?: { view: string; data?: Record<string, unknown>; input?: Input }
}
const clean = (v: string) => v.replace(/\s+/g, '').replace(/−/g, '-').toLowerCase()
export function gapTask(d: Gaps, views: Record<string, View>): Task {
  const key = (i: number) => `g${i}`
  return {
    ask: d.ask,
    lines: d.lines,
    clue: d.clue,
    gaps: d.gaps.map((g, i) => ({ key: key(i), label: g.label, options: g.options, max: g.options ? undefined : 9 })),
    answer: Object.fromEntries(d.gaps.map((g, i) => [key(i), String(g.answer)])),
    check(given) {
      const i = d.gaps.findIndex((g, k) => clean(given[key(k)] ?? '') !== clean(String(g.answer)))
      if (i < 0) return { ok: true, say: d.right }
      const s = d.show
      return { ok: false, say: `Not yet, look at “${d.gaps[i].label}”. ${d.gaps[i].hint}`, show: s && views[s.view].make!(s.data ?? {}, s.input ?? {}) }
    },
  }
}
