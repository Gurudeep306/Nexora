/*
  Nexora Motion, compiler, chapter 6: which methods take a grammar. One grammar
  walks through the tests; a row of grammars draws the borders between the
  methods; and Yacc settles the conflicts of an ambiguous grammar.
*/
import { motion } from '../../record.ts'
import type { Lesson } from '../../model.ts'
import { actionsOf, automaton, ll1Table, readGrammar, type Method } from '../grammar.ts'
import { parseTree } from '../draw.ts'
import { and, build, clash, grammars, linesOf, NAMES, needGrammars, rule, Sheet, type Built, type Named } from './words.ts'
import { view } from '../view.ts'

type Test = Method | 'll1'
const LR: Method[] = ['lr0', 'slr', 'lalr', 'lr1']
const SHORT: Record<Test, string> = { ll1: 'LL(1)', lr0: 'LR(0)', slr: 'SLR', lalr: 'LALR', lr1: 'CLR' }

const llClash = (b: Built) => [...ll1Table(b.g)].find(([, r]) => r.length > 1)
export const takes = (b: Built, m: Test) => (m === 'll1' ? !llClash(b) : !b.bad[m].length)

export function settle(b: Built): Lesson {
  const { g } = b
  const M = motion({ id: 'lr-place', eyebrow: 'Which parsers?', title: 'Five tests in order' })
  const shells = M.grid('shells', [LR.map(() => '').concat('')], { title: 'Smallest LR class', colHeads: [...LR.map((m) => SHORT[m]), 'none'] })
  const T = new Sheet(M, 'tests', ['states', 'takes it'], { title: 'Tests' })
  M.point('G', shells.at(0, 0))
  const ll = llClash(b)
  let row = T.add('LL(1)', ['–', ll ? 'no' : 'yes'])
  T.mark(row, ll ? 'error' : 'done', 1)
  if (ll) {
    const [cell, r] = ll
    M.step('LL(1): no', `The cell M[${cell.split(' ').join(', ')}] holds ${and(r.slice(0, 2).map((n) => rule(g, g.rules[n - 1])))}. LL(1) stands apart from the LR classes, so go on with the others.`)
  } else M.step('LL(1): yes', 'No cell of the LL(1) table holds two rules. So the grammar is CLR(1) for certain; the smaller LR classes still need their own tests.')
  let home = 4
  LR.forEach((m, k) => {
    M.calm()
    const ok = !b.bad[m].length
    if (home < k) return
    row = T.add(NAMES[m], [b.auto[m].states.length, ok ? 'yes' : 'no'])
    T.mark(row, ok ? 'done' : 'error', 1)
    if (ok) {
      home = k
      M.step(`${NAMES[m]}: yes`, k === 3 ? 'With exact lookaheads and no merging, no cell holds two actions.' : `No cell of its table holds two actions. The methods after it are stronger, so they take the grammar too.`)
      return
    }
    const c = b.bad[m][0]
    M.point('G', shells.at(0, k + 1))
    const merged = m === 'lalr' && !b.bad.lr1.length
    const why = { lr0: 'LR(0) reduces without looking.', slr: 'FOLLOW lets both act.', lalr: merged ? 'Merging united the lookaheads.' : 'United or not, the lookaheads clash.', lr1: 'One token is not enough to decide.' }[m]
    M.step(`${NAMES[m]}: no`, `State ${c.state} on ${c.on}: ${clash(g, c)}. ${why}`)
  })
  M.calm()
  if (home < 4) {
    shells.region('home', 0, home, 0, 3, 'active')
    M.step(`Its place: ${SHORT[LR[home]]}`, `${home ? `The smallest class that takes it is ${NAMES[LR[home]]}, not ${NAMES[LR[home - 1]]}.` : 'Even LR(0) takes it, so every LR method does.'} The number of states is the same up to LALR(1).`)
  } else M.step('Its place: outside', 'Not even CLR(1) takes it. The grammar may be ambiguous, or it may need more than one token of lookahead.')
  return M.done()
}
export const place = view<{ grammars: Named[] }>({ problems: needGrammars, controls: grammars, make: (_, i) => settle(build(linesOf(i))) })

