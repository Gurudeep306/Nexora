/* An expression at work: one operator after another, each with its inputs, its result and its place in the tree. */
import { view, type Goal, type Input } from '../../compiler/view.ts'
import { db, type AnyPanel, type Relation, type Tone } from '../picture.ts'
import { colName, common, condText, inOrder, parse, run, sameAnswer, show, type Expr, type Run } from '../rules/algebra.ts'
import { count, isLeaf, leafName, list, load, marksOf, sheet, tree, type Tables } from './tables.ts'

/** The title and the reason of one operator, in words, with its own numbers. */
export function words(r: Run): [title: string, why: string] {
  const { e, out } = r
  const [a, b] = r.kids.map((k) => k.out)
  const [n, m] = [a?.rows.length, out.rows.length]
  const lone = (side: 0 | 1, of: { id: string }[]) => of.filter((x) => !out.rows.some((o) => o.from.some(([s, id]) => s === side && id === x.id))).length
  switch (e.op) {
    case 'σ': return [`σ keeps ${m} of ${count(n, 'row')}`, `Each row is asked: ${condText(e.cond)}? ${m === n ? 'All of them pass.' : m ? 'The others are left behind.' : 'None passes.'} The columns stay as they are.`]
    case 'π': return [`π keeps ${list(e.cols)}`, m < n ? `The other columns close. ${n - m === 1 ? 'One row is' : `${n - m} rows are`} then equal to another one, and a set holds each row once: ${n} become ${m}.` : 'The other columns close. No two rows became equal, so none is lost.']
    case 'ρ': return ['ρ changes names only', `The rows are the same. The columns are now ${list(out.cols.map((c) => colName(c, out.cols)))}.`]
    case 'γ': return [e.by.length ? `γ makes one row for each ${list(e.by)}` : 'γ makes one row of all', `${e.by.length ? `Rows that agree in ${list(e.by)} form a pile. Each pile` : 'Without a column to group by, all rows are one pile. It'} becomes one row with ${list(e.aggs.map((g) => `${g.fn}(${g.col})`))}.`]
    case 'δ': return ['δ drops the copies', `Equal rows become one: ${n} rows, ${m} left.`]
    case '∪': return ['∪ takes the rows of both', `${n} and ${b.rows.length} rows, ${n + b.rows.length === m ? 'none in both' : `${n + b.rows.length - m} of them in both and written once`}: ${count(m, 'row')}.`]
    case '∩': return ['∩ keeps what is in both', `A row stays when the other side has the very same row: ${m} of ${n}.`]
    case '−': return ['− takes the second from the first', n === m ? 'No row of the second side is in the first, so nothing is taken away.' : `Rows that also stand in the second side go: ${n - m} of ${n}. Rows that are only in the second side do not matter.`]
    case '÷': return [`÷ asks who has all ${b.rows.length}`, `Each ${list(out.cols.map((c) => c.name))} needs a row with every ${list(b.cols.map((c) => c.name))} of the divisor. ${m ? `${m} ${m === 1 ? 'has' : 'have'} them all.` : 'Nobody has them all.'}`]
    case '×': return [`× pairs every row with every row`, `${n} rows times ${b.rows.length} rows: ${count(m, 'pair')}. Nothing is compared yet.`]
    case '⋉': return [`⋉ keeps rows that find a partner`, `Only the first table's columns stay. ${m} of ${n} rows have a partner.`]
    case '▷': return ['▷ keeps rows without a partner', `${m} of ${n} rows find nobody on the other side.`]
    case 'table': return [e.name, 'A table of the database.']
    default: {
      const names = e.on ? [] : common(a, b)
      const how = e.on ? `Pairs with ${condText(e.on)} are written side by side.` : names.length ? `Rows that agree in ${list(names)} are written as one row, with ${list(names)} once.` : 'The tables have no column name in common, so every pair fits: this is the full product.'
      if (e.op === '⋈') {
        const [x, y] = [lone(0, a.rows), lone(1, b.rows)]
        return [`⋈ makes ${count(m, 'row')}`, `${how}${x + y ? ` Without a partner: ${x} on the left, ${y} on the right. They are gone.` : ''}`]
      }
      return [`${e.op} keeps the lonely rows too`, `${how} Rows of the ${e.op === '⟕' ? 'left' : e.op === '⟖' ? 'right' : 'left and the right'} table without a partner stay, with NULL in the empty places.`]
    }
  }
}

