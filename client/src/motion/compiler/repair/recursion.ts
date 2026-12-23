/* Chapter 3, lesson 3: left recursion found and removed, left factoring, and what a repair promises. */
import { motion } from '../../record.ts'
import type { Lesson } from '../../model.ts'
import { EPS, isA, ruleText, type Grammar } from '../grammar.ts'
import type { Control } from '../view.ts'
import { grammarControl, grammarOf, type Named } from './ambiguity.ts'
import { depthFor, difference, parses, treeCount, words, witness } from './trees.ts'
import { altText, direct, firstEdges, leftCycle, lineOf, linesOf, noEps, noUnits, removeCommonStarts, removeRecursion, rulesOf, toGrammar, type Change, type Rules } from './transform.ts'
import { clip, folded, grammarLines, Growing, heightOf, Lines, list, readWord, said, tokenRow } from './draw.ts'

const PLACES: [number, number][][] = [[], [[0, 0]], [[0, 0], [1.4, 0]], [[0, 0], [2, 0], [1, 1]], [[0, 0], [1.6, 0], [1.6, 1], [0, 1]], [[1, 0], [2, 0.9], [1.6, 2], [0.4, 2], [0, 0.9]], [[0, 0], [1, 0], [2, 0.5], [2, 1.5], [1, 2], [0, 2]]]

function firstGraph(g: Grammar): Lesson {
  if (g.vars.length > 6) throw new Error('Use at most 6 variables.')
  const m = motion({ id: 'first-graph', eyebrow: 'Left recursion', title: 'Who can stand first?' })
  const box = new Lines(m, 'g', 'Grammar').show(grammarLines(g))
  const G = m.graph('first', Object.fromEntries(g.vars.map((v, i) => [v, PLACES[g.vars.length][i]])), [], { directed: true, title: 'Starts with' })
  m.step('One node for each variable', 'Read only the start of every right side. If it is a variable, draw an arrow to it.')
  const edges = firstEdges(g)
  for (const v of g.vars) {
    const mine = edges.filter((e) => e.from === v)
    m.calm(false)
    for (const e of Object.values(m.links)) e.tone = 'base'
    for (const e of mine) G.edge(v, e.to).markEdge(v, e.to, 'active')
    m.mark(v, 'active')
    box.mark(v, 'focus')
    const hidden = mine.find((e) => e.gone.length)
    m.step(clip(mine.length ? `${v} can start with ${list(mine.map((e) => e.to))}` : `${v} starts with no variable`, 60), clip(hidden ? `In ${v} → ${altText(hidden.rhs)}, ${list(hidden.gone)} can become ${EPS}. Then ${hidden.to} stands first, so it gets an arrow too.` : mine.length ? `The first symbol of ${v} → ${altText(mine[0].rhs)} is the variable ${mine[0].to}${mine[0].to === v ? ' itself' : ''}.` : 'Each of its right sides starts with a token or is ε.'))
  }
  m.calm(false)
  for (const e of Object.values(m.links)) e.tone = 'base'
  const loop = leftCycle(g)
  if (!loop) {
    m.step('No way back', 'Follow the arrows from any node: you never return to it. The grammar is not left recursive.', { result: 'free from left recursion' })
    return m.done()
  }
  loop.forEach((v, i) => G.markEdge(v, loop[(i + 1) % loop.length], 'error'))
  m.mark(loop[0], 'error')
  m.step('A way back', clip(loop.length === 1 ? `${loop[0]} reaches itself in one step. This is direct left recursion.` : `${[...loop, loop[0]].join(' → ')} comes back. This is indirect left recursion: no single rule shows it.`), { result: `left recursive: ${loop.join(', ')}` })
  return m.done()
}

/* --------------------------------------------- the tree leans the other way */

