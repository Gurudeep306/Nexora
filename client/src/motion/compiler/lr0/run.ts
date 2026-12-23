/*
  Nexora Motion, compiler, chapter 5: the shift-reduce parser at work. The stack
  and the input are one line, as in a sentential form; the trees of what has
  been reduced hang under it.
*/
import { motion, type Motion } from '../../record.ts'
import type { Lesson } from '../../model.ts'
import { actionsOf, afterDot, automaton, conflicts, END, EPS, lrRun, readGrammar, ruleText, type Automaton, type Grammar, type LrRow } from '../grammar.ts'
import { parseTree } from '../draw.ts'
import type { Task } from '../view.ts'
import { clip, fullCard, list, plural, setCard, small, stateId, states, symbols, word } from './kit.ts'

export interface Run {
  rules: string[]
  tries: string[]
}
/** The moves of a grammar's own LR(1) parser: no move is ever a guess. */
export function moves(g: Grammar, input: string[]): LrRow[] {
  const a = automaton(g, 'lr1', 200)
  if (conflicts(g, a).length) throw new Error('A parser would have to guess with this grammar.')
  return lrRun(g, a, input)
}
export const runProblems = (d: Run) => (conflicts(readGrammar(d.rules), automaton(readGrammar(d.rules), 'lr1', 200)).length ? ['this grammar is not LR(1), so the run would be a guess'] : [])

/** Rules whose right side also stands at the end of the stack, though reducing by them now is wrong, with the reason. */
export function decoys(g: Grammar, row: LrRow): { rule: string; why: string }[] {
  const a = automaton(g, 'lr0', 200)
  return g.rules.flatMap((r, i) => {
    const k = row.symbols.length - r.rhs.length
    if (i + 1 === row.action || !r.rhs.length || k < 0 || r.rhs.some((s, j) => row.symbols[k + j] !== s)) return []
    const next = [...row.symbols.slice(0, k), r.lhs]
    const fits = walk(a, next) !== null
    return [{ rule: ruleText(r), why: fits ? `${r.lhs} cannot stand before ${row.rest[0]} here` : `no rule can use ${next.join(' ')}` }]
  })
}
/** The state a stack leads to, or null when no stack looks like this. */
export function walk(a: Automaton, stack: string[]): number | null {
  let s = 0
  for (const x of stack) {
    const e = a.edges.find((y) => y.from === s && y.on === x)
    if (!e) return null
    s = e.to
  }
  return s
}

/** A tree of small tiles: seven leaves fit a phone. */
function forest(m: Motion, title?: string) {
  const t = parseTree(m, 'tree', title)
  t.s.dense = true
  return {
    ...t,
    t,
    node(v: string) {
      const id = t.node(v)
      m.block(id).shape = 'cell'
      return id
    },
  }
}

