/*
  Nexora Motion, compiler, chapter 5: operator grammars and operator precedence.
  One engine gives the relations of a grammar (LEADING and TRAILING), or takes a
  table as a question prints it, and runs the parser on them.
*/
import { motion } from '../../record.ts'
import type { Lesson } from '../../model.ts'
import { END, EPS, readGrammar, ruleText, type Grammar } from '../grammar.ts'
import { parseTree } from '../draw.ts'
import type { Task } from '../view.ts'
import { clip, list, plural, small, word } from './kit.ts'

export type Rel = '⋖' | '≐' | '⋗'
export type Relations = Map<string, Rel[]>
const at = (a: string, b: string) => `${a} ${b}`

/** What breaks the rule of operator grammars in one right side: an empty side, or the place of two variables that touch. */
export function touching(g: Grammar, rhs: string[]): number | 'empty' | null {
  if (!rhs.length) return 'empty'
  const i = rhs.findIndex((s, k) => k + 1 < rhs.length && g.vars.includes(s) && g.vars.includes(rhs[k + 1]))
  return i < 0 ? null : i
}

/* ------------------------------------------------------- is it an operator grammar */

export function scanRules(g: Grammar): Lesson {
  const m = motion({ id: 'op-check', eyebrow: 'Operator grammar', title: 'Scan every right side' })
  const wide = Math.max(...g.rules.map((r) => r.rhs.length), 1)
  const t = m.grid('rules', g.rules.map((r) => Array.from({ length: wide }, (_, k) => r.rhs[k] ?? (k || r.rhs.length ? null : EPS))), { rowHeads: g.rules.map((r) => `${r.lhs} →`) })
  // A blank place holds no box.
  t.s.cells!.forEach((row, r) => row.forEach((id, k) => {
    if (id && (g.rules[r].rhs[k] ?? (k || g.rules[r].rhs.length ? undefined : EPS)) === undefined) {
      m.removeBlock(id)
      row[k] = null
    }
  }))
  m.step('Two things are forbidden', 'No right side may be empty, and no two variables may stand side by side. Read the rules one by one.')
  const bad: string[] = []
  g.rules.forEach((r, k) => {
    m.calm(false)
    const x = touching(g, r.rhs)
    if (x === 'empty') {
      t.mark(k, 0, 'error')
      bad.push(ruleText(r))
      m.step(`${ruleText(r)}: empty`, 'An empty right side has no terminal, so no relation could ever show where it is.')
    } else if (x !== null) {
      t.mark(k, x, 'error')
      t.mark(k, x + 1, 'error')
      bad.push(ruleText(r))
      m.step(clip(`${ruleText(r)}: ${r.rhs[x]} ${r.rhs[x + 1]} touch`, 60), `${r.rhs[x]} and ${r.rhs[x + 1]} are variables with no terminal between them, so the parser cannot see where one ends.`)
    } else {
      r.rhs.forEach((_, i) => t.mark(k, i, 'visited'))
      const vs = r.rhs.filter((s) => g.vars.includes(s)).length
      m.step(clip(`${ruleText(r)}: allowed`, 60), vs > 1 ? 'A terminal stands between every two variables.' : vs ? 'There is only one variable, so nothing can touch it.' : 'There are only terminals here. That is always allowed.')
    }
  })
  m.calm(false)
  m.step(bad.length ? 'Not an operator grammar' : 'An operator grammar', bad.length ? clip(`${plural(bad.length, 'rule')} ${bad.length === 1 ? 'breaks' : 'break'} it: ${list(bad)}.`) : 'No right side is empty and no two variables touch.', { result: bad.length ? `${plural(bad.length, 'bad rule')}` : 'operator grammar' })
  return m.done()
}

/* ---------------------------------------------------------- the relations */