function lean(g: Grammar, word: string[]): Lesson {
  const v = g.vars.find((x) => g.rules.some((r) => r.lhs === x && r.rhs[0] === x))
  if (!v) throw new Error('No rule starts with its own variable here, so there is no direct left recursion to remove.')
  const d = direct(rulesOf(g), v)!
  const after = toGrammar(d.rules)
  const m = motion({ id: 'lean', eyebrow: 'Left recursion', title: 'The ending comes first' })
  const old = new Lines(m, 'g', 'Before').show(grammarLines(g))
  const [ta, tb] = [parses(g, word).trees, parses(after, word).trees]
  if (!ta.length) throw new Error(`The grammar does not make ${said(word)}. Try another string.`)
  tokenRow(m, word)
  m.step('Split the rules', clip(`${v} ends with ${list(d.ends.map(altText), 'or')}. Before that it repeats, and each time it leaves ${list(d.tails.map(altText), 'or')} behind.`))
  const A = new Growing(m, 'a', 'Tree before', folded(ta[0]))
  for (let k = 0; k <= heightOf(A.root); k++) {
    m.calm()
    const made = A.to(k)
    if (made.length) m.mark(made[0], 'active')
    old.mark(v, 'focus')
    if (made.length) m.step(k ? 'Deeper, and nothing read' : 'The last piece comes first', k ? `${v} is still at the left end. A parser that starts at the top has not matched one token yet.` : `The top rule writes the end of the string. The first token is far down, so a parser that starts at the top must guess how deep.`)
  }
  m.calm()
  const now = new Lines(m, 'h', 'After').show(grammarLines(after), [v, d.name])
  m.step('Write the ending first', clip(`Start with ${list(d.ends.map(altText), 'or')}, then let ${d.name} add ${list(d.tails.map(altText), 'or')} as often as needed, and stop with ε.`))
  now.show(grammarLines(after))
  const B = new Growing(m, 'b', 'Tree after', folded(tb[0]))
  for (let k = 0; k <= heightOf(B.root); k++) {
    m.calm()
    const made = B.to(k)
    if (made.length) m.mark(made[0], 'active')
    if (made.length) m.step(k ? 'One more piece is read' : 'The first piece comes first', k === heightOf(B.root) ? `${d.name} becomes ε when nothing is left to add.` : k ? `${d.name} sees the next token and knows at once whether to go on.` : 'The top rule starts with the first token of the string. The parser can match it at once.')
  }
  m.calm()
  m.step('Same string, other lean', 'The language is the same. But the tree now grows to the other side, so the grouping can no longer be read from it.', { result: `${linesOf(d.rules).find((l) => l.startsWith(`${v} →`))}` })
  return m.done()
}

/* ------------------------------------------------ a repair, change by change */

/** What one of the repairs does to a grammar. */
const REPAIR: Record<string, { name: string; run: (g: Grammar) => Change[]; none: string }> = {
  recursion: { name: 'Remove left recursion', run: removeRecursion, none: 'The grammar is not left recursive, so there is nothing to remove.' },
  factor: { name: 'Left factor', run: removeCommonStarts, none: 'No two rules of one variable start with the same symbol, so there is nothing to factor.' },
  eps: { name: 'Remove ε-rules', run: (g) => one(g, noEps(g), 'Remove the ε-rules', 'For every variable that can vanish, write each rule once with it and once without it.'), none: 'There is no ε-rule to remove.' },
  unit: { name: 'Remove unit rules', run: (g) => one(g, noUnits(g), 'Remove the unit rules', 'A rule like A → B only passes on. Give A the right sides of B instead.'), none: 'There is no unit rule to remove.' },
}
const one = (g: Grammar, rules: Rules, title: string, why: string): Change[] => (linesOf(rules).join() === linesOf(rulesOf(g)).join() ? [] : [{ title, why, rules, hot: rules.filter((r) => !linesOf(rulesOf(g)).includes(lineOf(r))).map(([v]) => v) }])

function repair(g: Grammar, how: string): Lesson {
  const m = motion({ id: 'repair', eyebrow: 'Repair', title: REPAIR[how].name })
  const box = new Lines(m, 'g', 'Grammar').show(grammarLines(g))
  const steps = REPAIR[how].run(g)
  const loop = leftCycle(g)
  m.step('Before', how === 'recursion' ? (loop ? clip(`Left recursive through ${list(loop)}. ${loop.length > 1 || g.vars.some((v) => v !== loop[0] && firstEdges(g).some((e) => e.from === v && e.to === g.start)) ? `Take the variables in the order ${g.vars.join(', ')}, and never let a rule start with an earlier one.` : 'Split the rules into tails, which follow the variable, and ends, which start without it.'}`) : REPAIR.recursion.none) : how === 'factor' ? 'With one token to look at, a parser cannot choose between two rules that start in the same way.' : steps.length ? 'Look for the rules that must go.' : REPAIR[how].none)
  for (const c of steps) {
    box.show(c.rules.map((r) => [r[0], lineOf(r)]), c.hot)
    m.step(clip(c.title, 60), clip(c.why))
  }
  if (!steps.length) {
    m.step('Nothing to do', REPAIR[how].none, { result: 'unchanged' })
    return m.done()
  }
  const last = steps[steps.length - 1].rules
  box.show(last.map((r) => [r[0], lineOf(r)]))
  const after = toGrammar(last)
  const n = Math.min(depthFor(g, 7, 700), depthFor(after, 7, 700))
  const diff = difference(g, after, n)
  if (diff) throw new Error(`The repair changed the language at ${said(diff.word)}. Please report this grammar.`)
  m.step(how === 'recursion' ? 'No variable can reach itself first' : how === 'factor' ? 'Every choice waits for its own token' : 'Done', `Checked: both grammars make the same strings, up to ${n} tokens.`, { result: 'same language' })
  return m.done()
}

