/* One pair of orders in five shapes: tables, documents, keys with values, wide rows, a graph. And what each shape makes easy. */
import { view, type Views } from '../../compiler/view.ts'
import { db, type AnyPanel, type GraphPanel, type PlanNode, type PlanPanel, type Relation, type Tone } from '../picture.ts'

/** Two customers, two orders, three lines. Every number under the figure is counted from here. */
const CUSTOMER: [string, string][] = [['1', 'Asha'], ['2', 'Ravi']]
const ORDER: [string, string][] = [['17', '1'], ['18', '2']]
const LINE: [string, string][] = [['17', 'Lamp'], ['17', 'Pen'], ['18', 'Pen']]
const nameOf = (order: string) => CUSTOMER.find(([id]) => id === ORDER.find(([o]) => o === order)![1])![1]
const itemsOf = (order: string) => LINE.filter(([o]) => o === order).map(([, p]) => p)

type Shape = 'tables' | 'documents' | 'keys' | 'wide' | 'graph'
type Lit = (id: string) => Tone | undefined

const tables = (lit: Lit): AnyPanel[] => {
  const T = (id: string, cols: Relation['cols'], rows: [string, string][], key: (r: [string, string]) => string): Relation => ({ id, name: id, cols, rows: rows.map((r) => ({ id: key(r), cells: r, tone: lit(`${id}.${key(r)}`) })) })
  return [{ id: 't', kind: 'relations', tables: [
    T('customer', [{ name: 'id', mark: 'key' }, 'name'], CUSTOMER, (r) => r[0]),
    T('orders', [{ name: 'no', mark: 'key' }, { name: 'customer', mark: 'foreign' }], ORDER, (r) => r[0]),
    T('line', [{ name: 'no', mark: 'key' }, { name: 'item', mark: 'key' }], LINE, (r) => r.join('-')),
  ] }]
}
const documents = (lit: Lit): AnyPanel[] => {
  const nodes: PlanNode[] = [{ id: 'all', label: 'orders', children: ORDER.map(([o]) => `d${o}`) }]
  for (const [o] of ORDER) {
    const tone = lit(`d${o}`)
    nodes.push({ id: `d${o}`, label: `order ${o}`, children: [`n${o}`, `i${o}`], tone }, { id: `n${o}`, label: `name: ${nameOf(o)}`, tone: lit(`n${o}`) }, { id: `i${o}`, label: `items: ${itemsOf(o).join(', ')}`, tone: lit(`i${o}`) })
  }
  const p: PlanPanel = { id: 'd', kind: 'plan', root: 'all', nodes }
  return [p]
}
const keys = (lit: Lit): AnyPanel[] => [{ id: 'k', kind: 'table', cols: ['Key', 'Value: only bytes for the store'], rows: ORDER.map(([o]) => ({ id: `k${o}`, cells: [`order:${o}`, `{${nameOf(o)}; ${itemsOf(o).join(', ')}}`], tone: lit(`k${o}`) })) }]
const wide = (lit: Lit): AnyPanel[] => {
  const cols = LINE.map(([o, i]) => `${o}:${i}`)
  return [{ id: 'w', kind: 'table', cols: ['Row key', ...cols], rows: CUSTOMER.map(([, name]) => ({ id: name, cells: [name, ...LINE.map(([o]) => (nameOf(o) === name ? '1' : ''))], tones: [lit(name), ...cols.map((c, i) => (nameOf(LINE[i][0]) === name ? lit(`${name}.${c}`) : undefined))] })) }]
}
const graph = (lit: Lit): AnyPanel[] => {
  const p: GraphPanel = {
    id: 'g', kind: 'graph',
    nodes: [...CUSTOMER.map(([, n], i) => ({ id: n, at: [0, i * 2] as [number, number], tone: lit(n) })), ...ORDER.map(([o], i) => ({ id: o, at: [1.5, i * 2] as [number, number], tone: lit(o) })), ...['Lamp', 'Pen'].map((x, i) => ({ id: x, at: [3, i * 2] as [number, number], tone: lit(x) }))],
    edges: [...ORDER.map(([o]) => ({ a: nameOf(o), b: o, tone: lit(`${nameOf(o)}>${o}`) })), ...LINE.map(([o, x]) => ({ a: o, b: x, tone: lit(`${o}>${x}`) }))],
  }
  return [p]
}
const on = (...ids: string[]): Lit => (id) => (ids.includes(id) ? 'now' : undefined)