export function parse(g: Grammar, input: string[]): Lesson {
  const m = motion({ id: 'sr-run', eyebrow: 'Bottom-up', title: 'Shift and reduce' })
  const line = m.array('line', [...input, END], { title: 'Stack, then input', index: false })
  line.s.dense = true
  const f = forest(m, 'Tree')
  const roots: string[] = []
  const rows = moves(g, input)
  let depth = 0
  const show = (k: number) => {
    const row = rows[k]
    m.point('next', line.at(depth), 'base')
    line.s.order!.forEach((id, i) => m.mark(id!, i < depth ? 'base' : 'muted'))
    const r = typeof row.action === 'number' ? g.rules[row.action - 1] : null
    line.s.ranges = r && r.rhs.length ? [{ id: 'handle', r0: 0, r1: 0, c0: depth - r.rhs.length, c1: depth - 1, tone: 'active' }] : []
    f.t.s.roots = [...roots]
  }
  /** What the picture shows now: the handle that is ready, or why the parser goes on reading. */
  const ready = (k: number) => {
    const row = rows[k]
    if (row.action === 'accept') return ''
    if (row.action === 'error') return ` No right side can go on with ${row.rest[0]}.`
    const bad = decoys(g, row)[0]
    const not = bad ? ` ${bad.rule} would also match, but ${bad.why}.` : ''
    if (row.action === 'shift') return bad ? `${not} So read on.` : ' No handle yet.'
    const r = g.rules[row.action - 1]
    return r.rhs.length ? ` ${r.rhs.join(' ')} is now the handle.${not}` : ` Now ${r.lhs} → ε can be used: the handle is empty.`
  }
  show(0)
  m.step('Start', clip(`Everything is still input. The parser may shift the next token, or reduce the end of the stack.${rows[0].action === 'shift' ? '' : ready(0)}`))
  rows.forEach((row, k) => {
    if (row.action === 'accept') {
      line.s.ranges = []
      m.mark(line.at(0), 'done')
      m.mark(roots[0], 'done')
      m.step('Accepted', `One tree is left and its root is ${g.start}. ${plural(input.length, 'shift')} and ${plural(rows.filter((r) => typeof r.action === 'number').length, 'reduction')}.`, { result: 'accepted' })
      return
    }
    if (row.action === 'error') {
      m.mark(line.at(depth), 'error')
      m.step('Error', clip(`${row.symbols.length ? `After ${row.symbols.join(' ')} the` : 'The'} parser can neither shift ${row.rest[0]} nor reduce.`), { result: 'rejected' })
      return
    }
    if (row.action === 'shift') {
      roots.push(f.node(row.rest[0]))
      depth++
      show(k + 1)
      m.mark(line.at(depth - 1), 'active')
      m.step(`Shift ${row.rest[0]}`, clip(`${row.rest[0]} moves from the input to the stack.${ready(k + 1)}`))
      return
    }
    const r = g.rules[row.action - 1]
    const n = r.rhs.length
    const up = f.node(r.lhs)
    const kids = n ? roots.splice(roots.length - n, n) : [f.node(EPS)]
    kids.forEach((c, i) => f.t.attach(up, c, i))
    roots.push(up)
    for (const id of line.s.order!.splice(depth - n, n)) m.removeBlock(id!)
    line.s.order!.splice(depth - n, 0, line.make(r.lhs))
    depth += 1 - n
    show(k + 1)
    m.mark(line.at(depth - 1), 'active')
    m.step(`Reduce ${ruleText(r)}`, clip(`${n ? `${r.rhs.join(' ')} becomes ${r.lhs}, and ${r.lhs} is drawn over ${n === 1 ? 'it' : 'them'}.` : `Nothing is taken off; ${r.lhs} is put on the stack.`}${ready(k + 1)}`))
  })
  return m.done()
}

/* ---------------------------------------------------------- count reductions */

/** The whole tree from the start; each reduction ticks one of its inner nodes. */
export function count(g: Grammar, input: string[]): Lesson {
  const rows = moves(g, input)
  if (rows[rows.length - 1].action !== 'accept') throw new Error('This string is not in the language, so it has no tree to count.')
  const m = motion({ id: 'sr-count', eyebrow: 'Bottom-up', title: 'Count the reductions' })
  const f = forest(m)
  const order: { id: string; rule: string; n: number }[] = []
  const roots: string[] = []
  for (const { action, rest } of rows) {
    if (action === 'shift') roots.push(f.node(rest[0]))
    if (typeof action !== 'number') continue
    const r = g.rules[action - 1]
    const id = f.node(r.lhs)
    const kids = r.rhs.length ? roots.splice(roots.length - r.rhs.length) : [f.node(EPS)]
    kids.forEach((c, i) => f.t.attach(id, c, i))
    roots.push(id)
    order.push({ id, rule: ruleText(r), n: r.rhs.length })
  }
  f.t.setRoot(roots[0])
  m.set({ tokens: input.length, reductions: 0 })
  m.step('The parse tree', 'The leaves are the tokens. Every other node is a variable, and the parser makes each of them with one reduction.')
  // Long runs tick several nodes at once, so that the whole count stays short.
  const by = Math.ceil(order.length / 8)
  for (let k = 0; k < order.length; k += by) {
    const now = order.slice(k, k + by)
    for (const x of order.slice(0, k)) m.mark(x.id, 'visited')
    m.mark(now.map((x) => x.id), now.length > 1 ? 'focus' : 'active')
    m.set({ reductions: k + now.length })
    const left = now[0].n - 1
    m.step(by === 1 ? `Reduction ${k + 1}: ${now[0].rule}` : `Reductions ${k + 1} to ${k + now.length}`, by === 1 ? (left > 0 ? `${now[0].n} symbols become one, so the line gets shorter by ${left}.` : left ? 'Nothing becomes a variable: the line gets longer by 1.' : 'One symbol becomes one symbol: the line does not get shorter.') : `The rules are ${list([...new Set(now.map((x) => x.rule))])}.`)
  }
  m.mark(order.map((x) => x.id), 'visited')
  const [n, r] = [input.length, order.length]
  const every2 = g.rules.every((x) => x.rhs.length > 1)
  m.step(plural(r, 'reduction'), every2 ? `Every rule here has at least two symbols, so each reduction shortens the line. From ${n} symbols to 1 there can be at most ${n} − 1 = ${n - 1}.` : `Rules with one symbol or none do not shorten the line, so the count can pass n − 1 = ${n - 1}.`, { result: `${plural(n, 'token')}, ${plural(r, 'reduction')}` })
  return m.done()
}

