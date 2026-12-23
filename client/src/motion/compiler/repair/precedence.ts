/* Chapter 3, lesson 2: precedence and associativity, read from a grammar, from a tree and from a table, and written into a grammar. */
import { motion } from '../../record.ts'
import type { Lesson } from '../../model.ts'
import { readGrammar, type Grammar } from '../grammar.ts'
import type { Control } from '../view.ts'
import { grammarControl, grammarOf, growTrees, type Named } from './ambiguity.ts'
import { applies, apply, grammarFor, levelNames, order, readTable, text, tokens, tree, type Expr, type Level } from './ops.ts'
import { clip, grammarLines, Lines, list, said, tokenRow } from './draw.ts'
import { parses, treeCount } from './trees.ts'

/* ------------------------------------------------- reading it from a grammar */

export interface OpRule {
  op: string
  by: string
  /** The side on which the variable comes back, through unit rules too. */
  back: 'left' | 'right' | 'both' | 'none'
  binary: boolean
  /** Steps from the start variable without going through a bracket. */
  depth: number
}
const BRACKET = ['(', ')', '[', ']']
export function readOps(g: Grammar): OpRule[] {
  const isVar = (s?: string) => s !== undefined && g.vars.includes(s)
  const open = (r: string[]) => !r.some((s) => BRACKET.includes(s))
  const units = (v: string) => {
    const out = [v]
    for (let i = 0; i < out.length; i++) for (const r of g.rules) if (r.lhs === out[i] && r.rhs.length === 1 && isVar(r.rhs[0]) && !out.includes(r.rhs[0])) out.push(r.rhs[0])
    return out
  }
  // A token that is a whole right side is an operand (id), not an operator.
  const operands = new Set(g.rules.filter((r) => r.rhs.length === 1).map((r) => r.rhs[0]))
  const depth = new Map([[g.start, 0]])
  for (const [v, d] of depth) for (const r of g.rules) if (r.lhs === v && open(r.rhs)) for (const s of r.rhs) if (isVar(s) && !depth.has(s)) depth.set(s, d + 1)
  return g.rules.flatMap((r): OpRule[] => {
    const ops = r.rhs.filter((s) => !isVar(s) && !(r.rhs.length > 1 && operands.has(s)))
    if (ops.length !== 1 || !r.rhs.some(isVar) || !open(r.rhs) || !depth.has(r.lhs)) return []
    const [a, b] = [r.rhs[0], r.rhs[r.rhs.length - 1]]
    const l = isVar(a) && units(a).includes(r.lhs)
    const rr = isVar(b) && units(b).includes(r.lhs)
    return [{ op: ops[0], by: r.lhs, back: l && rr ? 'both' : l ? 'left' : rr ? 'right' : 'none', binary: r.rhs.length === 3 && r.rhs[1] === ops[0], depth: depth.get(r.lhs)! }]
  })
}

/** The token of an operand, found from the grammar: the shortest string without an operator. */
function operand(g: Grammar): string | null {
  return g.terminals.find((t) => parses(g, [t], 1).trees.length) ?? g.rules.find((r) => r.rhs.length === 1 && !g.vars.includes(r.rhs[0]))?.rhs[0] ?? null
}