interface Told { draw: (lit: Lit) => AnyPanel[]; title: string; what: string; steps: { lit: string[]; why: string; result: string }[] }
const SHAPES: Record<Shape, Told> = {
  tables: {
    draw: tables, title: 'Tables', what: 'Each fact stands once. Rows point at each other by keys, and a question joins what it needs.',
    steps: [
      { lit: ['orders.17', 'customer.1', 'line.17-Lamp', 'line.17-Pen'], why: 'The order is spread over three tables, and a join puts it together again.', result: '4 rows from 3 tables' },
      { lit: ['line.17-Pen', 'line.18-Pen'], why: 'One table holds all lines, so it can be searched from the side of the item too. Nobody had to plan for this question.', result: '2 rows from 1 table' },
      { lit: ['customer.1', 'orders.17', 'line.17-Pen', 'line.18-Pen', 'orders.18', 'customer.2'], why: 'It can be asked, but line, orders and customer are joined twice each. With every further hop the query grows.', result: 'a chain of joins' },
    ],
  },
  documents: {
    draw: documents, title: 'Documents', what: 'Everything that is read together is stored together. The name of the customer stands in each order again.',
    steps: [
      { lit: ['d17', 'n17', 'i17'], why: 'One document, one read, and no join.', result: '1 document' },
      { lit: ['i17', 'i18'], why: 'The items are inside. Without an index on them, every document must be opened.', result: 'all documents, or an index' },
      { lit: ['i17', 'i18', 'n18'], why: 'First the program reads the items of Asha, then it asks for each of them again. The joining is done by the program.', result: 'several rounds' },
    ],
  },
  keys: {
    draw: keys, title: 'Keys and values', what: 'The store knows the key and nothing else. The value is a closed box, which only the program can open.',
    steps: [
      { lit: ['k17'], why: 'One key, one answer. No other shape is faster, and it stays fast with any number of machines.', result: '1 read' },
      { lit: ['k17', 'k18'], why: 'The store cannot look into the values. The program has to fetch all of them, or to keep a second list by item.', result: 'every value' },
      { lit: ['k17', 'k18'], why: 'The same again, and several times.', result: 'the wrong store for this' },
    ],
  },
  wide: {
    draw: wide, title: 'Wide rows', what: 'A row for each customer, and in it as many columns as this customer needs. Empty places are not stored. The columns of a row are kept in order.',
    steps: [
      { lit: ['Asha', 'Asha.17:Lamp', 'Asha.17:Pen'], why: 'When the customer is known, the columns that begin with 17 stand side by side.', result: '1 row, neighbours' },
      { lit: ['Asha.17:Pen', 'Ravi.18:Pen'], why: 'The row key is the customer, not the item. So all rows are read, or a second table is kept with the item as its key.', result: 'all rows, or a second table' },
      { lit: ['Asha.17:Pen', 'Ravi.18:Pen'], why: 'With the second table it is two lookups for each item. Such a store is planned from its questions.', result: 'only if it was planned' },
    ],
  },
  graph: {
    draw: graph, title: 'A graph', what: 'Every thing is a point, and every relation is a line that is stored with it. Nothing has to be looked up to follow a line.',
    steps: [
      { lit: ['17', 'Asha', 'Lamp', 'Pen', 'Asha>17', '17>Lamp', '17>Pen'], why: 'Start at 17 and take all its lines.', result: '3 lines' },
      { lit: ['Pen', '17', '18', '17>Pen', '18>Pen'], why: 'Start at the pen and follow the lines backwards.', result: '2 lines' },
      { lit: ['Asha', '17', 'Pen', '18', 'Ravi', 'Asha>17', '17>Pen', '18>Pen', 'Ravi>18'], why: 'Four lines lead from Asha to Ravi. A longer path costs only its own lines, however large the rest is.', result: '4 lines' },
    ],
  },
}
const ASKED = ['Show order 17', 'Which orders have a pen?', 'Who bought what Asha bought?']