export function edges(g: Grammar): { leading: Record<string, Set<string>>; trailing: Record<string, Set<string>> } {
  const isVar = (s?: string) => !!s && g.vars.includes(s)
  const run = (turned: boolean) => {
    const out: Record<string, Set<string>> = Object.fromEntries(g.vars.map((v) => [v, new Set<string>()]))
    for (let more = true; more; ) {
      more = false
      for (const r of g.rules) {
        const s = turned ? [...r.rhs].reverse() : r.rhs
        const get = [...(isVar(s[0]) ? [...out[s[0]], ...(s[1] && !isVar(s[1]) ? [s[1]] : [])] : s[0] ? [s[0]] : [])]
        for (const t of get) if (!out[r.lhs].has(t)) more = !!out[r.lhs].add(t)
      }
    }
    return out
  }
  return { leading: run(false), trailing: run(true) }
}
/** Why each relation holds, in the order the rules give them. */
export function reasons(g: Grammar): { a: string; b: string; rel: Rel; from: string }[] {
  const { leading, trailing } = edges(g)
  const isVar = (s?: string) => !!s && g.vars.includes(s)
  const out: { a: string; b: string; rel: Rel; from: string }[] = []
  for (const r of g.rules)
    r.rhs.forEach((x, i) => {
      const [y, z] = [r.rhs[i + 1], r.rhs[i + 2]]
      if (!isVar(x) && y && !isVar(y)) out.push({ a: x, b: y, rel: '≐', from: `${x} ${y}` })
      if (!isVar(x) && isVar(y) && z && !isVar(z)) out.push({ a: x, b: z, rel: '≐', from: `${x} ${y} ${z}` })
      if (!isVar(x) && isVar(y)) for (const b of leading[y]) out.push({ a: x, b, rel: '⋖', from: `${x} ${y}` })
      if (isVar(x) && y && !isVar(y)) for (const a of trailing[x]) out.push({ a, b: y, rel: '⋗', from: `${x} ${y}` })
    })
  for (const b of leading[g.start]) out.push({ a: END, b, rel: '⋖', from: `${END} ${g.start}` })
  for (const a of trailing[g.start]) out.push({ a, b: END, rel: '⋗', from: `${g.start} ${END}` })
  return out
}
export function relationsOf(g: Grammar): Relations {
  const out: Relations = new Map()
  for (const { a, b, rel } of reasons(g)) {
    const has = out.get(at(a, b)) ?? []
    if (!has.includes(rel)) out.set(at(a, b), [...has, rel])
  }
  return out
}

/** LEADING and TRAILING, then the table one neighbouring pair at a time. */
export function fill(g: Grammar): Lesson {
  if (g.rules.some((r) => touching(g, r.rhs) !== null)) throw new Error('This is not an operator grammar, so it has no such table.')
  const { leading, trailing } = edges(g)
  const m = motion({ id: 'op-fill', eyebrow: 'Operator precedence', title: 'Fill the table' })
  const show = (s: Set<string>) => [...s].join(' ')
  const sets = m.grid('sets', g.vars.map((v) => [show(leading[v]), show(trailing[v])]), { rowHeads: g.vars, colHeads: ['LEADING', 'TRAILING'] })
  m.step('First and last terminals', 'LEADING(A) holds the first terminals a string from A can show, TRAILING(A) the last ones. One variable before or after them does not count.')
  const ts = [...g.terminals, END]
  const t = m.grid('table', ts.map(() => ts.map(() => '')), { title: 'Row before column', rowHeads: ts, colHeads: ts })
  const all = reasons(g)
  // Two rules can hold the same pair of neighbours; it is read once.
  const groups = [...new Set(all.map((r) => `${r.from}|${r.rel}`))]
  for (const k of groups) {
    const [from, rel] = k.split('|') as [string, Rel]
    const now = all.filter((r) => r.from === from && r.rel === rel)
    m.calm(false)
    for (const { a, b } of now) {
      const [r, c] = [ts.indexOf(a), ts.indexOf(b)]
      const has = String(t.get(r, c) ?? '')
      if (!has.includes(rel)) t.set(r, c, has + rel)
      t.mark(r, c, has && !has.includes(rel) ? 'error' : 'focus')
    }
    const v = from.split(' ').find((s) => g.vars.includes(s))!
    if (rel !== '≐') sets.mark(g.vars.indexOf(v), rel === '⋖' ? 0 : 1, 'active')
    const [a, b] = [list([...new Set(now.map((x) => x.a))]), list([...new Set(now.map((x) => x.b))])]
    m.step(`${from} gives ${rel}`, clip(rel === '≐' ? `${a} and ${b} stand in one right side, so they belong to the same handle.` : rel === '⋖' ? `${a} stands before ${v}. Whatever starts ${v} must be finished first: ${a} ⋖ ${b}.` : `${b} stands after ${v}. Whatever ends ${v} is finished by then: ${a} ⋗ ${b}.`))
  }
  m.calm(false)
  const twice = [...relationsOf(g)].filter(([, r]) => r.length > 1).map(([k]) => k)
  m.step(twice.length ? 'One cell has two relations' : 'The table is complete', twice.length ? clip(`Two relations for ${list(twice.map((x) => x.replace(' ', ' before ')))}: this grammar cannot be parsed by precedence.`) : 'No cell has two relations. An empty cell is an error: these two terminals never stand next to each other.', { result: twice.length ? 'not operator precedence' : 'operator precedence grammar' })
  return m.done()
}