function ladder(g: Grammar): Lesson {
  const m = motion({ id: 'ladder', eyebrow: 'Precedence', title: 'Read the levels' })
  const box = new Lines(m, 'g', 'Grammar').show(grammarLines(g))
  const ops = readOps(g)
  if (!ops.length) throw new Error('No rule of this grammar joins two variables with an operator, like E → E + T.')
  m.step('Every operator has a writer', `Find the variable that writes each operator. The more steps it is from ${g.start}, the earlier its operator is done.`)
  const G = m.grid('ops', [], { title: 'From weak to strong', colHeads: ['by', 'steps', 'returns'], rowHeads: [] })
  const levels = [...new Set(ops.map((o) => o.depth))].sort((a, b) => a - b)
  ops.sort((a, b) => a.depth - b.depth)
  ops.forEach((o, r) => {
    m.calm(false)
    G.s.rows!.push(o.op)
    G.s.cells!.push([G.make(r, 0, o.by), G.make(r, 1, o.depth), G.make(r, 2, o.binary ? o.back : '–')])
    box.mark(o.by, 'active')
    G.mark(r, 2, 'focus')
    m.step(clip(`${o.op} is written by ${o.by}`, 60), clip(`${o.depth ? `${o.depth} step${o.depth > 1 ? 's' : ''} from ${g.start}` : 'It is the start, so nothing is weaker'}. ${!o.binary ? `${o.op} has one operand, so there is no side to choose.` : o.back === 'left' ? `${o.by} comes back before ${o.op}: it groups from the left.` : o.back === 'right' ? `${o.by} comes back after ${o.op}: it groups from the right.` : o.back === 'both' ? `${o.by} comes back on both sides: the grammar fixes no grouping.` : `${o.by} does not come back in this rule, so it says nothing about grouping.`}`))
  })
  m.calm(false)
  const id = operand(g)
  const say = levels.map((d) => [...new Set(ops.filter((o) => o.depth === d).map((o) => o.op))].join(' ')).reverse().join('  then  ')
  const test = ops.find((o) => o.binary && o.back !== 'none')
  const word = test && id ? [id, test.op, id, test.op, id] : []
  const trees = word.length ? parses(g, word).trees : []
  if (test && trees.length) {
    tokenRow(m, word, 'Test')
    m.step('Test it with three operands', `Parse ${said(word)}. The operator that hangs lower is done first.`)
    growTrees(m, g, trees)
    m.step(trees.length > 1 ? 'Two trees' : `${test.op} groups from the ${test.back}`, trees.length > 1 ? `${test.op} can be grouped from either end, so the grammar is ambiguous.` : `The lower ${test.op} is the ${test.back === 'left' ? 'first' : 'last'} one of the string. It is done first.`, { result: `strongest first: ${say}` })
  } else m.step('The order', 'Strongest first. Operators with the same number of steps share a level.', { result: `strongest first: ${say}` })
  return m.done()
}

/* ------------------------------------------------------ evaluating a line */

const tableControl = (tables: { name: string; table: string[] }[]): Control => ({ kind: 'lines', key: 'table', label: 'Your own table, strongest level first: operators, then left or right', tries: tables.map((t) => ({ name: t.name, lines: t.table })), max: 120 })
const tableOf = (s: string) => readTable(s.split('\n'))
const tableRows = (t: Level[]): [string, string][] => t.map((l, i) => [String(i), `${l.ops.join('  ')}   from the ${l.side}`])

function evaluate(src: string, table: Level[], withTree: boolean): Lesson {
  const toks = tokens(src, table)
  if (toks.length > 21) throw new Error('Use at most 21 numbers, operators and brackets.')
  const root = tree(toks, table)
  const steps = order(root, table)
  if (!steps.length) throw new Error('Write at least one operator.')
  const numbers = toks.every((t) => /^\d+$/.test(t) || BRACKET.includes(t) || table.some((l) => l.ops.includes(t) && l.ops.every(applies)))
  const m = motion({ id: 'evaluate', eyebrow: 'Precedence', title: 'The strongest operator goes first' })
  const box = new Lines(m, 't', 'Table, strongest first').show(tableRows(table))
  const row = m.array('line', toks, { title: 'The line', index: false })
  row.s.fitted = true
  const at = new Map<number, string>(toks.map((_, i) => [i, row.at(i)]))
  const forest = withTree && steps.length <= 6 ? m.tree('tree', { title: 'The tree' }) : null
  if (forest) {
    forest.s.binary = false
    forest.s.roots = []
  }
  const value = new Map<Expr, number>()
  const node = new Map<Expr, string>()
  const val = (e: Expr) => (e.op === undefined ? Number(e.leaf) : value.get(e)!)
  const cell = (e: Expr) => at.get(e.pos)!
  m.step('The table decides', 'Forget the order you know from school. Take the strongest level first, and inside a level start from its side.')
  steps.forEach((e, k) => {
    m.calm()
    const level = table.findIndex((l) => l.ops.includes(e.op!))
    const shown = numbers ? `${val(e.l!)} ${e.op} ${val(e.r!)}` : `${text(e.l!)} ${e.op} ${text(e.r!)}`
    if (numbers) value.set(e, apply(e.op!, val(e.l!), val(e.r!)))
    const rivals = steps.slice(k + 1).filter((x) => table[level].ops.includes(x.op!)).length
    // The two operands go, and the operator's cell takes the result.
    const mine = cell(e)
    const gone = [cell(e.l!), cell(e.r!)]
    row.s.order = row.s.order!.filter((x) => !gone.includes(x!))
    gone.forEach((x) => m.removeBlock(x))
    m.block(mine).fields[0].value = numbers ? value.get(e)! : '•'
    // A bracket with one value inside has done its work.
    for (;;) {
      const o: (string | null)[] = row.s.order!
      const i = o.indexOf(mine)
      const [a, b] = [o[i - 1], o[i + 1]]
      if (!a || !b || m.block(a).fields[0].value !== '(' || m.block(b).fields[0].value !== ')') break
      row.s.order = o.filter((x) => x !== a && x !== b)
      m.removeBlock(a)
      m.removeBlock(b)
    }
    m.mark(mine, 'active')
    box.mark(String(level), 'focus')
    if (forest) {
      const grab = (x: Expr) => node.get(x) ?? forest.node(x.leaf!)
      const kids = [grab(e.l!), grab(e.r!)]
      const me = forest.node(e.op!)
      node.set(e, me)
      kids.forEach((c, i) => forest.attach(me, c, i))
      m.mark(me, 'active')
      const roots = [...forest.s.roots!.filter((r) => !kids.includes(r)), me]
      const pos = new Map([...node].map(([x, id]) => [id, x.pos]))
      forest.s.roots = roots.sort((a, b) => pos.get(a)! - pos.get(b)!)
    }
    m.step(clip(numbers ? `${shown} = ${value.get(e)}` : `Join ${shown}`, 60), clip(rivals ? `${e.op} stands on the strongest level that is left. ${rivals} more on this level, so begin from the ${table[level].side}.` : `${e.op} is the strongest operator that is left${steps.length - 1 === k ? ', and the last one. It is the root of the tree' : ''}.`))
  })
  m.calm()
  m.step(numbers ? `The value is ${value.get(root)}` : 'With every bracket written', numbers ? `Written out: ${text(root)}` : clip(text(root)), { result: numbers ? String(value.get(root)) : text(root) })
  return m.done()
}

