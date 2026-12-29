/* Operator trees of chapter 11: a query becomes a tree, the tree is rewritten, rows are pulled through it, and join orders are compared. */
import { view, type Views } from '../../compiler/view.ts'
import { COLLEGE, table, type TableName } from '../college.ts'
import { db, type AnyPanel, type PlanNode, type Row } from '../picture.ts'
import { bestOrders, leftDeep, rowsOf, treesOf, type JoinGraph } from '../rules/cost.ts'
import { apply, childrenOf, middle, nodesOf, run, type Plan, type Rows } from '../rules/plans.ts'

const rows = (n: number) => `${n.toLocaleString('en-US')} ${n === 1 ? 'row' : 'rows'}`
const flow = (n: number) => (n > 12 ? 4 : n > 4 ? 3 : n > 1 ? 2 : 1)
const operators = (p: Plan, now?: string, bad?: boolean): PlanNode[] =>
  nodesOf(p).nodes.map((n) => ({ id: n.id, label: n.label, children: n.children, note: rows(n.rows), flow: flow(n.rows), tone: n.label === now ? (bad ? 'bad' : 'now') : undefined }))

interface Beat {
  title: string
  /** `{rows}`: what comes out of the operator `now`. `{middle}`: the rows of all operators below the root. */
  why: string
  plan: Plan
  /** The label of the operator this step is about. */
  now?: string
  bad?: boolean
  result?: string
}
const fill = (t: string, b: Beat) => t.replaceAll('{middle}', String(middle(b.plan))).replaceAll('{rows}', () => {
  const n = nodesOf(b.plan).nodes.find((x) => x.label === b.now)
  if (!n) throw new Error(`there is no operator “${b.now}” in the tree of “${b.title}”`)
  return String(n.rows)
})

interface Pull { plans: { name: string; plan: Plan }[] }
/** The table at the lower left: the one that is read row by row. */
const first = (p: Plan): string => (typeof p === 'string' ? p : first(childrenOf(p)[0]))
const over = (p: Plan, leaf: string, some: Rows): Rows => (p === leaf ? some : apply(p, childrenOf(p).map((c, i) => (i ? run(c) : over(c, leaf, some)))))
/** Below a sort, all rows must be read before the first one can leave. */
const waits = (p: Plan): boolean => typeof p !== 'string' && (p[0] === 'sort' || waits(childrenOf(p)[0]))

interface Life {
  sql: string
  /** As it is written, rewritten, and with an algorithm for each operator. */
  written: Plan
  better: Plan
  ways: { [label: string]: string }
}