/* -------------------------------------------------- the derivation backwards */

export function backwards(g: Grammar, input: string[]): Lesson {
  const rows = moves(g, input)
  if (rows[rows.length - 1].action !== 'accept') throw new Error('This string is not in the language, so it has no derivation.')
  const forms = [input]
  const used: { rule: string; lhs: string; rhs: string[] }[] = []
  for (const { action, symbols: st, rest } of rows)
    if (typeof action === 'number') {
      const r = g.rules[action - 1]
      forms.push([...st.slice(0, st.length - r.rhs.length), r.lhs, ...rest.slice(0, -1)])
      used.push({ rule: ruleText(r), lhs: r.lhs, rhs: r.rhs })
    }
  if (used.length > 9) throw new Error('This run has too many reductions to read. Use a shorter string.')
  const m = motion({ id: 'sr-back', eyebrow: 'Bottom-up', title: 'The run, read backwards' })
  const a = setCard(m, 'run', 'Reductions')
  const keys = [a.row('m', input.join(' '))]
  m.step('The input', 'This is the first line. Each reduction writes a shorter or simpler line under it.')
  used.forEach((u, k) => {
    a.rest()
    keys.push(a.row('m', forms[k + 1].join(' ')))
    m.step(`Reduce ${u.rule}`, `${symbols(u.rhs)} becomes ${u.lhs}.${k + 1 === used.length ? ' The run ends with the start symbol.' : ''}`)
  })
  const b = setCard(m, 'deriv', 'Read backwards')
  a.rest()
  a.light(keys[used.length])
  b.row('m', g.start)
  m.step('Now start from the end', `The last line is ${g.start}, where every derivation begins.`)
  for (let k = used.length - 1; k >= 0; k--) {
    a.rest()
    b.rest()
    a.light(keys[k])
    b.row('m', `⇒ ${forms[k].join(' ')}`)
    const vars = forms[k + 1].filter((s) => g.vars.includes(s)).length
    m.step(`${used[k].lhs} becomes ${symbols(used[k].rhs)}`, vars > 1 ? `The line had ${vars} variables, and the last of them, ${used[k].lhs}, is replaced.` : `${used[k].lhs} is the only variable, so it is also the last one.`)
  }
  a.rest()
  b.rest()
  m.step('A rightmost derivation', 'In every line the last variable was replaced. So a bottom-up run is a rightmost derivation in reverse.', { result: 'rightmost, in reverse' })
  return m.done()
}

/* ------------------------------------------------------------- the LR parser */

const cellText = (g: Grammar, a: Automaton, s: number, t: string) => {
  const to = a.edges.find((e) => e.from === s && e.on === t)?.to
  if (g.vars.includes(t)) return to === undefined ? '' : String(to)
  return (actionsOf(g, a.states[s], a.method).get(t) ?? []).map((x) => (x === 'shift' ? `s${to}` : x === 'accept' ? 'acc' : `r${x}`)).join('/')
}