/* --------------------------------------------------------------- the parser */

export interface Prec {
  rules?: string[]
  /** Or the table of a question: row, then the relation with each column in the order of `terminals` and $. */
  terminals?: string[]
  table?: Record<string, string>
  tries: string[]
}
export function relationsFor(d: Prec): { terminals: string[]; rel: Relations } {
  if (d.rules) {
    const g = readGrammar(d.rules)
    return { terminals: g.terminals, rel: relationsOf(g) }
  }
  const ts = [...d.terminals!, END]
  return { terminals: d.terminals!, rel: new Map(Object.entries(d.table!).flatMap(([a, row]) => row.split(/\s+/).flatMap((r, i) => (r === '-' ? [] : [[at(a, ts[i]), [r as Rel]] as [string, Rel[]]])))) }
}
export interface PrecStep {
  a: string
  b: string
  rel?: Rel
  /** What a reduction takes off. */
  handle?: string[]
}
/** The run on terminals alone; `E` stands for whatever a handle became. */
export function precRun(rel: Relations, input: string[]): PrecStep[] {
  const out: PrecStep[] = []
  let stack: (string | Rel)[] = [END]
  const rest = [...input, END]
  const terminal = (s: string) => s !== 'E' && !'⋖≐⋗'.includes(s)
  for (let n = 0; n < 60; n++) {
    const a = [...stack].reverse().find(terminal)!
    const [b] = rest
    if (a === END && b === END) return [...out, { a, b }]
    const r = rel.get(at(a, b))?.[0]
    if (!r) return [...out, { a, b, handle: [] }]
    if (r === '⋗') {
      const open = stack.lastIndexOf('⋖')
      out.push({ a, b, rel: r, handle: stack.slice(open + 1).filter((s) => s !== '≐') })
      stack = [...stack.slice(0, open), 'E']
      continue
    }
    out.push({ a, b, rel: r })
    const top = stack.length - 1 - [...stack].reverse().findIndex(terminal)
    if (r === '⋖') stack = [...stack.slice(0, top + 1), '⋖', ...stack.slice(top + 1)]
    stack.push(b)
    rest.shift()
  }
  return out
}

