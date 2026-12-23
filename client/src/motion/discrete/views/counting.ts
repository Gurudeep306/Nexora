/* Nexora Motion, discrete: the views of chapter 8. How to write one: docs/ui/discrete-figures.md. The work is in ../counting/. */
import { view, type Views } from '../../compiler/view.ts'
import { arrange } from '../counting/arrange.ts'
import { boxes } from '../counting/boxes.ts'
import { choosing } from '../counting/choosing.ts'
import { rules } from '../counting/rules.ts'

const shown: Views = { ...rules, ...arrange, ...choosing, ...boxes }

/** A question with gaps; a wrong answer is shown one of the figures above, on the case of the question. */
interface Ask {
  ask: string
  lines?: string[]
  clue?: string
  gaps: { key: string; label: string; options?: string[]; max?: number }[]
  answer: Record<string, string>
  /** What is said when it is right, and what to look at when it is not. */
  right: string
  wrong: string
  show: { view: string; data: Record<string, unknown>; input: Record<string, string> }
}
export const views: Views = {
  ...shown,
  ask: view<Ask>({
    problems: (d) => (shown[d.show.view]?.make ? [] : [`there is no figure “${d.show.view}” to show`]),
    task: (d) => ({
      ask: d.ask,
      lines: d.lines,
      clue: d.clue,
      gaps: d.gaps,
      answer: d.answer,
      check(given) {
        const off = d.gaps.filter((g) => (given[g.key] ?? '').replace(/\s/g, '') !== d.answer[g.key].replace(/\s/g, ''))
        if (!off.length) return { ok: true, say: d.right }
        return { ok: false, say: `Not yet: look at “${off[0].label}”. ${d.wrong}`, show: shown[d.show.view].make!(d.show.data, d.show.input) }
      },
    }),
  }),
}