/** ACTION and GOTO, one state at a time: arrows on tokens are shifts, arrows on variables are gotos, a finished item fills its row. */
export function build(g: Grammar): Lesson {
  const a = states(g, 12)
  const m = motion({ id: 'lr-build', eyebrow: 'LR(0)', title: 'Write the table' })
  const ts = [...g.terminals, END]
  const heads = a.states.map((_, i) => String(i))
  const act = m.grid('action', a.states.map(() => ts.map(() => '')), { title: 'ACTION', rowHeads: heads, colHeads: ts })
  const go = m.grid('goto', a.states.map(() => g.vars.map(() => '')), { title: 'GOTO', rowHeads: heads, colHeads: g.vars })
  const names = g.rules.map((r, i) => `r${i + 1} is ${ruleText(r)}`)
  m.step('An empty table', clip(`One row for each set of items. s3 means shift and go to state 3; r2 means reduce by rule 2. Here ${names.join(', ')}.`))
  let c: ReturnType<typeof setCard> | null = null
  let bad = 0
  a.states.forEach((set, i) => {
    m.calm(false)
    c?.drop()
    c = fullCard(m, g, 'now', stateId(i), set, () => false, 'The set')
    const says: string[] = []
    const cells = ts.map((t, k) => [k, cellText(g, a, i, t)] as const).filter(([, v]) => v)
    for (const [k, v] of cells) act.set(i, k, v).mark(i, k, v.includes('/') ? 'error' : 'focus')
    const on = a.edges.filter((e) => e.from === i)
    const toks = on.filter((e) => !g.vars.includes(e.on))
    const vars = on.filter((e) => g.vars.includes(e.on))
    for (const e of vars) go.set(i, g.vars.indexOf(e.on), e.to).mark(i, g.vars.indexOf(e.on), 'focus')
    if (toks.length) says.push(`${toks.length === 1 ? 'An arrow' : 'Arrows'} on ${list(toks.map((e) => e.on))}: shift.`)
    if (vars.length) says.push(`${vars.length === 1 ? 'An arrow' : 'Arrows'} on ${list(vars.map((e) => e.on))}: GOTO.`)
    const done = set.filter((x) => x.n && !afterDot(g, x))
    if (done.length) says.push(`Finished: ${list(done.map((x) => `r${x.n}`))} in every cell of the row.`)
    if (set.some((x) => !x.n && x.dot)) says.push('The start item is finished: accept on $.')
    const two = cells.filter(([, v]) => v.includes('/')).length
    if (two) {
      bad++
      says.push(`${plural(two, 'cell')} with two actions: a conflict.`)
    }
    m.step(`Row ${i}`, clip(says.join(' ')))
  })
  m.calm(false)
  c!.drop()
  m.step(bad ? `${plural(bad, 'row')} with a conflict` : 'One action in every cell', bad ? 'A cell with two actions is a conflict, so this grammar is not LR(0).' : 'No cell has two actions, so the grammar is LR(0). An empty cell means error.', { result: bad ? 'not LR(0)' : 'LR(0)' })
  return m.done()
}