/* --------------------------------------------------- reading it from a tree */

function fromTree(src: string, table: Level[]): Lesson {
  const toks = tokens(src, table)
  const root = tree(toks, table)
  const m = motion({ id: 'from-tree', eyebrow: 'Precedence', title: 'What the tree tells' })
  const t = m.tree('tree', { title: 'The given tree' })
  t.s.binary = false
  const ids = new Map<Expr, string>()
  const all: { e: Expr; depth: number }[] = []
  const draw = (e: Expr, depth: number): string => {
    const id = t.node(e.leaf ?? e.op!)
    ids.set(e, id)
    if (e.op !== undefined) {
      all.push({ e, depth })
      t.attach(id, draw(e.l!, depth + 1), 0)
      t.attach(id, draw(e.r!, depth + 1), 1)
    }
    return id
  }
  t.setRoot(draw(root, 0))
  if (all.length < 2) throw new Error('Use at least two operators.')
  if (all.length > 7) throw new Error('Use at most 7 operators.')
  m.step('Lower means earlier', 'Close a bracket around the lowest operator first. Then climb.')
  for (const { e } of [...all].sort((a, b) => b.depth - a.depth || a.e.pos - b.e.pos)) {
    m.calm(false)
    m.mark(ids.get(e)!, 'active')
    m.step(clip(`Bracket ${text(e)}`, 60), clip(e === root ? 'This is the root, so it is done last.' : `Everything under this ${e.op} is one unit for the operator above it.`))
  }
  const ops = [...new Set(all.map((x) => x.e.op!))]
  const ends = (e: Expr): [number, number] => (e.op === undefined ? [e.pos, e.pos] : [ends(e.l!)[0], ends(e.r!)[1]])
  const bracketed = (e: Expr) => toks[ends(e)[0] - 1] === '(' && toks[ends(e)[1] + 1] === ')'
  // One operator right under another, and on which branch.
  const pairs = all.flatMap(({ e }) => ([[e.l!, 'left'], [e.r!, 'right']] as const).filter(([k]) => k.op !== undefined).map(([k, side]) => ({ e, k, side, held: bracketed(k) })))
  const groups = (op: string) => pairs.find((x) => !x.held && x.k.op === op && x.e.op === op)?.side
  const facts: string[] = []
  for (const { e, k, side, held } of pairs) {
    const same = k.op === e.op
    // On one branch only, the lower operator may also be equal and grouped from that side.
    const sides = pairs.filter((x) => !x.held && x.k.op === k.op && x.e.op === e.op).map((x) => x.side)
    const known = groups(e.op!) ?? groups(k.op!)
    const sure = new Set(sides).size > 1 || (known !== undefined && known !== side)
    const f = held ? `${k.op} was in a bracket` : same ? `${k.op} groups from the ${side}` : sure ? `${k.op} is stronger than ${e.op}` : `${k.op} is stronger than ${e.op}, or equal to it`
    if (facts.includes(f)) continue
    facts.push(f)
    m.calm(false)
    m.mark(ids.get(e)!, 'focus')
    m.mark(ids.get(k)!, 'active')
    m.step(clip(f, 60), held ? `The line has a bracket around ${text(k)}. That puts ${k.op} lower and says nothing about its strength.` : same ? `The same operator hangs under itself on the ${side} branch, so that one is done first.` : sure ? `${k.op} hangs under ${e.op} without a bracket, and grouping cannot explain it.` : `${k.op} hangs under ${e.op} on the ${side} branch. If both were on one level that groups from the ${side}, the tree would look the same.`)
  }
  m.calm(false)
  const silent = ops.filter((o) => all.filter((x) => x.e.op === o).length === 1)
  m.step('All the tree says', silent.length ? `${list(silent)} ${silent.length > 1 ? 'occur' : 'occurs'} once, so the tree cannot tell from which side ${silent.length > 1 ? 'they group' : 'it groups'}.` : 'Every operator occurs twice, so look at each chain for its side.', { result: facts.join(' · ') })
  return m.done()
}

