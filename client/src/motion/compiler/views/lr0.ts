/* Nexora Motion, compiler: the pictures of chapter 5 (Part D). The work is in ../lr0/; how to write a figure: docs/ui/compiler-figures.md. */
import { cut, readGrammar } from '../grammar.ts'
import { view, type Control, type Views } from '../view.ts'
import { itemsOf, oneSet, scan, setsControl, sortTask, type OneSet, type SortTask } from '../lr0/clash.ts'
import { grammarControl, rulesOf, small, word, type Grammars } from '../lr0/kit.ts'
import { fill, precedence, relationsFor, relTask, scanRules, twoNumbers, type Prec, type RelTask } from '../lr0/precedence.ts'
import { backwards, build, count, nextMove, parse, runProblems, table, type NextMove, type Run } from '../lr0/run.ts'
import { gotoPath, pairs, pathOf, pickItems, share, viable, whole, type Goto, type PickItems, type Share } from '../lr0/sets.ts'

const tokens = (tries: string[], label = 'Your own tokens', max = 20): Control => ({ kind: 'text', key: 'word', label, tries, max })
/** A run of one grammar on the reader's tokens. */
const runs = (make: typeof parse, most: number) =>
  view<Run>({
    problems: runProblems,
    controls: (d) => [tokens(d.tries)],
    make: (d, i) => {
      const g = readGrammar(d.rules)
      return make(g, word(i.word, g, most))
    },
  })
/** Several grammars, each with its own string: the choice that shows a difference. */
interface Cases extends Partial<Run> {
  cases?: { name: string; rules: string[]; word: string }[]
}

export const views: Views = {
  parse: runs(parse, 7),
  backwards: runs(backwards, 8),
  count: view<Cases>({
    controls: (d) => (d.cases ? [{ kind: 'choice', key: 'case', label: 'Grammar', options: d.cases.map((c, i) => [String(i), c.name]) }] : [tokens(d.tries!)]),
    make: (d, i) => {
      const c = d.cases?.[Number(i.case)]
      const g = readGrammar(c?.rules ?? d.rules!)
      return count(g, word(c?.word ?? i.word, g, 8))
    },
  }),
  next: view<NextMove>({ task: nextMove }),

  viable: view<Run>({
    controls: (d) => [tokens(d.tries, 'Your own stack')],
    make: (d, i) => {
      const g = small(d.rules)
      return viable(g, word(i.word, g, 7, [...g.vars, ...g.terminals]))
    },
  }),
  goto: view<Goto>({
    controls: (d) => [...grammarControl(d), ...(d.paths.length > 1 || d.grammars ? [tokens(d.paths, 'Symbols, one after another')] : [])],
    make: (d, i) => gotoPath(small(rulesOf(d, i), 12), pathOf(i.word ?? d.paths[0]), d.from),
  }),
  share: view<Share>({
    controls: (d) => (d.items.length > 2 ? [{ kind: 'choice', key: 'pair', label: 'Which two', options: pairs(d).map((p) => [p.join(), p.map((x) => x + 1).join(' and ')]) }] : []),
    make: (d, i) => share(d, (i.pair ?? '0,1').split(',').map(Number) as [number, number]),
  }),
  whole: view<Grammars>({ controls: grammarControl, make: (d, i) => whole(small(rulesOf(d, i))) }),
  items: view<PickItems>({ task: pickItems }),

  set: view<OneSet>({ controls: setsControl, make: (_, i) => oneSet(itemsOf(i)) }),
  scan: view<Grammars>({ controls: grammarControl, make: (d, i) => scan(small(rulesOf(d, i))) }),
  sort: view<SortTask>({ task: sortTask }),
  build: view<Grammars>({ controls: grammarControl, make: (d, i) => build(small(rulesOf(d, i))) }),
  table: view<Run>({ controls: (d) => [tokens(d.tries)], make: (d, i) => table(d.rules, i.word) }),

  operator: view<Grammars>({ controls: grammarControl, make: (d, i) => scanRules(small(rulesOf(d, i))) }),
  fill: view<Grammars>({ controls: grammarControl, make: (d, i) => fill(small(rulesOf(d, i))) }),
  precedence: view<Prec>({
    problems: (d) => ([...relationsFor(d).rel.values()].some((r) => r.length > 1) ? ['two relations in one cell'] : []),
    controls: (d) => [tokens(d.tries.map((t) => cut(t).join(' ')))],
    make: (d, i) => precedence(d, i.word),
  }),
  numbers: view<{ rules: string[] }>({ make: (d) => twoNumbers(d.rules) }),
  relation: view<RelTask>({ task: relTask }),
}
