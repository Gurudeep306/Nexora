/* Pictures of one idea each: how large a join can be, the checklist of a division, the pairs that are missing, the way through a schema, partners, paths. */
import { view } from '../../compiler/view.ts'
import { db, type AnyPanel, type GraphPanel, type Relation, type Tone, type Value } from '../picture.ts'
import { find, holds, parse, run, type Col, type Cond, type Rel, type Tuple } from '../rules/algebra.ts'
import { count, list, load, sheet, tree, type Tables } from './tables.ts'

const text = (v: Value) => (v === null ? 'NULL' : String(v))
const cond = (s: string): Cond => (parse(`σ[${s}](x)`) as { cond: Cond }).cond

interface Partners {
  tables: Tables
  outer: string
  inner: string
  /** Which rows of the inner table stand beside a row: "o.roll = i.roll". Every row when left out. */
  link?: string
  /** What is asked of a partner: "i.marks < 70". */
  test: string
  /** Who stays: all, some or none of the partners pass the test. */
  keep: 'all' | 'some' | 'none'
  /** What a partner that passes, and one that fails, is called: ["older", "not older"]. */
  words: [string, string]
  /** The column that names a row in the titles. */
  called: string
  open: [title: string, why: string]
  end: string
}
/** Which partners a row has, and what they decide. */
export function judge(d: Pick<Partners, 'link' | 'test' | 'keep'>, o: Rel, i: Rel, r: Tuple) {
  const cols: Col[] = [...o.cols.map((c) => ({ ...c, of: 'o' })), ...i.cols.map((c) => ({ ...c, of: 'i' }))]
  const ok = (c: string, s: Tuple) => holds(cond(c), cols, [...r.cells, ...s.cells]) === true
  const mates = i.rows.filter((s) => !d.link || ok(d.link, s))
  const pass = mates.filter((s) => ok(d.test, s))
  const stays = d.keep === 'all' ? pass.length === mates.length : d.keep === 'some' ? pass.length > 0 : !pass.length
  /** The one that settles it: a counterexample for all, an example for some and none. */
  const settles = d.keep === 'all' ? mates.find((s) => !pass.includes(s)) : pass[0]
  return { mates, pass, stays, settles }
}

interface Way { want: string; where: string; test: string; name: string; expr: string }