/* ------------------------------------------------ writing it into a grammar */

function levels(table: Level[], sample: string): Lesson {
  if (table.length > 4) throw new Error('Use at most 4 levels.')
  const m = motion({ id: 'levels', eyebrow: 'Repair', title: 'One variable for each level' })
  const box = new Lines(m, 't', 'Table, strongest first').show(tableRows(table))
  const flat = table.flatMap((l) => l.ops)
  const loose = [`E → ${flat.map((o) => `E ${o} E`).join(' | ')} | id`]
  const g = new Lines(m, 'g', 'Grammar').show([['E', loose[0]]])
  const word = tokens(sample, table)
  const before = treeCount(readGrammar(loose), word)
  m.step('One variable for everything', `Every operator can stand on top, so ${said(word)} has ${before} trees.`)
  const lines = grammarFor(table)
  const names = levelNames(table)
  const weak = [...table].reverse()
  lines.forEach((_, k) => {
    m.calm(false)
    const now = lines.slice(0, k + 1).map((x, i): [string, string] => [names[i], x])
    g.show(now, [names[k]])
    if (k < weak.length) box.mark(String(table.length - 1 - k), 'focus')
    m.step(clip(k < weak.length ? `${names[k]} writes ${weak[k].ops.join(' and ')}` : `${names[k]} is one operand`, 60), k < weak.length ? `${k ? 'The next stronger level' : 'The weakest level stands at the start'}. It groups from the ${weak[k].side}, so ${names[k]} comes back on the ${weak[k].side} only, and ${names[k + 1]} holds everything stronger.` : 'Nothing is stronger than an operand. A bracket would go here too, because its inside is one unit.')
  })
  m.calm(false)
  const fixed = readGrammar(lines)
  tokenRow(m, word, 'The same string')
  const { trees } = parses(fixed, word)
  m.step('Try the string again', `${before} trees before. Now each step has only one rule that fits.`)
  growTrees(m, fixed, trees)
  m.step('One tree is left', `It means ${text(tree(word, table))}, as the table says.`, { result: `${before} trees before, ${trees.length} now` })
  return m.done()
}

export const precedenceViews = {
  ladder: {
    controls: (d: { grammars: Named[] }): Control[] => [grammarControl(d.grammars)],
    make: (_: unknown, i: Record<string, string>) => ladder(grammarOf(i.rules)),
  },
  evaluate: {
    controls: (d: { tables: { name: string; table: string[] }[]; tries: string[]; tree?: boolean }): Control[] => [tableControl(d.tables), { kind: 'text', key: 'line', label: 'Your own expression', tries: d.tries, max: 44 }],
    make: (d: { tree?: boolean }, i: Record<string, string>) => evaluate(i.line, tableOf(i.table), !!d.tree),
  },
  'from-tree': {
    controls: (d: { tables: { name: string; table: string[] }[]; tries: string[] }): Control[] => [tableControl(d.tables), { kind: 'text', key: 'line', label: 'Your own expression', tries: d.tries, max: 44 }],
    make: (_: unknown, i: Record<string, string>) => fromTree(i.line, tableOf(i.table)),
  },
  levels: {
    controls: (d: { tables: { name: string; table: string[] }[] }): Control[] => [tableControl(d.tables)],
    make: (_: unknown, i: Record<string, string>) => {
      const t = tableOf(i.table)
      const ops = t.flatMap((l) => l.ops)
      // Three operands: the weakest operator, then the strongest (or the same one again).
      const [a, b] = ops.length > 1 ? [t[t.length - 1].ops[0], t[0].ops[t[0].ops.length - 1]] : [ops[0], ops[0]]
      return levels(t, `id ${a} id ${b} id`)
    },
  },
}
