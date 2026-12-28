/*
  A question under a figure, written wholly in the figure file: gaps with options, the right ones, and a word for each wrong one. The
  answers are worked out again by the chapter's check in _checks/dbms/.
*/
import { view } from '../compiler/view.ts'

interface Gap { key: string; label: string; options: string[]; answer: string; /** What to say to a wrong option. */ no: Record<string, string> }
interface Choose { ask: string; lines?: string[]; clue?: string; gaps: Gap[]; yes: string }

export const choose = view<Choose>({
  problems: (d) => d.gaps.flatMap((g) => g.options.filter((o) => o !== g.answer && !g.no[o]).map((o) => `“${g.label}”: say why “${o}” is wrong`)),
  task: (d) => ({
    ask: d.ask, lines: d.lines, clue: d.clue,
    gaps: d.gaps.map(({ key, label, options }) => ({ key, label, options })),
    answer: Object.fromEntries(d.gaps.map((g) => [g.key, g.answer])),
    check: (given) => {
      const wrong = d.gaps.find((g) => given[g.key] !== g.answer)
      return wrong ? { ok: false, say: wrong.no[given[wrong.key]] ?? `Choose something for “${wrong.label}”.` } : { ok: true, say: d.yes }
    },
  }),
})