export const views: Views = {
  /** The same two orders in a chosen shape, and three questions. */
  shapes: view<{ shape?: Shape }>({
    controls: (d) => [{ kind: 'choice', key: 'shape', label: 'Stored as', options: (Object.keys(SHAPES) as Shape[]).map((s) => [s, SHAPES[s].title]), value: d.shape ?? 'tables' }],
    make: (d, input) => {
      const s = SHAPES[(input.shape ?? d.shape ?? 'tables') as Shape]
      const n = db(s.title)
      n.step(s.title, s.what, s.draw(on()))
      s.steps.forEach((q, i) => n.step(ASKED[i], q.why, s.draw(on(...q.lit)), { result: q.result }))
      return n.done()
    },
  }),
  /** A name inside every order, or once with a reference: what a read and a change cost. */
  embed: view<{ orders: number; way?: 'inside' | 'apart' }>({
    controls: (d) => [{ kind: 'choice', key: 'way', label: 'The address of Asha stands', options: [['inside', 'in each order'], ['apart', 'in one place']], value: d.way ?? 'inside' }],
    make: (d, input) => {
      const inside = (input.way ?? d.way ?? 'inside') === 'inside'
      const n = db('Inside, or apart?')
      const nos = Array.from({ length: d.orders }, (_, i) => 17 + i)
      const show = (city: string, orders: number[], person: boolean): AnyPanel[] => [{ id: 'p', kind: 'relations', tables: [
        { id: 'o', name: 'order documents', cols: ['order', inside ? 'city' : 'customer'], rows: nos.map((o) => ({ id: `${o}`, cells: [o, inside ? city : 'Asha'], tones: orders.includes(o) ? ['now', 'now'] : undefined })) },
        ...(inside ? [] : [{ id: 'c', name: 'customer documents', cols: ['name', 'city'], rows: [{ id: 'asha', cells: ['Asha', city], tone: person ? 'now' as const : undefined }] }]),
      ] }]
      n.step(inside ? 'Copied into each order' : 'One place, and a reference', inside ? 'Every order is complete. The city stands there as many times as Asha has ordered.' : 'The city stands once. An order only knows whose it is.', show('Pune', [], false))
      n.step('Show order 17', inside ? 'One document has everything for the parcel.' : 'First the order, then the customer that it names. The program asks twice.', show('Pune', [17], true), { result: inside ? '1 read' : '2 reads' })
      n.step('Asha moves to Delhi', inside ? 'Each copy must be found and changed. If the program stops half way, the orders contradict each other.' : 'One document is changed, and every order shows the new city from now on.', show('Delhi', inside ? nos : [], true), { result: inside ? `${d.orders} writes` : '1 write' })
      n.step('What is right?', inside ? 'An old order should show the city to which it was sent. Then the copy is not a fault, it is the truth of that day.' : 'Now old orders show a city to which they were never sent. Good for a profile, wrong for a bill.', show('Delhi', [17], !inside), { result: inside ? 'good for what must not change' : 'good for what changes often' })
      return n.done()
    },
  }),
  /** Friends of friends: one ring further with every step. */
  hops: view<{ start: string; nodes: { id: string; at: [number, number] }[]; edges: [string, string][] }>({
    make: (d) => {
      const n = db('Friends of friends')
      const next = (xs: string[]) => [...new Set(d.edges.flatMap(([a, b]) => (xs.includes(a) ? [b] : xs.includes(b) ? [a] : [])))]
      const show = (now: string[], old: string[]): AnyPanel[] => [{ id: 'g', kind: 'graph', nodes: d.nodes.map((x) => ({ ...x, tone: now.includes(x.id) ? 'now' : old.includes(x.id) ? 'done' : undefined })), edges: d.edges.map(([a, b]) => ({ a, b, tone: (now.includes(a) && old.includes(b)) || (now.includes(b) && old.includes(a)) ? 'now' : undefined })) }]
      let [seen, front, hop] = [[] as string[], [d.start], 0]
      n.step(`Start at ${d.start}`, 'The lines of a point are stored with it. No table is searched.', show(front, []))
      for (;;) {
        const fresh = next(front).filter((x) => !seen.includes(x) && !front.includes(x))
        if (!fresh.length) break
        seen = [...seen, ...front]
        front = fresh
        hop++
        n.step(`${hop} ${hop === 1 ? 'step' : 'steps'} away`, hop === 1 ? 'Follow each line once. In tables this is one join.' : `From each of them on again. In tables this is one more join, over the whole table of links.`, show(front, seen), { result: front.join(', ') })
      }
      return n.done()
    },
  }),
}