export function precedence(d: Prec, text: string): Lesson {
  const { terminals, rel } = relationsFor(d)
  const input = word(text, { vars: [], terminals } as unknown as Grammar, 7)
  if (!input.length) throw new Error('Type at least one token.')
  const m = motion({ id: 'op-run', eyebrow: 'Operator precedence', title: 'Parse with the relations' })
  const stack = m.array('stack', [END], { title: 'Stack', index: false })
  const rest = m.array('input', [...input, END], { title: 'Input', index: false })
  stack.s.dense = rest.s.dense = true
  // Only the terminals of this input: the rest of the table is not needed.
  const ts = [...terminals.filter((t) => input.includes(t)), END]
  const t = m.grid('table', ts.map((a) => ts.map((b) => (rel.get(at(a, b)) ?? ['']).join(''))), { title: 'Relations', rowHeads: ts, colHeads: ts })
  const tree = parseTree(m, 'tree', 'Tree')
  tree.s.dense = true
  const node = (v: string) => {
    const id = tree.node(v)
    m.block(id).shape = 'cell'
    return id
  }
  // The tree under every place of the stack (null for $ and the marks).
  let under: (string | null)[] = [null]
  let read = 0
  m.point('next', rest.at(0))
  m.step('Start', 'Take the row of the last terminal on the stack and the column of the next token. ⋖ opens a handle, ≐ goes on with it, ⋗ closes it.')
  const values = () => stack.values().map(String)
  const topAt = () => {
    const v = values()
    for (let i = v.length - 1; ; i--) if (v[i] !== 'E' && !'⋖≐⋗'.includes(v[i])) return i
  }
  for (const s of precRun(rel, input)) {
    m.calm()
    stack.s.ranges = []
    if (!s.rel) {
      if (s.handle) {
        t.mark(ts.indexOf(s.a), ts.indexOf(s.b), 'error')
        m.step('Error', `There is no relation between ${s.a} and ${s.b}, so they may not be neighbours.`, { result: 'rejected' })
      } else {
        m.mark(stack.at(stack.length - 1), 'done')
        m.step('Accepted', 'Only $ is left on both sides, with one variable between them.', { result: 'accepted' })
      }
      break
    }
    t.mark(ts.indexOf(s.a), ts.indexOf(s.b), 'active')
    if (s.rel === '⋗') {
      const open = values().lastIndexOf('⋖')
      const gone = stack.s.order!.splice(open) as string[]
      const kids = under.splice(open).filter((x): x is string => !!x)
      gone.forEach((id) => m.removeBlock(id))
      const up = node('E')
      kids.forEach((k, i) => tree.attach(up, k, i))
      stack.s.order!.push(stack.make('E'))
      under.push(up)
      tree.s.roots = under.filter((x): x is string => !!x)
      m.mark(stack.at(stack.length - 1), 'focus')
      m.step(`${s.a} ⋗ ${s.b}: reduce ${s.handle!.join(' ')}`, `${s.a} ⋗ ${s.b} closes the handle. It reaches back to the last ⋖ on the stack: ${s.handle!.join(' ')} becomes one variable.`)
      continue
    }
    if (s.rel === '⋖') {
      const k = topAt() + 1
      stack.s.order!.splice(k, 0, stack.make('⋖'))
      under.splice(k, 0, null)
    }
    const id = node(s.b)
    stack.s.order!.push(stack.make(s.b))
    under.push(id)
    tree.s.roots = under.filter((x): x is string => !!x)
    m.mark(rest.at(read), 'done')
    m.point('next', rest.at(++read))
    m.mark(stack.at(stack.length - 1), 'focus')
    m.step(`${s.a} ${s.rel} ${s.b}: shift ${s.b}`, s.rel === '⋖' ? `${s.b} must be done before ${s.a}. So ⋖ goes after ${s.a}, and ${s.b} is shifted.` : `${s.a} and ${s.b} belong to one handle, so ${s.b} is shifted without a mark.`)
  }
  return m.done()
}

/* ----------------------------------------------------- precedence functions */