/** The table-driven parser: states ride on the stack, one cell decides every move. */
export function table(lines: string[], text: string): Lesson {
  const g = small(lines)
  const a = states(g, 12)
  if (conflicts(g, a).length) throw new Error('This grammar has an LR(0) conflict, so its table cannot run.')
  const input = word(text, g, 7)
  const m = motion({ id: 'lr-table', eyebrow: 'LR(0)', title: 'Run the table' })
  const ts = [...g.terminals, END]
  const heads = a.states.map((_, i) => String(i))
  const act = m.grid('action', a.states.map((_, s) => ts.map((t) => cellText(g, a, s, t) || null)), { title: 'ACTION', rowHeads: heads, colHeads: ts })
  const go = m.grid('goto', a.states.map((_, s) => g.vars.map((v) => cellText(g, a, s, v) || null)), { title: 'GOTO', rowHeads: heads, colHeads: g.vars })
  const stack = m.array('stack', [END], { title: 'Stack', index: ['0'] })
  const rest = m.array('input', [...input, END], { title: 'Input', index: false })
  stack.s.dense = rest.s.dense = true
  let read = 0
  m.point('next', rest.at(0))
  m.step('Start', `State 0 is on the stack; every state is written under its symbol. The state on top and the next token name one cell. ${g.rules.map((r, i) => `r${i + 1} is ${ruleText(r)}`).join(', ')}.`.slice(0, 260))
  const run = lrRun(g, a, input)
  run.forEach((row, k) => {
    const s = row.states[row.states.length - 1]
    const t = row.rest[0]
    m.calm()
    act.mark(s, ts.indexOf(t), row.action === 'error' ? 'error' : 'active')
    if (row.action === 'accept') {
      m.step('Accepted', `State ${s} with $ says accept: the whole input has become ${g.start}.`, { result: 'accepted' })
      return
    }
    if (row.action === 'error') {
      m.step('Error', `The cell for state ${s} and ${t} is empty.`, { result: 'rejected' })
      return
    }
    const next = run[k + 1]
    const to = next.states[next.states.length - 1]
    if (row.action === 'shift') {
      m.mark(rest.at(read), 'done')
      m.point('next', rest.at(++read))
      stack.s.order!.push(stack.make(t))
      m.block(stack.at(stack.length - 1)).under = String(to)
      m.step(`State ${s} on ${t}: s${to}`, `Shift ${t} and put state ${to} on the stack with it.`)
      return
    }
    const r = g.rules[row.action - 1]
    for (const id of stack.s.order!.splice(stack.length - r.rhs.length, r.rhs.length)) m.removeBlock(id!)
    const under = next.states[next.states.length - 2]
    stack.s.order!.push(stack.make(r.lhs))
    m.block(stack.at(stack.length - 1)).under = String(to)
    go.mark(under, g.vars.indexOf(r.lhs), 'focus')
    m.step(`State ${s} on ${t}: r${row.action}`, `Reduce ${ruleText(r)}: ${r.rhs.length ? `${plural(r.rhs.length, 'symbol')} and ${r.rhs.length === 1 ? 'its state leave' : 'their states leave'}` : 'nothing leaves'}. State ${under} is then on top, and GOTO(${under}, ${r.lhs}) = ${to}.`)
  })
  return m.done()
}

/* ---------------------------------------------------------------- the task */

export interface NextMove {
  rules: string[]
  input: string
  /** The move is asked after this many moves of the run, one gap each. */
  after: number[]
}
export function nextMove(d: NextMove): Task {
  const g = readGrammar(d.rules)
  const rows = moves(g, word(d.input, g, 7))
  const options = ['Shift', ...g.rules.map((r) => `Reduce ${ruleText(r)}`)]
  const name = (a: LrRow['action']) => (typeof a === 'number' ? options[a] : 'Shift')
  const gaps = d.after.map((k, i) => ({ key: String(i), label: `${rows[k].symbols.join(' ') || 'empty'} | ${rows[k].rest.join(' ')}`, options }))
  return {
    ask: `The stack is before the bar, the input after it. What does the parser do next?`,
    clue: 'Try the reduction in your head. Is the line that comes out still part of a rightmost derivation?',
    gaps,
    answer: Object.fromEntries(d.after.map((k, i) => [String(i), name(rows[k].action)])),
    check(given) {
      const at = d.after.findIndex((k, i) => given[i] !== name(rows[k].action))
      if (at < 0) return { ok: true, say: 'Right, every move is the one a parser makes.' }
      const row = rows[d.after[at]]
      const bad = decoys(g, row).find((x) => given[at] === `Reduce ${x.rule}`)
      const why = bad ? `${bad.rule} matches, but ${bad.why}.` : given[at] === 'Shift' ? 'A handle is ready, and shifting would bury it.' : 'That right side is not at the end of the stack.'
      return { ok: false, say: `With ${gaps[at].label}: ${why} Watch the whole run.`, show: parse(g, word(d.input, g, 7)) }
    },
  }
}