interface Ladder {
  methods: Test[]
  grammars: (Named & { why: string })[]
  last: string
}
function climb(d: Ladder): Lesson {
  const M = motion({ id: 'lr-ladder', eyebrow: 'Power', title: 'Who takes what?' })
  const G = M.grid('who', d.grammars.map(() => d.methods.map(() => '')), { rowHeads: d.grammars.map((x) => x.name), colHeads: d.methods.map((m) => SHORT[m]) })
  G.s.dense = d.methods.length > 4
  d.grammars.forEach((x, r) => {
    M.calm(false)
    const b = build(x.rules)
    const yes = d.methods.map((m) => takes(b, m))
    yes.forEach((ok, c) => G.set(r, c, ok ? '✓' : '✗').mark(r, c, ok ? 'active' : 'muted'))
    M.step(`Grammar ${x.name}: ${yes.some(Boolean) ? and(d.methods.filter((_, c) => yes[c]).map((m) => SHORT[m])) : 'none of them'}`, `${b.g.vars.map((v) => `${v} → ${b.g.rules.filter((q) => q.lhs === v).map((q) => rule(b.g, q).split(' → ')[1]).join(' | ')}`).join(', ')}. ${x.why}`)
  })
  M.calm(false)
  d.grammars.forEach((_, r) => d.methods.forEach((_, c) => G.mark(r, c, G.get(r, c) === '✓' ? 'done' : 'muted')))
  M.step('Read the columns', d.last)
  return M.done()
}
export const ladder = view<Ladder>({ problems: (d) => [...needGrammars(d), ...(d.last ? [] : ['data.last says what the finished picture shows'])], make: climb })

/* ------------------------------------------------ Yacc */

type Rank = 'shift' | 'times' | 'plus' | 'right'
const SAY: Record<Rank, string> = { shift: 'no order given', times: '× first, both left', plus: '+ first, both left', right: 'equal, both right' }

/** E → E + E | E × E | digit under Yacc: a conflict is settled by the default (shift) or by the declared order. */
export function yaccRun(text: string, rank: Rank) {
  const g = readGrammar(['E → E + E | E × E | d'])
  const a = automaton(g, 'lalr')
  const move = new Map(a.edges.map((e) => [`${e.from} ${e.on}`, e.to]))
  const toks = [...text]
  const out: { act: 'shift' | 'reduce' | 'accept'; conflict: boolean; top?: string; next: string; value?: number; right?: boolean }[] = []
  let states = [0]
  const vals: (number | string)[] = []
  for (let i = 0; ; ) {
    const next = toks[i] ?? '$'
    const kind = /\d/.test(next) ? 'd' : next
    const acts = actionsOf(g, a.states[states[states.length - 1]], 'lalr').get(kind) ?? []
    if (!acts.length) throw new Error('Write digits with + and × between them, like 3×2+1.')
    if (acts.includes('accept')) {
      out.push({ act: 'accept', conflict: false, next })
      return { out, value: vals[0] as number }
    }
    const conflict = acts.length > 1
    const top = String(vals[vals.length - 2] ?? '')
    const level = (o: string) => (rank === 'times' ? (o === '×' ? 2 : 1) : rank === 'plus' ? (o === '+' ? 2 : 1) : 1)
    const reduce = conflict && rank !== 'shift' && rank !== 'right' && level(top) >= level(next)
    if (acts.includes('shift') && !reduce) {
      out.push({ act: 'shift', conflict, top, next })
      vals.push(kind === 'd' ? Number(next) : next)
      states.push(move.get(`${states[states.length - 1]} ${kind}`)!)
      i++
      continue
    }
    const n = acts.find((x): x is number => typeof x === 'number')!
    const len = g.rules[n - 1].rhs.length
    states = states.slice(0, states.length - len)
    if (len === 3) {
      const [x, o, y] = vals.splice(-3) as [number, string, number]
      vals.push(o === '+' ? x + y : x * y)
    }
    out.push({ act: 'reduce', conflict, top, next, value: vals[vals.length - 1] as number, right: len === 3 })
    states.push(move.get(`${states[states.length - 1]} E`)!)
  }
}