/** Does this row of an input reach the result? For − it is the other way round: what is met goes. */
const used = (r: Run, side: 0 | 1, id: string) => r.out.rows.some((o) => o.from.some(([s, x]) => s === side && x === id))

/** One step for each operator. `say` puts other words on a step, by its number; `end` is the last sentence. */
export function play(title: string, tables: Tables, expr: string, o: { say?: Record<string, [string, string]>; end?: string; tree?: boolean } = {}) {
  const { db: base, marks } = load(tables)
  const top = run(parse(expr), base)
  const work = inOrder(top).filter((r) => !isLeaf(r.e) && !(r.e.op === 'table'))
  const inside = new Set(work.flatMap((r) => (r.e.op === 'ρ' && r.kids[0].e.op === 'table' ? [r.kids[0]] : [])))
  const ops = work.filter((r) => !inside.has(r))
  const no = new Map(ops.map((r, i) => [r, i + 1]))
  const n = db(title)
  const nameOf = (r: Run) => (isLeaf(r.e) ? leafName(r.e) : `result ${no.get(r)}`)
  if (!ops.length) throw new Error('This is only a table. Put an operator in front of it.')
  if (ops.length > 13) throw new Error('At most 13 operators fit in this figure.')
  ops.forEach((r, i) => {
    const last = i === ops.length - 1
    const tables_: Relation[] = r.kids.map((k, side) => {
      const s = side as 0 | 1
      const gone = Object.fromEntries(k.out.rows.map((x): [string, Tone | undefined] => [x.id, r.e.op === '−' && s === 1 ? undefined : r.e.op === '÷' ? undefined : used(r, s, x.id) ? undefined : 'gone']))
      return sheet(side ? 'y' : 'x', nameOf(k), k.out, { marks: marksOf(k.e, marks), rows: gone, from: ops[i - 1] === k ? (x) => `out.${x.id}` : undefined })
    })
    const [t, why] = o.say?.[String(i + 1)] ?? words(r)
    const out = sheet('out', last ? 'the answer' : `result ${i + 1}`, r.out, {
      rows: Object.fromEntries(r.out.rows.map((x) => [x.id, last ? 'done' : undefined])),
      // On the first step nothing has stood there before: the rows fade in.
      from: i && ops[i - 1] !== undefined ? (x) => x.from.filter(([s]) => ops[i - 1] === r.kids[s]).slice(0, 2).map(([, id]) => `out.${id}`) : undefined,
    })
    const panels: AnyPanel[] = [{ id: 'rows', kind: 'relations', order: ['x', 'y', 'out'], tables: [...tables_, out] }]
    if (o.tree !== false && (ops.length > 1 || r.kids.length > 1))
      panels.push(tree('tree', top, { tone: (x) => (x === r ? 'now' : no.has(x) && no.get(x)! <= i ? 'done' : undefined), note: (x) => (no.has(x) && no.get(x)! <= i + 1 ? count(x.out.rows.length) : undefined), beside: true }))
    n.step(t, last && o.end ? `${why} ${o.end}` : why, panels, { result: count(r.out.rows.length) })
  })
  return n.done()
}

/** A small task: reached when the reader's expression has the same answer as `expr`. */
interface Aim { ask: string; expr: string; why: string }
const aims = <A extends Aim>(tables: Tables, goals: A[] = [], text: (input: Input) => string, solution: (g: A) => Input): Goal[] => {
  const { db: base } = load(tables)
  return goals.map((g) => {
    const want = run(parse(g.expr), base).out
    return {
      ask: g.ask, why: g.why, solution: solution(g),
      met: (input) => {
        try {
          return sameAnswer(run(parse(text(input)), base).out, want)
        } catch {
          return false
        }
      },
    }
  })
}

/** One part of the builder: "{}" in an option stands for what was built before it. The first part holds the tables; "" leaves a part out. */
interface Part { key: string; label: string; options: [text: string, name: string][] }
interface BuildData { tables: Tables; parts: Part[]; goals: (Aim & { with: Input })[] }
/** The expression as far as it can be worked out, and what stopped it. */
function built(d: BuildData, input: Input): { text: string; stop?: string } {
  const { db: base } = load(d.tables)
  let text = ''
  for (const p of d.parts) {
    const next = input[p.key]
    if (!next) continue
    const more = text ? next.replace('{}', text) : next
    try {
      run(parse(more), base)
    } catch (e) {
      return { text, stop: `The part “${p.options.find(([v]) => v === next)?.[1]}” cannot work here. ${(e as Error).message}` }
    }
    text = more
  }
  return { text }
}

