/*
  Nexora Motion, compiler: the pictures of chapter 4 (Part C). `run` and `cell`
  are the two examples the other chapters can copy: a figure that runs the
  reader's own input, and a task with an exact check. The others are in ../ll/:
  sets.ts (FIRST and FOLLOW), table.ts (the table and the LL(1) test) and
  descent.ts (functions, and top-down against bottom-up).
*/
import { motion } from '../../record.ts'
import type { Lesson } from '../../model.ts'
import { cut, END, EPS, ll1Table, llRun, readGrammar, ruleText, starts, vanishes, type Grammar } from '../grammar.ts'
import { parseTree } from '../draw.ts'
import { view, type Views } from '../view.ts'
import { descentViews } from '../ll/descent.ts'
import { setViews } from '../ll/sets.ts'
import { tableViews } from '../ll/table.ts'

interface Run {
  rules: string[]
  tries: string[]
  /** Leave the tree out: for a longer input, where only the stack matters. */
  tree?: false
}

/** The predictive parser on one input: the stack, the input and the tree it builds. */
function run(g: Grammar, word: string[], withTree: boolean): Lesson {
  const m = motion({ id: 'll-run', eyebrow: 'LL(1)', title: 'Run the predictive parser' })
  const input = m.array('input', [...word, END], { title: 'Input', index: false })
  const stack = m.stack('stack', [END, g.start])
  const tree = withTree ? parseTree(m, 'tree', 'Parse tree') : null
  const root = tree?.node(g.start) ?? null
  tree?.setRoot(root)
  // The tree node of each symbol on the stack, top first.
  let open: (string | null)[] = [root, null]
  let read = 0
  m.point('next', input.at(0))
  m.step('Start', `The stack holds ${g.start} above ${END}. The parser looks at the top of the stack and at the next token, nothing else.`)
  for (const row of llRun(g, word)) {
    const [top] = row.stack
    const t = row.rest[0]
    m.calm()
    if (row.action === 'accept') {
      m.mark(stack.top!, 'done')
      m.step('Accepted', 'Only $ is left on both sides: the whole input was derived from the start symbol.', { result: 'accepted' })
      break
    }
    if (row.action === 'error') {
      m.mark(stack.top!, 'error')
      m.step('Error', g.vars.includes(top) ? `The cell M[${top}, ${t}] is empty, so no rule of ${top} can start with ${t} here.` : `The top is ${top} but the next token is ${t}. They must be the same.`, { result: 'rejected' })
      break
    }
    if (row.action === 'match') {
      m.mark(input.at(read)!, 'done')
      if (open[0]) m.mark(open[0], 'done')
      stack.pop()
      open = open.slice(1)
      m.point('next', input.at(++read))
      m.step(`Match ${t}`, `Top and next token are both ${t}: take them off together.`)
      continue
    }
    const { lhs, rhs } = g.rules[row.action - 1]
    const node = open[0]
    stack.pop()
    for (const s of [...rhs].reverse()) m.mark(stack.push(s), 'active')
    const kids = (rhs.length ? rhs : [EPS]).map((s, i) => {
      if (!tree || !node) return null
      const k = tree.node(s)
      tree.attach(node, k, i)
      return k
    })
    if (node) m.mark(node, 'focus')
    open = [...(rhs.length ? kids : []), ...open.slice(1)]
    const rule = g.rules[row.action - 1]
    const why = starts(g, rhs).has(t) ? `${rhs.join(' ')} can start with ${t}` : `${rhs.join(' ') || EPS} can vanish, and ${t} is in FOLLOW(${lhs})`
    m.step(`Use ${ruleText(rule)}`, `M[${lhs}, ${t}] holds this rule because ${why}. ${rhs.length > 1 ? 'Its right side goes on the stack backwards, so its first symbol is on top.' : rhs.length ? 'Its right side takes the place of the left side.' : `${lhs} leaves the stack and nothing takes its place.`}`)
  }
  return m.done()
}

interface Cell {
  rules: string[]
  /** The cell to fill. */
  at: [variable: string, terminal: string]
  ask?: string
}
const EMPTY = 'empty (an error)'

export const views: Views = {
  ...setViews,
  ...tableViews,
  ...descentViews,
  run: view<Run>({
    controls: (d) => [{ kind: 'text', key: 'word', label: 'Your own tokens', tries: d.tries, max: 14 }],
    make: (d, i) => {
      const g = readGrammar(d.rules)
      const word = cut(i.word, g.vars)
      const odd = word.find((t) => !g.terminals.includes(t))
      if (odd) throw new Error(`${odd} is not a token here. Use ${g.terminals.join(' ')}.`)
      if (word.length > 7) throw new Error('Use at most 7 tokens.')
      return run(g, word, d.tree !== false)
    },
  }),
  cell: view<Cell>({
    task: (d) => {
      const g = readGrammar(d.rules)
      const [a, t] = d.at
      const right = (ll1Table(g).get(`${a} ${t}`) ?? []).map((n) => ruleText(g.rules[n - 1]))
      const options = [...g.rules.filter((r) => r.lhs === a).map(ruleText), EMPTY]
      return {
        ask: d.ask ?? `Which rule goes in M[${a}, ${t}]?`,
        clue: `Which right side of ${a} can start with ${t}? If one can vanish, look at FOLLOW(${a}).`,
        gaps: [{ key: 'rule', label: `M[${a}, ${t}]`, options }],
        answer: { rule: right[0] ?? EMPTY },
        check: ({ rule }) => {
          if (rule === (right[0] ?? EMPTY)) return { ok: true, say: right.length > 1 ? `Right, and ${right[1]} goes there too: this grammar is not LL(1).` : 'Right.' }
          if (rule === EMPTY) return { ok: false, say: `${right[0]} belongs here.` }
          const r = g.rules.find((x) => ruleText(x) === rule)!
          const can = [...starts(g, r.rhs)].join(', ') || 'nothing'
          return { ok: false, say: `${r.rhs.join(' ') || EPS} can start with ${can}${vanishes(g, r.rhs) ? `, or vanish before ${[...g.follow[a]].join(', ')}` : ''}. ${t} is not among them.` }
        },
      }
    },
  }),
}