/** f and g so that f(a) < g(b) says a ⋖ b: longest paths in a graph of 2n nodes; null when it has a cycle. */
export function functions(terminals: string[], rel: Relations): { f: Record<string, number>; g: Record<string, number>; edges: [string, string][] } | null {
  const ts = [...terminals, END]
  const out: [string, string][] = []
  for (const a of ts)
    for (const b of ts)
      for (const r of rel.get(at(a, b)) ?? []) {
        if (r === '⋗') out.push([`f ${a}`, `g ${b}`])
        if (r === '⋖') out.push([`g ${b}`, `f ${a}`])
        if (r === '≐') return null
      }
  const memo = new Map<string, number>()
  const busy = new Set<string>()
  let cycle = false
  const long = (n: string): number => {
    if (memo.has(n)) return memo.get(n)!
    if (busy.has(n)) {
      cycle = true
      return 0
    }
    busy.add(n)
    const v = Math.max(0, ...out.filter((e) => e[0] === n).map((e) => 1 + long(e[1])))
    busy.delete(n)
    memo.set(n, v)
    return v
  }
  const f = Object.fromEntries(ts.map((x) => [x, long(`f ${x}`)]))
  const g = Object.fromEntries(ts.map((x) => [x, long(`g ${x}`)]))
  return cycle ? null : { f, g, edges: out }
}
/** Two numbers for each terminal in place of the whole table, smallest first. */
export function twoNumbers(lines: string[]): Lesson {
  const g = small(lines)
  const rel = relationsOf(g)
  const F = functions(g.terminals, rel)
  if (!F) throw new Error('This table has no precedence functions.')
  const ts = [...g.terminals, END]
  const m = motion({ id: 'op-two', eyebrow: 'Operator precedence', title: 'Two numbers in place of a row' })
  const table = m.grid('table', ts.map((a) => ts.map((b) => (rel.get(at(a, b)) ?? ['']).join(''))), { title: 'Row before column', rowHeads: ts, colHeads: ts })
  const num = m.grid('num', [ts.map(() => ''), ts.map(() => '')], { title: 'The two numbers', rowHeads: ['f', 'g'], colHeads: ts })
  m.step('Two numbers for each terminal', 'f is used when the terminal is on the stack, g when it comes next. a ⋖ b must give f(a) < g(b), and a ⋗ b must give f(a) > g(b).')
  const most = Math.max(...ts.flatMap((x) => [F.f[x], F.g[x]]))
  for (let v = 0; v <= most; v++) {
    m.calm(false)
    const now = [...ts.filter((x) => F.f[x] === v).map((x) => `f(${x})`), ...ts.filter((x) => F.g[x] === v).map((x) => `g(${x})`)]
    if (!now.length) continue
    ts.forEach((x, c) => {
      if (F.f[x] === v) num.set(0, c, v).mark(0, c, 'focus')
      if (F.g[x] === v) num.set(1, c, v).mark(1, c, 'focus')
    })
    m.step(`Value ${v}: ${list(now)}`, v ? `Each of these must be larger than one that got ${v - 1}, and nothing asks for more.` : `Nothing has to be smaller than ${now.length === 1 ? 'this one' : 'these'}, so ${now.length === 1 ? 'it gets' : 'they get'} 0.`)
  }
  m.calm(false)
  const empty = ts.flatMap((a, r) => ts.flatMap((b, c) => (rel.has(at(a, b)) ? [] : [[r, c] as const])))
  for (const [r, c] of empty) table.mark(r, c, 'warn')
  m.step('What gets lost', `The numbers give an answer for every pair, also for the ${plural(empty.length, 'empty cell')}. So some errors are found later than with the table.`, { result: `${ts.length * ts.length} cells become ${2 * ts.length} numbers` })
  return m.done()
}

/* ---------------------------------------------------------------- the task */

export interface RelTask {
  rules: string[]
  pairs: [string, string][]
}
export function relTask(d: RelTask): Task {
  const g = readGrammar(d.rules)
  const rel = relationsOf(g)
  const options = ['⋖', '≐', '⋗', 'none']
  const right = ([a, b]: [string, string]) => rel.get(at(a, b))?.[0] ?? 'none'
  return {
    ask: `Which relation holds, first terminal on the stack, second one next? The rules: ${g.rules.map(ruleText).join(', ')}.`,
    clue: 'Which of the two must be reduced first? If the one on the stack, it is ⋗. If the next one, it is ⋖.',
    gaps: d.pairs.map(([a, b], k) => ({ key: String(k), label: `${a} then ${b}`, options })),
    answer: Object.fromEntries(d.pairs.map((p, k) => [String(k), right(p)])),
    check(given) {
      const k = d.pairs.findIndex((p, i) => given[i] !== right(p))
      if (k < 0) return { ok: true, say: 'Right in every pair.' }
      const [a, b] = d.pairs[k]
      const why = reasons(g).find((r) => r.a === a && r.b === b)
      return { ok: false, say: why ? `${a} then ${b}: look at the neighbours ${why.from} in the rules.` : `${a} then ${b}: no sentence has these two as neighbours.`, show: fill(g) }
    },
  }
}
