/* Nexora Motion, compiler: the pictures of chapter 2 (Part A). How to write one: docs/ui/compiler-figures.md. */
import { view, type Views } from '../view.ts'
import { cutAll, type Rule } from '../lexer/patterns.ts'
import { scan, type Language } from '../lexer/scan.ts'
import { plural } from '../lexer/stage.ts'
import { buffer, count, fortran, grow, longest, stuck } from '../lexer/stories.ts'

const own = (tries: string[], max = 40, label = 'Your own line') => [{ kind: 'text' as const, key: 'text', label, tries, max }]
const written = (t: string) => {
  if (!t.trim()) throw new Error('Write something first.')
  return t
}
type Tries = { tries: string[]; lang?: Language }

export const views: Views = {
  count: view<Tries>({ controls: (d) => own(d.tries, 48), make: (d, i) => count(written(i.text), d.lang ?? 'c') }),
  grow: view<Tries>({ controls: (d) => own(d.tries), make: (d, i) => grow(written(i.text), d.lang ?? 'c') }),
  stuck: view<Tries>({ controls: (d) => own(d.tries), make: (d, i) => stuck(written(i.text), d.lang ?? 'c') }),
  fortran: view<Tries>({ controls: (d) => own(d.tries, 34), make: (_, i) => fortran(written(i.text)) }),
  longest: view<{ rules: Rule[]; tries: string[] }>({ controls: (d) => own(d.tries, 24, 'Your own input'), make: (d, i) => longest(d.rules, i.text) }),
  /** The same rules in two orders: only a tie is decided differently. */
  order: view<{ rules: Rule[]; tries: string[] }>({
    controls: (d) => [
      { kind: 'choice', key: 'first', label: 'Listed first', options: [['0', d.rules[0].name], ['1', d.rules[1].name]] },
      ...own(d.tries, 16, 'Your own input'),
    ],
    make: (d, i) => longest(i.first === '1' ? [d.rules[1], d.rules[0], ...d.rules.slice(2)] : d.rules, i.text, { order: true }),
  }),
  buffer: view<{ tries: string[]; half?: number }>({
    controls: (d) => [
      { kind: 'choice', key: 'mark', label: 'Sentinel', options: [['no', 'Without'], ['yes', 'With']] },
      ...own(d.tries, 14, 'Your own text'),
    ],
    make: (d, i) => buffer(i.text, d.half ?? 4, i.mark === 'yes'),
  }),
  howmany: view<{ line: string; lang?: Language; clue?: string }>({
    task: (d) => {
      const n = String(scan(d.line, d.lang ?? 'c').tokens.length)
      return {
        ask: `How many tokens are in: ${d.line}`,
        clue: d.clue ?? 'Cut from the first character on, and always take the longest piece.',
        gaps: [{ key: 'n', label: 'Tokens', max: 3 }],
        answer: { n },
        check: (g) => (g.n.trim() === n ? { ok: true, say: `Right: ${plural(Number(n), 'token')}.` } : { ok: false, say: 'Not yet. Watch the scanner cut the line.', show: count(d.line, d.lang ?? 'c') }),
      }
    },
  }),
  firstcut: view<{ rules: Rule[]; input: string; clue?: string }>({
    task: (d) => {
      const { cuts } = cutAll(d.rules, d.input)
      const right = cuts.map((c) => c.text).join(' ')
      return {
        ask: `Rules, in this order: ${d.rules.map((r) => `${r.name}: ${r.pattern}`).join(', ')}. Cut ${d.input} the way the scanner does. Put a blank between the pieces.`,
        clue: d.clue ?? 'Find the longest match of each rule from where you are, take the longest of all, and start again behind it.',
        gaps: [{ key: 'cut', label: 'The pieces', max: 40 }],
        answer: { cut: right },
        check: (g) => (g.cut.trim().replace(/\s+/g, ' ') === right ? { ok: true, say: `Right. The rules are ${cuts.map((c) => c.rule.name).join(', ')}.` } : { ok: false, say: 'Not yet. Watch the rules race over the input.', show: longest(d.rules, d.input) }),
      }
    },
  }),
}
