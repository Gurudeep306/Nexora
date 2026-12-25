/* Two expressions beside each other: on the same rows, or as two operator trees with the rows that each part makes. */
import { view } from '../../compiler/view.ts'
import { db, type AnyPanel, type PlanPanel, type Tone } from '../picture.ts'
import { inOrder, kids, label, parse, reads, run, sameAnswer, type Cond, type Expr, type Run, type Tuple } from '../rules/algebra.ts'
import { count, isLeaf, leafName, list, load, sheet, tree, type Tables } from './tables.ts'

/** Equal boxes of two trees get one id, so that a part that is in both glides to its new place. */
function ids(...tops: Run[]) {
  return (x: Run, place: string) => {
    const name = isLeaf(x.e) ? leafName(x.e) : label(x.e)
    const all = tops.map((t) => inOrder(t).filter((r) => (isLeaf(r.e) ? leafName(r.e) : label(r.e)) === name).length)
    return all.every((n) => n <= 1) ? name.replaceAll('.', '_') : `${tops.findIndex((t) => inOrder(t).includes(x))}${place}`
  }
}
const tables = (e: Expr): string[] => (e.op === 'table' ? [e.name] : [...new Set(kids(e).flatMap(tables))])

interface Same { cases: { name: string; tables: Tables }[]; a: string; b: string; names?: [string, string]; same?: string; differ?: string }
export const compare = {
  /** Do two expressions say the same? Each is run on one database after another; one row that differs settles it. */
  same: view<Same>({
    controls: (d) => (d.cases.length > 1 ? [{ kind: 'choice', key: 'case', label: 'Rows', options: d.cases.map((c, i): [string, string] => [String(i), c.name]) }] : []),
    make: (d, input) => {
      const { db: base, marks } = load(d.cases[Number(input.case ?? 0)].tables)
      const [a, b] = [run(parse(d.a), base), run(parse(d.b), base)]
      const [na, nb] = d.names ?? ['first', 'second']
      const n = db(`${na} and ${nb}`)
      const used = [...new Set([...tables(a.e), ...tables(b.e)])]
      const key = (r: Tuple) => JSON.stringify(r.cells)
      const only = (x: Run, y: Run) => x.out.rows.filter((r) => !y.out.rows.some((s) => key(s) === key(r)))
      const [oa, ob] = [only(a, b), only(b, a)]
      const at = (step: number): AnyPanel[] => {
        const which = step === 1 ? a : step === 2 ? b : undefined
        const mark = (rows: Tuple[], lone: Tuple[]): Record<string, Tone> => Object.fromEntries(rows.map((r) => [r.id, step < 3 ? 'now' : lone.includes(r) ? 'bad' : 'done']))
        return [
          { id: 'rows', kind: 'relations', tables: [
            ...used.map((t) => sheet(`t_${t}`, t, base[t], { marks: marks[t] })),
            ...(step > 0 ? [sheet('ra', na, a.out, { rows: step === 2 ? {} : mark(a.out.rows, oa) })] : []),
            ...(step > 1 ? [sheet('rb', nb, b.out, { rows: mark(b.out.rows, ob) })] : []),
          ] },
          ...(which ? [tree('tree', which, { ids: (_, p) => `${step}${p}`, note: (r) => (isLeaf(r.e) ? undefined : count(r.out.rows.length)), beside: true })] : []),
        ]
      }
      n.step('The rows', 'Both expressions read these tables. If they ever give different answers, they are not equivalent.', at(0))
      n.step(`${na} gives ${count(a.out.rows.length)}`, 'Read the tree from the bottom: each box takes what comes from below. The number over a box says how many rows leave it.', at(1), { result: count(a.out.rows.length) })
      n.step(`${nb} gives ${count(b.out.rows.length)}`, 'The same tables, the other order of work.', at(2), { result: count(b.out.rows.length) })
      if (sameAnswer(a.out, b.out)) n.step('Here they agree', d.same ?? 'The same rows. One example proves nothing yet: look at the other rows, or find the reason.', at(3), { result: 'equal here' })
      else {
        const [x, y] = [oa.length ? `${na} alone has ${count(oa.length)}` : '', ob.length ? `${nb} alone has ${count(ob.length)}` : ''].filter(Boolean)
        n.step('They differ', `${x}${y ? `, ${y}` : ''}. ${d.differ ?? 'One case is enough: the two are not equivalent.'}`, at(3), { result: 'not equivalent' })
      }
      return n.done()
    },
  }),
  /** σ first or π first? They agree as long as π keeps the columns that σ asks about. */
  swap: view<{ tables: Tables; table: string; cols: string[]; conds: string[] }>({
    controls: (d) => [
      { kind: 'choice', key: 'cols', label: 'π keeps', options: d.cols.map((c): [string, string] => [c, c]) },
      { kind: 'choice', key: 'cond', label: 'σ asks', options: d.conds.map((c): [string, string] => [c, c]) },
    ],
    make: (d, input) => {
      const { db: base, marks } = load(d.tables)
      const { cols, cond } = input
      const asked = reads((parse(`σ[${cond}](${d.table})`) as { cond: Cond }).cond)
      const lost = asked.filter((c) => !cols.split(', ').includes(c))
      const go = (e: string) => run(parse(e), base)
      const [s, sp, p] = [go(`σ[${cond}](${d.table})`), go(`π[${cols}](σ[${cond}](${d.table}))`), go(`π[${cols}](${d.table})`)]
      const all = base[d.table]
      const lit = (c: { name: string }) => (asked.includes(c.name) ? ('now' as const) : undefined)
      const n = db('Which one first?')
      const at = (mid?: Run, end?: Run, stop?: boolean): AnyPanel[] => [{ id: 'rows', kind: 'relations', tables: [
        sheet('x', d.table, all, { marks: marks[d.table], cols: all.cols.map(lit) }),
        ...(mid ? [sheet('mid', mid === s ? 'after σ' : 'after π', mid.out, { cols: mid.out.cols.map(lit), tone: stop ? 'bad' : undefined })] : []),
        ...(end ? [sheet('end', 'the answer', end.out, { rows: Object.fromEntries(end.out.rows.map((r) => [r.id, 'done'])) })] : []),
      ] }]
      n.step(`σ asks about ${list(asked)}`, 'The lit column is the one that the condition reads. Keep an eye on it.', at())
      n.step('Way 1: σ first', `All columns are still there, so the question can be asked: ${count(s.out.rows.length)} pass.`, at(s))
      n.step('Then π', `Now the column may close. ${count(sp.out.rows.length)} in the answer.`, at(s, sp), { result: count(sp.out.rows.length) })
      if (lost.length) n.step('Way 2: π first, and σ is stuck', `${list(lost)} ${lost.length > 1 ? 'are' : 'is'} gone. σ has nothing to look at, so this expression is not even valid.`, at(p, undefined, true), { result: 'they may not swap' })
      else {
        const ps = go(`σ[${cond}](π[${cols}](${d.table}))`)
        n.step('Way 2: π first', `π kept ${list(asked)}, so σ can still ask.`, at(p))
        n.step('Then σ: the same rows', 'Whether a row passes depends only on columns that are still there. So the order does not matter.', at(p, ps), { result: `${count(ps.out.rows.length)}, the same` })
      }
      return n.done()
    },
  }),
  /** One answer, two amounts of work: how many rows each part of two equivalent trees makes. */
  push: view<{ tables: Tables; before: string; after: string; move: [title: string, why: string]; end: string }>({
    problems: (d) => {
      const { db: base } = load(d.tables)
      return sameAnswer(run(parse(d.before), base).out, run(parse(d.after), base).out) ? [] : ['the two expressions have different answers']
    },
    make: (d) => {
      const { db: base } = load(d.tables)
      const [a, b] = [run(parse(d.before), base), run(parse(d.after), base)]
      const id = ids(a, b)
      const n = db('Two trees, one answer')
      const made = (r: Run) => inOrder(r).filter((x) => !isLeaf(x.e) && x !== r).reduce((s, x) => s + x.out.rows.length, 0)
      const big = (r: Run) => Math.max(...inOrder(r).filter((x) => !isLeaf(x.e)).map((x) => x.out.rows.length))
      const at = (r: Run, notes: boolean, lit?: (x: Run) => Tone | undefined): PlanPanel[] => [tree('tree', r, { ids: id, note: notes ? (x) => count(x.out.rows.length) : undefined, tone: lit })]
      n.step('As it was written', 'Rows climb from the tables at the bottom to the answer at the top.', at(a, false))
      n.step(`On the way: ${count(made(a))}`, 'Over each box stands what leaves it. The widest place is where the work is.', at(a, true, (x) => (!isLeaf(x.e) && x.out.rows.length === big(a) ? 'bad' : undefined)), { result: `${count(made(a))} on the way` })
      const moved = new Set(inOrder(b).map((x) => (isLeaf(x.e) ? '' : label(x.e))))
      const first = (x: Run) => !isLeaf(x.e) && (x.e.op === 'σ' || !inOrder(a).some((y) => label(y.e) === label(x.e))) && moved.has(label(x.e))
      n.step(d.move[0], d.move[1], at(b, false, (x) => (first(x) ? 'now' : undefined)))
      n.step(`Now ${count(made(b))} on the way`, d.end, at(b, true, (x) => (x === b ? 'done' : undefined)), { result: `${made(a)} before, ${made(b)} now` })
      return n.done()
    },
  }),
  /** FROM, WHERE and SELECT step into an operator tree. */
  sql: view<{ tables: Tables; ask: { name: string; select: string; from: string[]; where: string; also?: string }[] }>({
    controls: (d) => (d.ask.length > 1 ? [{ kind: 'choice', key: 'ask', label: 'Query', options: d.ask.map((a, i): [string, string] => [String(i), a.name]) }] : []),
    make: (d, input) => {
      const q = d.ask[Number(input.ask ?? 0)]
      const { db: base } = load(d.tables)
      const from = q.from.join(' × ')
      const top = run(parse(`π[${q.select}](σ[${q.where}](${from}))`), base)
      const n = db('A query becomes a tree')
      const lines = [['FROM', q.from.join(', '), '×', from], ['WHERE', q.where.replaceAll('≠', '<>').replaceAll('∧', 'AND').replaceAll('∨', 'OR'), 'σ', 'rows'], ['SELECT DISTINCT', q.select, 'π', 'columns']]
      const at = (k: number): AnyPanel[] => {
        const part = k === 1 ? top.kids[0].kids[0] : k === 2 ? top.kids[0] : top
        return [
          { id: 'sql', kind: 'table', cols: ['Clause', 'What it says', 'In algebra'], rows: [lines[2], lines[0], lines[1]].map((l) => { const i = lines.indexOf(l); return { id: `c${i}`, cells: [l[0], l[1], i < k ? l[2] : ''], tone: i === k - 1 ? 'now' : i < k ? 'done' : undefined } }) },
          ...(k ? [tree('tree', part, { ids: (x) => `q${inOrder(top).indexOf(x)}`, note: (x) => (isLeaf(x.e) ? undefined : count(x.out.rows.length)), tone: (x) => (x === part ? 'now' : undefined) })] : []),
        ]
      }
      const [x, y, z] = [top.kids[0].kids[0], top.kids[0], top].map((r) => r.out.rows.length)
      n.step('Three clauses', 'SQL is written as SELECT, FROM, WHERE. It does not mean that the work is done in this order.', at(0))
      n.step('FROM is a product', `The comma between the tables asks for nothing. So it stands for ×: ${count(x, 'row')}.`, at(1), { result: count(x) })
      n.step('WHERE is a selection', `The condition is tested on each row of the product: ${y} of ${x} stay. A join is only a product and this test.`, at(2), { result: count(y) })
      n.step('SELECT DISTINCT is a projection', `${z < y ? `The other columns close, and equal rows become one: ${y} rows, ${z} left.` : 'The other columns close. No two rows are equal here.'} So SQL’s SELECT is π, and σ is WHERE.${q.also ? ` ${q.also}` : ''}`, at(3), { result: count(z) })
      return n.done()
    },
  }),
}