interface RunData { tables: Tables; ask: { name: string; expr: string; say?: Record<string, [string, string]>; end?: string }[]; label?: string; tree?: boolean }
export const runs = {
  /** An expression, or several to choose from, operator by operator. */
  run: view<RunData>({
    controls: (d) => (d.ask.length > 1 ? [{ kind: 'choice', key: 'ask', label: d.label ?? 'Expression', options: d.ask.map((a, i): [string, string] => [String(i), a.name]) }] : []),
    make: (d, input) => {
      const a = d.ask[Number(input.ask ?? 0)]
      return play(show(parse(a.expr)), d.tables, a.expr, { say: a.say, end: a.end, tree: d.tree })
    },
  }),
  /** The reader's own expression. */
  lab: view<{ tables: Tables; tries: string[]; goals?: Aim[] }>({
    goals: (d) => aims(d.tables, d.goals, (input) => input.expr, (g) => ({ expr: g.expr })),
    controls: (d) => [{ kind: 'text', key: 'expr', label: 'Expression', tries: d.tries, max: 160 }],
    make: (d, input) => {
      const e = parse(input.expr)
      const r = run(e, load(d.tables).db)
      const big = inOrder(r).find((x) => x.out.rows.length > 24)
      if (big) throw new Error(`${show(big.e)} has ${big.out.rows.length} rows. At most 24 fit here: select first.`)
      const wide = inOrder(r).find((x) => x.out.cols.length > 7)
      if (wide) throw new Error(`${show(wide.e)} has ${wide.out.cols.length} columns. At most 7 fit here: project first.`)
      if (isLeaf(e)) throw new Error('This is only a table. Put an operator in front of it, for example π[name](passenger).')
      return play(show(e), d.tables, input.expr)
    },
  }),
  /** An expression put together part by part, from the inside out, with the table after each part. */
  build: view<BuildData>({
    controls: (d) => d.parts.map((p) => ({ kind: 'choice', key: p.key, label: p.label, options: p.options })),
    goals: (d) => aims(d.tables, d.goals, (input) => { const b = built(d, input); return b.stop ? '' : b.text }, (g) => ({ ...Object.fromEntries(d.parts.map((p) => [p.key, ''])), ...g.with })),
    make: (d, input) => {
      const { text, stop } = built(d, input)
      const e = parse(text)
      if (!isLeaf(e)) return play(show(e), d.tables, text, { end: stop })
      const n = db(text)
      const { db: base, marks } = load(d.tables)
      n.step(`The table ${text}`, stop ?? 'Add a part, and watch the table that comes out.', [{ id: 'rows', kind: 'relations', tables: [sheet('x', text, base[text], { marks: marks[text] })] }])
      return n.done()
    },
  }),
  /** A task: fill the gaps of an expression. A wrong one is run, so that the reader sees what it finds instead. */
  fill: view<{ tables: Tables; ask: string; expr: string; gaps: { label: string; options: string[]; right: string }[]; clue?: string; yes: string }>({
    problems: (d) => d.gaps.flatMap((g, i) => (!g.options.includes(g.right) ? [`gap ${i + 1} has not its right answer`] : !d.expr.includes(`{${i}}`) ? [`{${i}} is not in the expression`] : [])),
    task: (d) => {
      const full = (g: Record<string, string>) => d.gaps.reduce((s, _, i) => s.replaceAll(`{${i}}`, g[`g${i}`]), d.expr)
      const { db: base } = load(d.tables)
      const answer = Object.fromEntries(d.gaps.map((g, i) => [`g${i}`, g.right]))
      const want = run(parse(full(answer)), base).out
      return {
        ask: d.ask, lines: [d.gaps.reduce((s, _, i) => s.replaceAll(`{${i}}`, `(${i + 1})`), d.expr)], clue: d.clue,
        gaps: d.gaps.map((g, i) => ({ key: `g${i}`, label: `(${i + 1}) ${g.label}`, options: g.options })),
        answer,
        check: (g) => {
          let got: Expr
          try {
            got = parse(full(g))
            const r = run(got, base).out
            if (sameAnswer(r, want)) return { ok: true, say: d.yes }
            return { ok: false, say: `Not yet. Yours gives ${count(r.rows.length)}, the question has ${want.rows.length}. Watch what it does.`, show: play(show(got), d.tables, full(g)) }
          } catch (e) {
            return { ok: false, say: `This cannot be worked out. ${(e as Error).message}` }
          }
        },
      }
    },
  }),
}