function yaccPlay(text: string, rank: Rank, drawn: boolean): Lesson {
  const { out, value } = yaccRun(text, rank)
  const M = motion({ id: 'lr-yacc', eyebrow: 'Yacc', title: 'The same rules, another value' })
  const input = M.array('input', [...text, '$'], { title: 'Input', index: false })
  input.s.dense = true
  const stack = M.stack('stack', [])
  const tree = drawn ? parseTree(M, 'tree', 'What is computed') : null
  if (tree) tree.s.roots = []
  const nodes: string[] = []
  let read = 0
  M.point('next', input.at(0))
  M.step('Start', `E → E + E | E × E | number, with ${SAY[rank]}. The operators are tokens; every number is an E.`)
  for (const s of out) {
    M.calm()
    if (s.act === 'accept') {
      M.mark(tree ? nodes[0] : stack.top!, 'done')
      M.step(`The value is ${value}`, rank === 'shift' ? 'Every clash was settled by shift, so the operator nearest the end was always done first.' : 'The declared order settled every clash.', { result: `value ${value}` })
      break
    }
    if (s.act === 'shift') {
      const num = /\d/.test(s.next)
      M.mark(stack.push(s.next), 'active')
      if (num) {
        nodes.push(tree?.node(s.next) ?? '')
        if (tree) tree.s.roots = [...tree.s.roots!, nodes[nodes.length - 1]]
      }
      M.point('next', input.at(++read))
      if (num) continue // the number and its reduce to E are one step with the operator before it
      if (s.conflict) M.step(`${s.top} or ${s.next} first? Shift`, rank === 'shift' ? `Reduce the ${s.top} on the stack, or shift ${s.next}? Nothing is declared, so Yacc shifts. The ${s.top} has to wait.` : rank === 'right' ? `Equal rank and right associative: shift ${s.next}, and the ${s.top} waits.` : `${s.next} ranks higher than ${s.top}, so shift it. The ${s.top} waits.`)
      else M.step(`Shift ${s.next}`, 'Only a shift is possible here, so there is nothing to settle.')
      continue
    }
    if (!s.right) {
      // d → E: the digit on the stack is its value already.
      if (s.next === '$' || /[+×]/.test(s.next)) if (nodes.length > 1) M.step(`Read ${stackTop(M, stack.top)}`, 'A number is never in doubt: it becomes an E with its value at once.')
      continue
    }
    const why = !s.conflict ? 'The input is at its end, so only a reduce is possible.' : rank === 'times' || rank === 'plus' ? `${s.top} does not rank below ${s.next}, so reduce first.` : 'Reduce.'
    for (let k = 0; k < 3; k++) stack.pop()
    const [x, y] = nodes.splice(-2)
    const op = tree?.node(s.top!) ?? ''
    nodes.push(op)
    if (tree) {
      tree.attach(op, x, 0).attach(op, y, 1)
      M.block(op).under = `= ${s.value}`
      M.mark(op, 'active')
      tree.s.roots = [...tree.s.roots!.filter((r) => r !== x && r !== y), op]
    }
    M.mark(stack.push(s.value!), 'active')
    M.step(`Reduce by ${s.top}: ${s.value}`, `${why} Two values and ${s.top} leave the stack, and ${s.value} comes back.`)
  }
  return M.done()
}
const stackTop = (M: ReturnType<typeof motion>, id: string | null) => String(M.block(id!).fields[0].value)

export const yacc = view<{ tries: string[]; ranks?: Rank[]; /** Without the tree there is room for a third operator on a phone. */ tree?: false }>({
  controls: (d) => [
    { kind: 'text', key: 'text', label: 'Your own expression', tries: d.tries, max: 9 },
    { kind: 'choice', key: 'rank', label: 'What is declared', options: (d.ranks ?? ['shift', 'times', 'plus']).map((r) => [r, { shift: 'Nothing', times: '× first', plus: '+ first', right: 'Right' }[r]]) },
  ],
  make: (d, i) => {
    const text = i.text.replace(/\s/g, '').replace(/[*x·]/g, '×')
    if (!/^\d([+×]\d){0,3}$/.test(text)) throw new Error('Write one-digit numbers with + or × between them, at most four, like 3×2+1.')
    return yaccPlay(text, i.rank as Rank, d.tree !== false)
  },
})