export const pictures = {
  /** m rows, n rows, and every pair of them as a cell: lit when the two values are equal. */
  size: view<{ mode: 'free' | 'key' | 'foreign'; m: number; n: number }>({
    controls: (d) => [
      { kind: 'number', key: 'm', label: 'Rows of R', min: 1, max: 6, value: d.m },
      { kind: 'number', key: 'n', label: 'Rows of S', min: 1, max: 6, value: d.n },
    ],
    make: (d, input) => {
      const [m, n] = [Number(input.m), Number(input.n)]
      const L = db('How many pairs match?')
      const grid = (r: number[], s: number[]): AnyPanel[] => {
        const hit = (x: number, y: number) => x === y
        const c = r.reduce((k, x) => k + s.filter((y) => hit(x, y)).length, 0)
        return [
          { id: 'grid', kind: 'table', cols: ['R.B', ...s.map((y, i) => `s${i + 1}: ${y}`)], rows: r.map((x, i) => ({ id: `r${i}`, cells: [`r${i + 1}: ${x}`, ...s.map((y) => (hit(x, y) ? '✓' : '·'))], tones: [undefined, ...s.map((y): Tone | undefined => (hit(x, y) ? 'now' : undefined))] })) },
          { id: 'sum', kind: 'formula', lines: [{ id: 'c', tex: String.raw`|R \bowtie S| = \now{${c}}` }] },
        ]
      }
      const one = Array.from({ length: m }, (_, i) => i + 1)
      const all = (r: number[], s: number[]) => r.reduce((k, x) => k + s.filter((y) => x === y).length, 0)
      const put = (t: string, why: string, r: number[], s: number[]) => L.step(t, why, grid(r, s), { result: count(all(r, s)) })
      const other = Array.from({ length: n }, (_, i) => 10 + i)
      const same = Array.from({ length: n }, (_, i) => (i % m) + 1)
      if (d.mode === 'free') {
        put('No value in common', 'Each cell is a pair of rows, and a pair counts when the two values are equal. Here none are: the join is empty. Less than 0 is not possible.', one, other)
        put('One value meets', 'As soon as one value stands on both sides, one cell lights.', one, [1, ...other.slice(1)])
        put('Some values repeat', 'A value that stands several times on one side lights several cells.', one, other.map((x, i) => (i % 2 ? x : 1)))
        put('One value everywhere', `If all rows hold the same value, every pair matches: ${m} × ${n} = ${m * n}. There are no more cells, so this is the largest join.`, one.map(() => 1), other.map(() => 1))
      } else {
        const low = d.mode === 'foreign'
        L.step('B is a key of R', `So no value stands twice among the rows of R. ${low ? 'And S.B refers to R: each of its values is one of these.' : 'S may hold any values, also repeated ones.'}`, grid(one, low ? same : other), { result: count(all(one, low ? same : other)) })
        put('Look along one column', `A row of S has one value. ${low ? 'It stands in R exactly once' : 'At most one row of R has it'}, so ${low ? 'every column has exactly one tick' : 'a column never has two ticks'}.`, one, low ? same.map(() => 1) : [1, ...other.slice(1)])
        put(low ? 'Whatever the values are' : 'The largest case', low ? `Move the values about: each column keeps its one tick. The join has exactly ${count(n, 'row')}, one for each row of S.` : `Every row of S finds its partner: ${count(n, 'row')}. It cannot be more, however large R is.`, one, same)
      }
      return L.done()
    },
  }),
  /** k copies of a table are k fingers: can they stand on k different rows of one group? */
  atleast: view<{ tables: Tables; table: string; key: string; by: string; one: string; many: string; most?: number; k?: number }>({
    controls: (d) => [{ kind: 'number', key: 'k', label: 'Copies', min: 1, max: d.most ?? 4, value: d.k ?? 3 }],
    make: (d, input) => {
      const k = Number(input.k)
      const { db: base, marks } = load(d.tables)
      const t = base[d.table]
      const by = find(t.cols, d.by)
      const names = Array.from({ length: k }, (_, i) => `p${i + 1}`)
      const link = (i: number) => `${names[i - 1]}.${d.by} = ${names[i]}.${d.by} ∧ ${names[i - 1]}.${d.key} < ${names[i]}.${d.key}`
      const expr = k === 1 ? `π[${d.by}](${d.table})` : `π[p1.${d.by}](${names.map((x, i) => `${i ? ` ⋈[${link(i)}] ` : ''}ρ[${x}](${d.table})`).join('')})`
      const answer = run(parse(expr), base).out.rows.map((r) => r.cells[0])
      const groups = [...new Set(t.rows.map((r) => r.cells[by]))].filter((g) => g !== null)
      const n = db(`At least ${k}`)
      const at = (tones: Record<string, Tone>, got: Value[], now?: Value): AnyPanel[] => [
        { id: 'rows', kind: 'relations', tables: [sheet('t', d.table, t, { marks: marks[d.table], rows: tones }), { id: 'out', name: `at least ${k}`, cols: [d.by], rows: got.map((g) => ({ id: `g${text(g)}`, cells: [g], tone: g === now ? 'now' : 'done', from: g === now ? `t.${t.rows.find((r) => r.cells[by] === g)!.id}` : undefined })) }] },
      ]
      n.step(k === 1 ? 'One copy: one finger' : `${k} copies: ${k} fingers`, `Every copy of the table can point at one row. ${k > 1 ? `The fingers must stand on ${k} different rows of one ${d.one}.` : `With one finger you see one row, and never that there is a second.`}`, at({}, []), { result: `${k - 1} product${k === 2 ? '' : 's'}` })
      const got: Value[] = []
      for (const g of groups) {
        const mine = t.rows.filter((r) => r.cells[by] === g)
        const ok = answer.includes(g)
        if (ok) got.push(g)
        n.step(`${text(g)}: ${count(mine.length, 'row')}`, ok ? `${k === 1 ? 'The finger finds a place' : `${k} fingers find ${k} different rows`}: ${text(g)} is in.${mine.length > k ? ` That there are ${mine.length} is not seen.` : ''}` : `${k} fingers and only ${count(mine.length, 'row')}: ${k - mine.length === 1 ? 'one finger has' : `${k - mine.length} fingers have`} no row left.`, at(Object.fromEntries(mine.map((r, i): [string, Tone] => [r.id, i < k ? (ok ? 'now' : 'bad') : 'seen'])), got, ok ? g : undefined), { result: list(got.map(text)) || 'nothing yet' })
      }
      n.step(k > 1 ? `${k} copies need ${count(k - 1, 'product')}` : 'No product', `The answer has every ${d.one} with ${k} ${d.many} or more. With one copy less, a ${d.one} with ${k > 1 ? `${k - 1}` : 'none'} looks just the same as one with ${k}.`, at({}, got), { result: list(got.map(text)) || 'nothing' })
      return n.done()
    },
  }),
  /** Every pair that should be there, the ones that are, and those who miss one: division without ÷. */
  missing: view<{ tables: Tables; have: string; need: string; who?: string; ask: string; end?: string }>({
    make: (d) => {
      const { db: base } = load(d.tables)
      const [r, s] = [run(parse(d.have), base).out, run(parse(d.need), base).out]
      const by = s.cols.map((c) => find(r.cols, c.name))
      const keep = r.cols.map((_, i) => i).filter((i) => !by.includes(i))
      const key = (v: Value[]) => v.map(text).join(', ')
      const who = d.who ? run(parse(d.who), base).out.rows.map((x) => key(x.cells)) : [...new Set(r.rows.map((x) => key(keep.map((i) => x.cells[i]))))]
      const there = new Set(r.rows.map((x) => `${key(keep.map((i) => x.cells[i]))}|${key(by.map((i) => x.cells[i]))}`))
      const need = s.rows.map((x) => key(x.cells))
      const lack = who.filter((w) => need.some((c) => !there.has(`${w}|${c}`)))
      const n = db(d.ask)
      const at = (k: number): AnyPanel[] => [{
        id: 'pairs', kind: 'table', cols: [r.cols[keep[0]].name, ...need, ...(k > 3 ? ['all?'] : [])],
        rows: who.map((w, i) => ({
          id: `w${i}`, tone: k === 5 ? (lack.includes(w) ? 'gone' : 'done') : undefined,
          cells: [w, ...need.map((c) => { const has = there.has(`${w}|${c}`); return k === 0 ? '' : k === 1 ? '?' : has ? (k < 3 ? '✓' : '') : k < 3 ? '?' : 'missing' }), ...(k > 3 ? [lack.includes(w) ? 'no' : 'yes'] : [])],
          tones: [k === 4 && lack.includes(w) ? 'bad' : undefined, ...need.map((c): Tone | undefined => { const has = there.has(`${w}|${c}`); return k === 1 ? 'now' : k === 2 ? (has ? 'done' : undefined) : k === 3 && !has ? 'bad' : undefined }), ...(k > 3 ? [undefined] : [])],
        })),
      }]
      const gone = who.length * need.length - who.reduce((a, w) => a + need.filter((c) => there.has(`${w}|${c}`)).length, 0)
      const col = r.cols[keep[0]].name
      n.step('Who, and what is needed', `Down the side stand all candidates. Along the top stands the whole list that everybody must have.`, at(0))
      n.step('× writes every pair that should be there', `${who.length} candidates times ${need.length} entries: ${who.length * need.length} pairs. Nobody has asked yet if they are true.`, at(1), { result: `${who.length * need.length} pairs` })
      n.step('These are really there', 'The table holds these pairs. We want to know about the others.', at(2), { result: `${who.length * need.length - gone} are there` })
      n.step('− leaves the missing pairs', gone ? 'All pairs minus the real ones. Each pair that is left is a hole in somebody’s list.' : 'All pairs minus the real ones: nothing is left, so nobody has a hole.', at(3), { result: `${gone} missing` })
      n.step(`π ${col}: who has a hole?`, lack.length ? `${list(lack)}. One hole is enough to stand here, and three count no more than one.` : 'Nobody.', at(4), { result: `${lack.length} fail` })
      n.step('− takes them from the candidates', `${who.length} candidates, ${lack.length} with a hole, ${who.length - lack.length} without: those have everything.${d.end ? ` ${d.end}` : ''}`, at(5), { result: list(who.filter((w) => !lack.includes(w))) || 'nobody' })
      return n.done()
    },
  }),
  /** Tables as nodes, shared columns as edges: the way from the wanted column to the condition becomes the expression. */
  way: view<{ tables: Tables; at: Record<string, [number, number]>; edges: [string, string, string][]; ask: Way[] }>({
    controls: (d) => (d.ask.length > 1 ? [{ kind: 'choice', key: 'ask', label: 'Question', options: d.ask.map((a, i): [string, string] => [String(i), a.name]) }] : []),
    make: (d, input) => {
      const q = d.ask[Number(input.ask ?? 0)]
      const { db: base } = load(d.tables)
      // The shortest way, step by step from the condition.
      const back = new Map<string, string>([[q.where, '']])
      for (const t of back.keys()) for (const [a, b] of d.edges) for (const [x, y] of [[a, b], [b, a]]) if (x === t && !back.has(y)) back.set(y, x)
      const path: string[] = []
      for (let t: string = q.want.split('.')[0]; t; t = back.get(t)!) path.push(t)
      const near = (a: string, b: string) => path.some((t, i) => i > 0 && ((path[i - 1] === a && t === b) || (path[i - 1] === b && t === a)))
      const [wt, wc] = q.want.split('.')
      const map = (k: number): GraphPanel => ({
        id: 'map', kind: 'graph',
        nodes: Object.entries(d.at).map(([id, at]) => ({ id, at, tone: k >= 1 && id === wt ? (k === 1 ? 'now' : 'done') : k >= 2 && id === q.where ? (k === 2 ? 'now' : 'done') : k >= 3 && path.includes(id) ? 'seen' : undefined })),
        edges: d.edges.map(([a, b, label]) => ({ a, b, label, tone: k >= 3 && near(a, b) ? (k === 3 ? 'now' : 'done') : undefined })),
      })
      const top = run(parse(q.expr), base)
      const n = db(q.name)
      // The parts of the expression light up as they are found; the numbers come when all of it stands.
      const plan = (k: number) => tree('tree', top, {
        note: k === 4 ? (r) => (r.e.op === 'table' ? undefined : count(r.out.rows.length)) : undefined, beside: true,
        tone: (r) => (r === top ? (k === 1 ? 'now' : k > 1 ? 'done' : undefined) : r.e.op === 'σ' ? (k === 2 ? 'now' : k > 2 ? 'done' : undefined) : r.kids.length > 1 ? (k === 3 ? 'now' : k > 3 ? 'done' : undefined) : undefined),
      })
      const at = (k: number): AnyPanel[] => [map(k), plan(k)]
      n.step('The tables and the expression', 'An arrow means that two tables share a column. Only along these arrows can one row find the other. The tree is what we are after.', at(0))
      n.step(`Shown: ${wc}`, `The answer shows ${wc}, and that column stands in ${wt}. This is the π at the top.`, at(1))
      n.step(`Known: ${q.test}`, `The condition is about ${q.where}. This is the σ at the bottom.`, at(2))
      n.step(path.length > 1 ? `The way: ${path.join(', ')}` : 'No way to go', path.length > 1 ? `Each arrow on the way is one join: ${path.length - 1}. Tables off the way are not needed.` : 'Both are in one table, so no join is needed.', at(3), { result: count(path.length - 1, 'join') })
      n.step('Now let it run', `From the bottom to the top. ${count(top.out.rows.length)} in the answer, and π has removed the copies.`, at(4), { result: list(top.out.rows.map((r) => r.cells.map(text).join(', '))) })
      return n.done()
    },
  }),
  /** For each row its partners stand beside it, and one of them settles whether it stays: all, some, none; the largest, the smallest. */
  partners: view<Partners>({
    make: (d) => {
      const { db: base, marks } = load(d.tables)
      const [o, i] = [base[d.outer], base[d.inner]]
      const self = d.outer === d.inner
      const n = db(d.open[0])
      const at = (tone: Record<string, Tone>, inner: Record<string, Tone>, got: Tuple[], now?: string, arrow?: [string, string]): AnyPanel[] => {
        const ts: Relation[] = [sheet('o', d.outer, o, { rows: tone, marks: marks[d.outer] }), sheet('i', self ? `${d.inner} again` : d.inner, i, { rows: inner, marks: marks[d.inner] }), sheet('out', 'stays', { cols: o.cols, rows: got }, { rows: Object.fromEntries(got.map((r) => [r.id, r.id === now ? 'now' : 'done'])), from: (r) => (r.id === now ? `o.${r.id}` : undefined) })]
        return [{ id: 'rows', kind: 'relations', tables: ts, arrows: arrow ? [{ id: 'm', from: `o.${arrow[0]}`, to: `i.${arrow[1]}`, tone: 'now' }] : [] }]
      }
      n.step(d.open[0], d.open[1], at({}, {}, []))
      const tone: Record<string, Tone> = {}
      const got: Tuple[] = []
      const at_ = find(o.cols, d.called)
      for (const r of o.rows) {
        const { mates, pass, stays, settles } = judge(d, o, i, r)
        if (stays) got.push(r)
        const who = text(r.cells[at_])
        const k = `${pass.length} of ${count(mates.length, 'partner')} ${pass.length === 1 ? 'is' : 'are'} ${d.words[0]}`
        const why = !mates.length ? `No partner at all, so ${d.keep === 'some' ? 'there is no example' : 'nothing speaks against it'}.` : settles ? `One that is ${d.keep === 'all' ? d.words[1] : d.words[0]} is found. ${d.keep === 'some' ? 'That is enough to stay.' : 'That is enough to go.'}` : `${k}. ${d.keep === 'some' ? 'There is no example.' : 'Nothing speaks against it.'}`
        n.step(`${who} ${stays ? 'stays' : 'goes'}`, why, at({ ...tone, [r.id]: stays ? 'now' : 'bad' }, Object.fromEntries(mates.map((s): [string, Tone] => [s.id, s === settles ? (d.keep === 'some' ? 'done' : 'bad') : 'seen'])), got, stays ? r.id : undefined, settles && [r.id, settles.id]), { result: `${got.length} ${got.length === 1 ? 'stays' : 'stay'}` })
        tone[r.id] = stays ? 'seen' : 'gone'
      }
      n.step(`${count(got.length)} left`, d.end, at(tone, {}, got), { result: list(got.map((r) => text(r.cells[at_]))) || 'nobody' })
      return n.done()
    },
  }),
  /** Which places can be reached? Every join goes one arrow further, and no fixed number of joins is enough. */
  reach: view<{ edges: [string, string][]; at: Record<string, [number, number]>; from: string; what: string }>({
    controls: (d) => [{ kind: 'number', key: 'joins', label: 'Joins', min: 0, max: Object.keys(d.at).length - 2, value: 1 }],
    make: (d, input) => {
      const joins = Number(input.joins)
      const nodes = Object.keys(d.at)
      const n = db('One join, one arrow further')
      const seen = new Set<string>()
      let front = new Set([d.from])
      const at = (lit: Set<string>, tone: Tone | undefined, bad: string[] = []): AnyPanel[] => [{
        id: 'g', kind: 'graph', nodes: nodes.map((id) => ({ id, at: d.at[id], tone: bad.includes(id) ? 'bad' : lit.has(id) ? tone : seen.has(id) ? 'done' : id === d.from ? 'seen' : undefined })),
        edges: d.edges.map(([a, b]) => ({ a, b, tone: seen.has(b) && (seen.has(a) || a === d.from) ? 'done' : undefined })),
      }]
      n.step(`Start at ${d.from}`, d.what, at(new Set(), undefined))
      for (let k = 0; k <= joins; k++) {
        const next = new Set(d.edges.filter(([a]) => front.has(a)).map(([, b]) => b))
        const fresh = [...next].filter((x) => !seen.has(x))
        next.forEach((x) => seen.add(x))
        n.step(k ? `Join ${k}: one arrow further` : 'No join: the first arrow', fresh.length ? `${list(fresh)} ${fresh.length > 1 ? 'come' : 'comes'} in, on paths of length ${k + 1}.` : 'Nothing new comes in.', at(new Set(fresh), 'now'), { result: `${seen.size} reached` })
        front = next
      }
      const all = new Set<string>()
      const queue = [d.from]
      for (const x of queue) for (const [a, b] of d.edges) if (a === x && !all.has(b)) { all.add(b); queue.push(b) }
      const lost = [...all].filter((x) => !seen.has(x))
      n.step(lost.length ? `${list(lost)} ${lost.length > 1 ? 'are' : 'is'} still missing` : 'Enough for this graph', lost.length ? `The expression has ${count(joins, 'join')} and stops at paths of length ${joins + 1}. Give it more joins, and a longer chain beats it again.` : `${count(joins, 'join')} reached everything here. Add one more place at the end of the chain, and the same expression misses it. Its length is fixed, a path is not.`, at(new Set(), undefined, lost), { result: `${seen.size} of ${all.size} reached` })
      return n.done()
    },
  }),
}