/* ------------------------------------------------------ what it promises */

const has = {
  'left recursive': (g: Grammar) => !!leftCycle(g),
  'common start': (g: Grammar) => removeCommonStarts(g).length > 0,
  'ε-rule': (g: Grammar) => g.rules.some((r) => !r.rhs.length),
  'unit rule': (g: Grammar) => g.rules.some((r) => r.rhs.length === 1 && g.vars.includes(r.rhs[0])),
  ambiguous: (g: Grammar) => witness(g, depthFor(g, 6, 400)) !== null,
  'LL(1)': (g: Grammar) => isA(g, 'll1'),
}
const WHY: Record<keyof typeof has, (g: Grammar, yes: boolean) => string> = {
  'left recursive': (g, y) => (y ? `${leftCycle(g)!.join(', ')} can still reach itself at the start of a string.` : 'No variable can come back to itself at the start.'),
  'common start': (_, y) => (y ? 'Two rules of one variable still begin with the same symbol.' : 'The rules of each variable begin differently.'),
  'ε-rule': (_, y) => (y ? 'At least one rule still makes ε.' : 'No rule makes ε.'),
  'unit rule': (_, y) => (y ? 'Some rule still only passes on to another variable.' : 'No rule only passes on to another variable.'),
  ambiguous: (g, y) => {
    const n = depthFor(g, 6, 400)
    const w = y ? witness(g, n)! : ''
    return y ? `${said(w)} has ${treeCount(g, words(w)) > 2 ? 'more than two' : 'two'} trees.` : `Every string of up to ${n} tokens has one tree.`
  },
  'LL(1)': (_, y) => (y ? 'One token is enough to choose every rule. Chapter 4 shows the test.' : 'Somewhere one token is not enough to choose a rule. Chapter 4 shows the test.'),
}

function promise(g: Grammar, how: string): Lesson {
  const m = motion({ id: 'promise', eyebrow: 'Repair', title: 'What does it promise?' })
  const box = new Lines(m, 'g', 'Grammar').show(grammarLines(g))
  const keys = Object.keys(has) as (keyof typeof has)[]
  const steps = REPAIR[how].run(g)
  const G = m.grid('p', keys.map(() => [null, null]), { rowHeads: keys, colHeads: ['before', 'after'] })
  keys.forEach((k, r) => G.set(r, 0, has[k](g) ? 'yes' : 'no'))
  m.step('Before the repair', 'What is true of this grammar? The first five are what people hope to remove. The last is what a top-down parser needs.')
  const after = steps.length ? toGrammar(steps[steps.length - 1].rules) : g
  box.show(grammarLines(after), steps.length ? after.vars.filter((v) => !grammarLines(g).some(([, l]) => l === grammarLines(after).find(([x]) => x === v)![1])).slice(0, 2) : [])
  m.step(REPAIR[how].name, steps.length ? 'The new grammar makes the same strings. Now ask the six questions again.' : REPAIR[how].none)
  const broke: string[] = []
  keys.forEach((k, r) => {
    m.calm(false)
    const [x, y] = [has[k](g), has[k](after)]
    G.set(r, 1, y ? 'yes' : 'no')
    G.mark(r, 1, 'active')
    if (x !== y) broke.push(`${k}: ${y ? 'yes' : 'no'}`)
    m.step(clip(`${k[0] === 'ε' ? 'ε' : k[0].toUpperCase()}${k.slice(1)}? ${y ? 'Yes' : 'No'}`, 60), clip(`${WHY[k](after, y)}${x === y ? ' As before.' : ' This changed.'}`))
  })
  m.calm(false)
  m.step('Only what it says', broke.length ? 'The repair changed these answers. Every other property must be checked on its own.' : 'The repair changed none of the six answers.', { result: broke.join(' · ') || 'nothing changed' })
  return m.done()
}