export const views: Views = {
  /** A tree, step by step: the author gives the trees, the rows are counted. */
  tree: view<{ steps: Beat[] }>({
    make: (d) => {
      const n = db(d.steps[0].title)
      for (const b of d.steps) n.step(b.title, fill(b.why, b), [{ id: 'plan', kind: 'plan', root: nodesOf(b.plan).root, nodes: operators(b.plan, b.now, b.bad) }], { result: fill(b.result ?? '{middle} rows made on the way', b) })
      return n.done()
    },
  }),
  /** From the text of a query to its rows, one part of the system after another. */
  life: view<Life>({
    make: (d) => {
      const n = db('The life of a query')
      const done: { id: string; cells: string[] }[] = []
      const at = (part: string, gives: string, root: string, nodes: PlanNode[]): AnyPanel[] => {
        done.push({ id: `s${done.length}`, cells: [part, gives] })
        return [
          { id: 'plan', kind: 'plan', root, nodes },
          { id: 'parts', kind: 'table', beside: true, cols: ['Part', 'What it hands on'], rows: done.map((r, i) => ({ ...r, tone: i === done.length - 1 ? 'now' : undefined })) },
        ]
      }
      const text: PlanNode[] = [{ id: 'sql', label: d.sql, tone: 'now' }]
      n.step('A line of text', 'This is all that the database gets. It says what is wanted, and nothing about how to find it.', at('You', 'a text', 'sql', text))
      const names = [...new Set(nodesOf(d.written).nodes.filter((x) => !x.children).map((x) => x.label))]
      n.step('Are the words right?', `The parser checks the grammar. Then every name is looked up in the catalog: is there a table ${names.join(' and a table ')}, and do they have these columns?`, at('Parser', 'a text that makes sense', 'sql', text))
      const [w, b] = [nodesOf(d.written), nodesOf(d.better)]
      const tree = (x: typeof w, names_ = false): PlanNode[] => x.nodes.map((o) => ({ id: o.id, label: names_ ? (d.ways[o.label] ?? o.label) : o.label, children: o.children, note: rows(o.rows) }))
      n.step('The text becomes a tree', 'Tables stand at the bottom, and rows flow upwards. This is relational algebra: now the steps have an order.', at('Translator', 'a tree of operators', w.root, tree(w)), { result: `${middle(d.written)} rows made on the way` })
      n.step('The tree is rewritten', 'The optimiser looks for a tree with the same answer and less work. Here the condition goes down to the table it reads.', at('Optimiser', 'an equal, cheaper tree', b.root, tree(b)), { result: `${middle(d.better)} rows made on the way` })
      n.step('Every operator gets an algorithm', 'A join can be done in several ways, and a table can be read in several ways. The cheapest ones are written down: this is the plan.', at('Optimiser', 'a plan', b.root, tree(b, true)))
      const out = run(d.better)
      n.step('The plan runs', 'The executor pulls rows through the plan. Nobody reads the text again.', at('Executor', `${rows(out.rows.length)}: ${out.rows.map((r) => r.join(', ')).join('; ')}`, b.root, tree(b, true).map((x) => ({ ...x, tone: x.id === b.root ? 'now' : undefined }))))
      return n.done()
    },
  }),
  /** Rows are pulled from the root: how much is read before the first answer? */
  pull: view<Pull>({
    controls: (d) => (d.plans.length > 1 ? [{ kind: 'choice', key: 'plan', label: 'Plan', options: d.plans.map((p): [string, string] => [p.name, p.name]) }] : []),
    make: (d, input) => {
      const p = (d.plans.find((x) => x.name === input.plan) ?? d.plans[0]).plan
      const leaf = first(p)
      const t = COLLEGE[leaf as TableName]
      const cols = t.cols.map((c) => c.name)
      const source = table(leaf as TableName)
      const n = db('Rows on demand')
      const { root, nodes } = nodesOf(p)
      const blocked = waits(p)
      const final = run(p)
      const given: Row[] = []
      const show = (read: number, hit: number, lit: string[]): AnyPanel[] => [
        { id: 'plan', kind: 'plan', root, nodes: nodes.map(({ id, label, children }) => ({ id, label, children, tone: lit.includes(id) ? (id === root ? 'now' : 'seen') : undefined })) },
        { id: 'rows', kind: 'relations', beside: true, tables: [
          { ...source, rows: source.rows.map((r, i) => ({ ...r, tone: i === hit ? 'now' : i < read ? 'seen' : undefined })) },
          { id: 'out', name: 'answer', cols: final.cols, rows: given.map((r, i) => ({ ...r, tone: i === given.length - 1 && lit.length ? 'now' : undefined })) },
        ] },
      ]
      const all = nodes.map((x) => x.id)
      n.step('Nothing has been read', 'The top operator is asked for one row. It has none, so it asks the operator below, and the question travels down to the table.', show(0, -1, []), { result: '0 rows read' })
      const push = (r: Row['cells'], from?: number) => given.push({ id: `o${given.length}`, cells: r, from: from === undefined ? undefined : `${leaf}.${source.rows[from].id}` })
      let last = 0
      if (blocked) {
        const order = nodes.find((x) => typeof x.plan !== 'string' && x.plan[0] === 'sort')!
        n.step('The sort reads everything', `The smallest row could be the last one. So “${order.label}” may not give a single row before it has seen them all. It blocks.`, show(t.rows.length, -1, [order.id]), { result: `${t.rows.length} rows read, no answer yet` })
        final.rows.slice(0, 6).forEach((r, i) => {
          push(r)
          n.step(i ? 'The next one' : 'Now the first row comes', i ? 'It was sorted already, so nothing is read for it.' : 'From here on every row is ready.', show(t.rows.length, -1, all), { result: `${t.rows.length} rows read, ${rows(i + 1)} given` })
        })
        return n.done()
      }
      t.rows.forEach((r, i) => {
        const out = over(p, leaf, { cols, rows: [r] }).rows
        if (!out.length) return
        out.forEach((o) => push(o, i))
        const skipped = i - last
        n.step(given.length > out.length ? 'Give me one more' : 'The first row arrives', `${skipped ? `${skipped === 1 ? 'One row does' : `${skipped} rows do`} not pass and ${skipped === 1 ? 'is' : 'are'} dropped at once. ` : ''}This row passes every operator and leaves at the top. Then everything waits for the next question.`, show(i + 1, i, all), { result: `${i + 1} rows read, ${given.length} given` })
        last = i + 1
      })
      n.step('No more rows', last < t.rows.length ? `${t.rows.length - last === 1 ? 'The last row is' : `The last ${t.rows.length - last} rows are`} read and dropped. The table is at its end, and so is the answer.` : 'The table is at its end, and so is the answer.', show(t.rows.length, -1, []), { result: `${t.rows.length} rows read, ${given.length} given` })
      return n.done()
    },
  }),
  /** The best tree for every pair, then for three tables, then for all. */
  orders: view<JoinGraph & { names?: Record<string, string> }>({
    make: (d) => {
      const n = db('In which order to join?')
      const names = Object.keys(d.rows)
      const found = bestOrders(d)
      const say = (x: number) => Math.round(x).toLocaleString('en-US')
      const linked = (set: string[]) => set.some((a, i) => set.slice(i + 1).some((b) => d.share[[a, b].toSorted().join('')] !== undefined))
      const lines: { id: string; cells: string[] }[] = found.filter((f) => f.set.length === 1).map((f) => ({ id: f.set[0], cells: [f.set[0], say(f.rows), 'read it'] }))
      const tree = (word: string): PlanNode[] => {
        // "(A ⋈ B) ⋈ C" as nodes; the letters are single.
        const out: PlanNode[] = []
        const go = (s: string): string => {
          if (s.length === 1) { out.push({ id: s, label: d.names?.[s] ?? s, note: say(d.rows[s]) }); return s }
          let deep = 0
          const cut = [...s].findIndex((c) => { if (c === '(') deep++; if (c === ')') deep--; return c === '⋈' && !deep })
          const [l, r] = [s.slice(0, cut).trim(), s.slice(cut + 1).trim()].map((x) => (x.startsWith('(') ? x.slice(1, -1) : x))
          const kids = [go(l), go(r)]
          const set = names.filter((x) => s.includes(x))
          const id = `j${set.join('')}`
          out.push({ id, label: '⋈', note: say(rowsOf(set, d)), children: kids })
          return id
        }
        go(word)
        return out
      }
      const show = (word: string, tone: 'now' | 'done' = 'now'): AnyPanel[] => {
        const t = tree(word)
        return [
          { id: 'best', kind: 'table', cols: ['Tables', 'Rows', 'Best tree'], rows: lines.map((r, i) => ({ ...r, tone: i === lines.length - 1 ? tone : undefined })) },
          { id: 'plan', kind: 'plan', beside: true, root: t.at(-1)!.id, nodes: t },
        ]
      }
      n.step('Single tables', `${names.length} tables can be joined in ${treesOf(names.length)} trees. We do not try them all: we keep the best tree for every smaller set.`, show(names[0]))
      for (const f of found.filter((x) => x.set.length > 1)) {
        const word = f.set.join('')
        const whole = f.set.length === names.length
        lines.push({ id: word, cells: [f.set.join(', '), say(f.rows), f.best.tree] })
        const others = f.tried.slice(1).map((o) => `${o.tree}: ${say(o.middle)}`)
        n.step(whole ? 'All tables' : `The best tree for ${f.set.join(', ')}`,
          f.set.length === 2 ? (linked(f.set) ? 'A condition joins them. The rows are the product, cut down by its share.' : 'No condition joins these two, so every row meets every row: a product.') : `The parts are known already. ${f.best.tree} makes ${say(f.best.middle)} rows on the way.${others.length ? ` The others: ${others.slice(0, 3).join('; ')}.` : ''}`,
          show(f.best.tree, whole ? 'done' : 'now'), { result: f.set.length === 2 ? `${say(f.rows)} rows` : `${say(f.best.middle)} rows on the way` })
      }
      return n.done()
    },
  }),
  /** How the number of trees grows with the number of tables. */
  trees: view<{ max: number }>({
    controls: (d) => [{ kind: 'number', key: 'n', label: 'Tables', min: 2, max: d.max, value: 3 }],
    make: (_, input) => {
      const k = Number(input.n)
      const n = db('How many trees?')
      const ns = Array.from({ length: k - 1 }, (_x, i) => i + 2)
      ns.forEach((x, i) => n.step(`${x} tables`, x === 2 ? 'Two tables: either of them may stand on the left.' : `One more table can go to every place of every smaller tree. That is why the number does not grow, it explodes.`,
        [{ id: 't', kind: 'table', cols: ['Tables', 'Left-deep trees', 'All trees'], rows: ns.slice(0, i + 1).map((y) => ({ id: `n${y}`, cells: [String(y), leftDeep(y).toLocaleString('en-US'), treesOf(y).toLocaleString('en-IN')], tone: y === x ? 'now' : undefined })) },
          { id: 'f', kind: 'formula', lines: [{ id: 'l', tex: String.raw`\text{left-deep} = ${x}! = ${leftDeep(x)}` }, { id: 'a', tex: String.raw`\text{all} = \frac{(2 \cdot ${x} - 2)!}{(${x} - 1)!} = ${treesOf(x)}` }] }]))
      return n.done()
    },
  }),
}