/* ------------------------------------------------------- left factoring */

function factor(g: Grammar, word: string[]): Lesson {
  const m = motion({ id: 'factor', eyebrow: 'Left factoring', title: 'Write the common start once' })
  const steps = removeCommonStarts(g)
  const box = new Lines(m, 'g', 'Rules').show(g.rules.map((r, i) => [String(i), ruleText(r)]))
  const row = tokenRow(m, word, 'Input')
  const first = steps[0]
  if (!first) throw new Error('No two rules of one variable start with the same symbol, so there is nothing to factor.')
  const v = first.hot[0]
  const clash = g.rules.map((r, i) => ({ r, i })).filter(({ r }) => r.lhs === v)
  const start = clash.map(({ r }) => r.rhs[0]).find((s, i, a) => a.indexOf(s) !== i)
  const both = clash.filter(({ r }) => r.rhs[0] === start)
  both.slice(0, 2).forEach(({ i }) => box.mark(String(i), 'focus'))
  if (word[0]) m.mark(row.at(0), 'active')
  m.step(`${both.length} rules fit the first token`, `${both.length} rules of ${v} start with ${start}. After one token the parser would have to guess which one is right.`)
  m.calm(false)
  for (const c of steps) {
    box.show(c.rules.map((r) => [`n${r[0]}`, lineOf(r)]), c.hot.map((x) => `n${x}`))
    m.step(clip(c.title, 60), clip(c.why))
  }
  const after = toGrammar(steps[steps.length - 1].rules)
  box.show(grammarLines(after).map(([k, l]) => [`n${k}`, l]))
  const t = parses(after, word).trees[0]
  if (!t) throw new Error(`The grammar does not make ${said(word)}. Try another string.`)
  const settled = isA(after, 'll1')
  const grow = new Growing(m, 't', 'Its tree now', folded(t))
  for (let k = 0; k <= heightOf(grow.root); k++) {
    m.calm(false)
    const made = grow.to(k)
    if (made.length) m.mark(made[0], 'active')
    if (made.length) m.step(k ? 'Now choose' : 'Read the common part', k ? settled ? 'The common part is behind us. The next token alone names the rule.' : 'The common part is behind us, so the choice is made with more of the string read.' : 'No choice is needed here: every string begins this way.')
  }
  m.calm(false)
  m.step(settled ? 'The choice moved to its token' : 'Later, but not yet settled', settled ? 'Nothing was added to the language and nothing was lost. The parser only decides later.' : 'The language is the same. But for some token two rules still fit, so factoring alone was not enough.', { result: 'same language' })
  return m.done()
}

type Word = { grammars: Named[]; tries: string[] }
const wordControl = (d: Word): Control => ({ kind: 'text', key: 'word', label: 'Your own string', tries: d.tries, max: 40 })
export const recursionViews = {
  'first-graph': {
    controls: (d: { grammars: Named[] }): Control[] => [grammarControl(d.grammars)],
    make: (_: unknown, i: Record<string, string>) => firstGraph(grammarOf(i.rules)),
  },
  lean: {
    controls: (d: Word): Control[] => [grammarControl(d.grammars), wordControl(d)],
    make: (_: unknown, i: Record<string, string>) => {
      const g = grammarOf(i.rules)
      return lean(g, readWord(g, i.word))
    },
  },
  repair: {
    controls: (d: { grammars: Named[] }): Control[] => [grammarControl(d.grammars)],
    make: (d: { how: string }, i: Record<string, string>) => repair(grammarOf(i.rules), d.how),
  },
  factor: {
    controls: (d: Word): Control[] => [grammarControl(d.grammars), wordControl(d)],
    make: (_: unknown, i: Record<string, string>) => {
      const g = grammarOf(i.rules)
      return factor(g, readWord(g, i.word))
    },
  },
  promise: {
    controls: (d: { grammars: Named[]; how?: string }): Control[] => [
      grammarControl(d.grammars),
      { kind: 'choice', key: 'how', label: 'Repair', options: [['recursion', 'Left recursion'], ['factor', 'Common starts'], ['eps', 'ε-rules'], ['unit', 'Unit rules']], value: d.how ?? 'recursion' },
    ],
    make: (_: unknown, i: Record<string, string>) => promise(grammarOf(i.rules), i.how),
  },
}
