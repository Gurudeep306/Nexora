/* The same bookings in other shapes: tables, documents, keys with values, a graph; paths from train to train; and points that lie near each other. Documents and routes were answered by PostgreSQL: ../postgres.data.ts. */
import { view, type Goal, type Views } from '../../compiler/view.ts'
import { db, type AnyPanel, type GraphPanel, type PlanNode, type PlanPanel, type Relation, type Tone } from '../picture.ts'
import { POSTGRES } from '../postgres.data.ts'
import { rail } from '../railway.ts'
import { far, nearest, near, walk, type Point } from '../rules/beyond.ts'

const FACTS = POSTGRES.stores
interface Ticket { pnr: number; doc: { pnr: number; day: string; paid: number[]; seat: string | null; train: string; passenger: { name: string; phone: string } } }
const DOCS = FACTS.docs as Ticket[]
interface Way { code: string; trains: number; path: string[] }
const ROUTES = FACTS.routes as Record<string, Way[]>

/** Two passengers, three bookings, two trains, taken from the train bookings. Every number under the figure is counted from here. */
const PASSENGER: [string, string][] = [['1', 'Asha'], ['2', 'Ravi']]
const TRIP: [pnr: string, pid: string, train: string][] = rail('booking').rows.filter((r) => ['4101', '4102', '4104'].includes(r.id)).map((r) => [r.id, String(r.cells[1]), String(r.cells[2])])
const TRAINS = [...new Set(TRIP.map((x) => x[2]))]
const nameOf = (pnr: string) => PASSENGER.find(([id]) => id === TRIP.find(([o]) => o === pnr)![1])![1]
const trainOf = (pnr: string) => TRIP.find(([o]) => o === pnr)![2]

type Shape = 'tables' | 'documents' | 'keys' | 'graph'
type Lit = (id: string) => Tone | undefined

const tables = (lit: Lit): AnyPanel[] => {
  const T = (id: string, cols: Relation['cols'], rows: string[][]): Relation => ({ id, name: id, cols, rows: rows.map((r) => ({ id: r[0], cells: r, tone: lit(`${id}.${r[0]}`) })) })
  return [{ id: 't', kind: 'relations', tables: [
    T('passenger', [{ name: 'pid', mark: 'key' }, 'name'], PASSENGER),
    T('booking', [{ name: 'pnr', mark: 'key' }, { name: 'pid', mark: 'foreign' }, { name: 'train', mark: 'foreign' }], TRIP),
  ] }]
}
const documents = (lit: Lit): AnyPanel[] => {
  const nodes: PlanNode[] = [{ id: 'all', label: 'tickets', children: TRIP.map(([o]) => `d${o}`) }]
  for (const [o] of TRIP) nodes.push({ id: `d${o}`, label: o, children: [`n${o}`], tone: lit(`d${o}`) }, { id: `n${o}`, label: nameOf(o), children: [`i${o}`], tone: lit(`n${o}`) }, { id: `i${o}`, label: trainOf(o), tone: lit(`i${o}`) })
  const p: PlanPanel = { id: 'd', kind: 'plan', root: 'all', nodes }
  return [p]
}
const keys = (lit: Lit): AnyPanel[] => [{ id: 'k', kind: 'table', cols: ['Key', 'Value: only bytes for the store'], rows: TRIP.map(([o]) => ({ id: `k${o}`, cells: [`ticket:${o}`, `{${nameOf(o)}; ${trainOf(o)}}`], tone: lit(`k${o}`) })) }]
const graph = (lit: Lit): AnyPanel[] => {
  const p: GraphPanel = {
    id: 'g', kind: 'graph',
    nodes: [...PASSENGER.map(([, n], i) => ({ id: n, at: [0, i * 2] as [number, number], tone: lit(n) })), ...TRIP.map(([o], i) => ({ id: o, at: [1.5, i] as [number, number], tone: lit(o) })), ...TRAINS.map((x, i) => ({ id: x, at: [3, i * 2] as [number, number], tone: lit(x) }))],
    edges: TRIP.flatMap(([o]) => [{ a: nameOf(o), b: o, tone: lit(`${nameOf(o)}>${o}`) }, { a: o, b: trainOf(o), tone: lit(`${o}>${trainOf(o)}`) }]),
  }
  return [p]
}
const on = (...ids: string[]): Lit => (id) => (ids.includes(id) ? 'now' : undefined)

interface Told { draw: (lit: Lit) => AnyPanel[]; title: string; what: string; steps: { lit: string[]; why: string; result: string }[] }
const SHAPES: Record<Shape, Told> = {
  tables: {
    draw: tables, title: 'Tables', what: 'Each fact stands once. Rows point at each other by keys, and a question joins what it needs.',
    steps: [
      { lit: ['booking.4101', 'passenger.1'], why: 'The ticket is spread over the tables, and a join puts it together.', result: '2 rows from 2 tables' },
      { lit: ['booking.4101', 'booking.4104'], why: 'One table holds all bookings, so it can be searched by the train too. Nobody had to plan for this question.', result: '2 rows from 1 table' },
      { lit: ['passenger.1', 'booking.4101', 'booking.4104', 'passenger.2'], why: 'It can be asked, but booking and passenger are joined twice each. With every further step the query grows.', result: 'a chain of joins' },
    ],
  },
  documents: {
    draw: documents, title: 'Documents', what: 'Everything that is read together is stored together. The name of the passenger stands in each ticket again.',
    steps: [
      { lit: ['d4101', 'n4101', 'i4101'], why: 'One document, one read, and no join.', result: '1 document' },
      { lit: ['i4101', 'i4102', 'i4104'], why: 'The train is inside. Without an index on it, every document must be opened.', result: 'all documents, or an index' },
      { lit: ['i4101', 'i4104', 'n4104'], why: 'First the program reads the trains of Asha, then it asks for each of them again. The program does the joining.', result: 'several rounds' },
    ],
  },
  keys: {
    draw: keys, title: 'Keys and values', what: 'The store knows the key and nothing else. The value is a closed box that only the program can open.',
    steps: [
      { lit: ['k4101'], why: 'One key, one answer. No other shape is simpler, and it stays that way with any number of machines.', result: '1 read' },
      { lit: ['k4101', 'k4102', 'k4104'], why: 'The store cannot look into the values. The program has to fetch all of them, or keep a second list for each train.', result: 'every value' },
      { lit: ['k4101', 'k4102', 'k4104'], why: 'The same again, once for each train of Asha.', result: 'the wrong store for this' },
    ],
  },
  graph: {
    draw: graph, title: 'A graph', what: 'Everything is a point, and every relation is a line that is stored with its points. To follow a line, nothing has to be searched.',
    steps: [
      { lit: ['4101', 'Asha', '29101', 'Asha>4101', '4101>29101'], why: 'Start at 4101 and take all its lines.', result: '2 lines' },
      { lit: ['29101', '4101', '4104', '4101>29101', '4104>29101'], why: 'Start at the train and follow the lines backwards.', result: '2 lines' },
      { lit: ['Asha', '4101', '29101', '4104', 'Ravi', 'Asha>4101', '4101>29101', '4104>29101', 'Ravi>4104'], why: 'Four lines lead from Asha to Ravi. A longer path costs only its own lines, however large the rest is.', result: '4 lines' },
    ],
  },
}
const ASKED = ['Show ticket 4101', 'Who has a ticket for 29101?', 'Who shares a train with Asha?']

/** A ticket as fields and values, the way PostgreSQL gave it. */
const fields = (d: Ticket['doc']): [string, string][] => [['pnr', `${d.pnr}`], ['passenger.name', d.passenger.name], ['passenger.phone', d.passenger.phone], ['train', d.train], ['day', d.day], ['seat', d.seat ?? 'null'], ['paid[0]', `${d.paid[0]}`]]
const NEW = '90000 11099'

export const views: Views = {
  /** The same bookings in a chosen shape, and three questions. */
  shapes: view<{ shape?: Shape; fixed?: boolean }>({
    controls: (d) => (d.fixed ? [] : [{ kind: 'choice', key: 'shape', label: 'Stored as', options: (Object.keys(SHAPES) as Shape[]).map((s) => [s, SHAPES[s].title]), value: d.shape ?? 'tables' }]),
    make: (d, input) => {
      const s = SHAPES[(input.shape ?? d.shape ?? 'tables') as Shape]
      const n = db(s.title)
      n.step(s.title, s.what, s.draw(on()))
      s.steps.forEach((q, i) => n.step(ASKED[i], q.why, s.draw(on(...q.lit)), { result: q.result }))
      return n.done()
    },
  }),
  /** A ticket is put together from four tables into one document. */
  gather: view<{ pnr: number }>({
    problems: (d) => (DOCS.some((x) => x.pnr === d.pnr) ? [] : ['PostgreSQL made no document for this booking']),
    make: (d) => {
      const doc = DOCS.find((x) => x.pnr === d.pnr)!.doc
      const B = rail('booking', { cols: ['pnr', 'pid', 'train_no', 'seat_no'], rows: (r) => r.pnr === d.pnr })
      const [, pid, train] = B.rows[0].cells
      const T = [B, rail('passenger', { cols: ['pid', 'name', 'phone'], rows: (r) => r.pid === pid }), rail('train', { cols: ['train_no', 'name'], rows: (r) => r.train_no === train }), rail('payment', { cols: ['pay_id', 'pnr', 'amount'], rows: (r) => r.pnr === d.pnr })]
      const n = db('Four tables, one document')
      const FROM = [[0, 3, 4, 5], [1, 2], [3], [6]]
      const show = (k: number): AnyPanel[] => [
        { id: 't', kind: 'relations', tables: T.map((x, i) => ({ ...x, rows: x.rows.map((r) => ({ ...r, tone: k && i === k - 1 ? 'now' as const : undefined })) })) },
        { id: 'd', kind: 'table', title: 'One document', cols: ['Field', 'Value'], rows: fields(doc).flatMap((f, i) => (FROM.slice(0, k).some((x, j) => x.includes(i) && !(i === 3 && j === 0)) ? [{ id: `f${i}`, cells: f, tone: FROM[k - 1].includes(i) && !(i === 3 && k === 1) ? 'now' as const : undefined }] : [])) },
      ]
      n.step('One ticket in four tables', 'To print it, four rows are found by their keys.', show(0), { result: '4 rows' })
      n.step('Begin with the booking', 'It gives the number, the day and the seat.', show(1))
      n.step('The passenger goes inside', 'A document can hold a smaller one. “passenger.phone” is the phone in the passenger in the ticket.', show(2))
      n.step('Then the train', 'Only its name is needed on the ticket.', show(3))
      n.step('And the payments', 'A list inside the document: there may be one, two or none.', show(4), { result: '1 document, ready to print' })
      return n.done()
    },
  }),
  /** A misspelled field: the store of documents takes it, the table refuses it. */
  drift: view<{ way?: 'doc' | 'row' }>({
    controls: (d) => [{ kind: 'choice', key: 'way', label: 'Written into', options: [['doc', 'documents'], ['row', 'a table']], value: d.way ?? 'doc' }],
    make: (d, input) => {
      const doc = (input.way ?? d.way ?? 'doc') === 'doc'
      const n = db(doc ? 'A field that nobody checks' : 'A column that must exist')
      const rows = rail('passenger', { cols: ['name', 'phone'], rows: (r) => Number(r.pid) <= 3 })
      const T = (added: boolean, lit?: 'new' | 'all', more?: boolean): AnyPanel[] => [{ id: 't', kind: 'relations', tables: [{
        ...rows, id: 'p', name: doc ? 'documents' : 'passenger', cols: ['name', 'phone', ...(added || more ? ['fone'] : [])],
        rows: [...rows.rows.map((r) => ({ ...r, cells: [...r.cells, ...(added || more ? [''] : [])], tone: lit === 'all' ? 'seen' as const : undefined })), ...(added ? [{ id: 'new', cells: ['Zoya Sheikh', '', '90000 11008'], tone: lit === 'new' ? 'now' as const : 'bad' as const }] : [])],
      }] }]
      const err = FACTS.phone.find((x) => 'error' in x) as { error: string }
      n.step(doc ? 'Each document has its own fields' : 'The columns are agreed on', doc ? 'Here three of them are drawn below each other. The store does not mind if one looks different.' : 'CREATE TABLE has said which columns there are. The database holds everybody to it.', T(false))
      n.step('A program writes “fone”', doc ? 'It is a slip of the keyboard. The store takes it: a new document with a new field.' : `The database answers: ${err.error}. Nothing is stored.`, T(doc, 'new'), { result: doc ? 'stored, no warning' : 'refused' })
      n.step('Look for the phone', doc ? 'phone = 90000 11008 finds nothing. The number is there, under another name. Such a fault is often found months later.' : 'The programmer sees the error on the same day, corrects one letter, and the row goes in.', T(doc, 'all'), { result: doc ? `${(FACTS.phone[3] as { rows: number }).rows} documents found` : 'the fault was found at once' })
      return n.done()
    },
  }),
  /** The phone inside every ticket, or once with a reference: what a day of reads and changes costs. */
  embed: view<{ reads: number; changes: number; way?: 'inside' | 'apart'; fixed?: boolean }>({
    controls: (d) => (d.fixed ? [] : [{ kind: 'choice', key: 'way', label: 'The phone stands', options: [['inside', 'in each ticket'], ['apart', 'in one place']], value: d.way ?? 'inside' }, { kind: 'number', key: 'c', label: 'Phones changed a day', min: 0, max: 100, step: 10, value: d.changes }]),
    goals: (d): Goal[] => (d.fixed ? [] : [
      { ask: 'Find a day on which “in one place” needs less work.', why: `One place costs a second read each time, ${d.reads} in all. Inside costs ${DOCS.filter((x) => x.doc.passenger.name === 'Asha Verma').length - 1} more writes for each change.`, solution: { way: 'apart', c: '60' }, met: (i) => i.way === 'apart' && 2 * d.reads + Number(i.c) < d.reads + 3 * Number(i.c) },
    ]),
    make: (d, input) => {
      const inside = (input.way ?? d.way ?? 'inside') === 'inside'
      const c = Number(input.c ?? d.changes)
      const mine = DOCS.filter((x) => x.doc.passenger.name === 'Asha Verma')
      const old = mine[0].doc.passenger.phone
      const n = db('Inside, or apart?')
      const show = (phone: string, lit: number[], person: boolean): AnyPanel[] => [{ id: 'p', kind: 'relations', tables: [
        { id: 'o', name: 'tickets', cols: ['pnr', inside ? 'passenger.phone' : 'passenger'], rows: mine.map((x) => ({ id: `${x.pnr}`, cells: [x.pnr, inside ? phone : 1], tone: lit.includes(x.pnr) ? 'now' as const : undefined })) },
        ...(inside ? [] : [{ id: 'c', name: 'passengers', cols: ['pid', 'name', 'phone'], rows: [{ id: 'asha', cells: [1, 'Asha Verma', phone], tone: person ? 'now' as const : undefined }] }]),
      ] }]
      const nos = mine.map((x) => x.pnr)
      n.step(inside ? 'Copied into each ticket' : 'One place, and a reference', inside ? 'Every ticket is complete. The phone stands there as often as Asha has booked.' : 'The phone stands once. A ticket only says whose it is.', show(old, [], false))
      n.step(`Show ticket ${nos[0]}`, inside ? 'One document has everything.' : 'First the ticket, then the passenger that it names. The program asks twice.', show(old, [nos[0]], true), { result: inside ? '1 read' : '2 reads' })
      n.step('Asha has a new number', inside ? 'Each copy must be found and changed. If the program stops half way, her tickets contradict each other.' : 'One document is changed, and every ticket leads to the new number.', show(NEW, inside ? nos : [], true), { result: inside ? `${nos.length} writes` : '1 write' })
      const total = inside ? d.reads + c * nos.length : 2 * d.reads + c
      n.step('A whole day', `${d.reads} tickets are shown, and ${c} passengers with ${nos.length} tickets each change their number. ${inside ? `${d.reads} · 1 + ${c} · ${nos.length}` : `${d.reads} · 2 + ${c} · 1`} = ${total}.`, show(NEW, [], false), { result: `${total} reads and writes` })
      return n.done()
    },
  }),
  /** From one point along its lines, one ring further with every step. */
  hops: view<{ start: string; asks: string; nodes: { id: string; name?: string; at: [number, number] }[]; edges: [string, string][] }>({
    make: (d) => {
      const n = db(d.asks)
      const name = (id: string) => d.nodes.find((x) => x.id === id)?.name ?? id
      const next = (xs: string[]) => [...new Set(d.edges.flatMap(([a, b]) => (xs.includes(a) ? [b] : xs.includes(b) ? [a] : [])))]
      const show = (now: string[], old: string[]): AnyPanel[] => [{ id: 'g', kind: 'graph', nodes: d.nodes.map((x) => ({ ...x, tone: now.includes(x.id) ? 'now' : old.includes(x.id) ? 'done' : undefined })), edges: d.edges.map(([a, b]) => ({ a, b, tone: (now.includes(a) && old.includes(b)) || (now.includes(b) && old.includes(a)) ? 'now' : undefined })) }]
      let [seen, front, hop] = [[] as string[], [d.start], 0]
      n.step(`Start at ${name(d.start)}`, 'The lines of a point are stored with it. No table is searched.', show(front, []))
      for (;;) {
        const fresh = next(front).filter((x) => !seen.includes(x) && !front.includes(x))
        if (!fresh.length) break
        seen = [...seen, ...front]
        front = fresh
        hop++
        n.step(`${hop} ${hop === 1 ? 'step' : 'steps'} away`, hop === 1 ? 'Follow each line once. In tables this is one join.' : `From each of them on again. In tables this is one more join, over the whole table of links.`, show(front, seen), { result: front.map(name).join(', ') })
      }
      return n.done()
    },
  }),
  /** Where can I get to? The recursive query round by round, and the walk through a graph. */
  routes: view<{ start: string; only?: boolean }>({
    problems: (d) => (ROUTES[d.start] ? [] : ['no such station']),
    controls: (d) => (d.only ? [] : [{ kind: 'choice', key: 'start', label: 'Start', options: Object.keys(ROUTES).map((k): [string, string] => [k, k]), value: d.start }]),
    goals: (d): Goal[] => (d.only ? [] : [
      { ask: 'Find a start from which ADI is reached on two ways.', why: 'NDLS has a direct train to ADI, and one over MMCT. The query keeps both rows, because each is another way.', solution: { start: 'NDLS' }, met: (i) => i.start === 'NDLS' },
      { ask: 'Find a station that no train leaves.', why: 'BPL stands in the table of stations, but in no row of train. The first round finds nothing, and the query ends.', solution: { start: 'BPL' }, met: (i) => i.start === 'BPL' },
    ]),
    make: (d, input) => {
      const start = d.only ? d.start : (input.start ?? d.start)
      const ways = ROUTES[start]
      const n = db(`Where to from ${start}?`)
      const AT: Record<string, [number, number]> = { NDLS: [1, 0], JP: [0, 1], ADI: [1, 2], MMCT: [2, 1], BPL: [3, 0] }
      const lines = rail('train').rows.map((r) => [String(r.cells[2]), String(r.cells[3])])
      const last = Math.max(...ways.map((w) => w.trains))
      const show = (k: number): AnyPanel[] => {
        const now = ways.filter((w) => w.trains === k)
        const seen = new Set(ways.filter((w) => w.trains <= k).map((w) => w.code))
        const just = (a: string, b: string) => now.some((w) => { const p = w.path.slice(-2); return p[0] === a && p[1] === b })
        return [
          { id: 'g', kind: 'graph', nodes: Object.entries(AT).map(([id, at]) => ({ id, at, tone: now.some((w) => w.code === id) ? 'now' as const : seen.has(id) ? 'done' as const : undefined })), edges: lines.map(([a, b]) => ({ a, b, tone: just(a, b) ? 'now' as const : undefined })) },
          { id: 'r', kind: 'table', beside: true, cols: ['Trains', 'Way'], rows: ways.filter((w) => w.trains <= k).map((w) => ({ id: w.path.join('-'), cells: [`${w.trains}`, w.path.join(' ')], tone: w.trains === k ? 'now' as const : undefined })) },
        ]
      }
      n.step(`Start in ${start}`, 'The first row of the answer: no train, and we are where we are. Each arrow is a train.', show(0), { result: '1 row' })
      for (let k = 1; k <= last; k++) {
        const rows = ways.filter((w) => w.trains === k).length
        n.step(`${k} ${k === 1 ? 'train' : 'trains'}`, k === 1 ? 'The query joins its last rows with the table train. A graph store follows the lines of the point instead.' : `Only the rows of the last round are joined with train once more. A station that is already on the way is not visited again.`, show(k), { result: `${rows} new ${rows === 1 ? 'row' : 'rows'}` })
      }
      n.step('Nothing new', last ? 'The next round finds no row. This ends the query.' : 'No train leaves here, so the first round finds no row. This ends the query.', show(last + 1), { result: `${new Set(ways.map((w) => w.code)).size - 1} of 4 other stations` })
      return n.done()
    },
  }),
  /** Complaints as points: the nearest one, by comparing with all, or by walking through links between near ones. */
  similar: view<{ points: { name: string; at: Point }[]; asks: { name: string; at: Point }[]; entry: number; links: number; ask?: number; way?: 'all' | 'walk'; fixed?: boolean }>({
    controls: (d) => (d.fixed ? [] : [{ kind: 'choice', key: 'q', label: 'New complaint', options: d.asks.map((a, i): [string, string] => [`${i}`, a.name]), value: `${d.ask ?? 0}` }, { kind: 'choice', key: 'way', label: 'Search', options: [['all', 'compare with all'], ['walk', 'walk through links']], value: d.way ?? 'all' }]),
    goals: (d): Goal[] => (d.fixed ? [] : [
      { ask: 'Find a complaint for which the walk ends at the wrong one.', why: 'It stops where no neighbour is nearer, and it has never seen the right one. That is why such an index is called approximate.', solution: { way: 'walk', q: `${d.asks.findIndex((a) => { const ps = d.points.map((p) => p.at); return walk(ps, near(ps, d.links), d.entry, a.at).at(-1)!.at !== nearest(ps, a.at) })}` }, met: (i) => { const ps = d.points.map((p) => p.at); const q = d.asks[Number(i.q)]; return i.way === 'walk' && !!q && walk(ps, near(ps, d.links), d.entry, q.at).at(-1)!.at !== nearest(ps, q.at) } },
    ]),
    make: (d, input) => {
      const q = d.asks[Number(input.q ?? d.ask ?? 0)]
      const all = (input.way ?? d.way ?? 'all') === 'all'
      const ps = d.points.map((p) => p.at)
      const links = near(ps, d.links)
      const right = nearest(ps, q.at)
      const n = db(all ? 'Compare with every one' : 'Walk through the links')
      const dist = (i: number) => far(ps[i], q.at).toFixed(1)
      const show = (o: { ask?: boolean; lit?: number[]; at?: number; path?: number[]; net?: boolean; end?: 'done' | 'bad'; told?: number[] }): AnyPanel[] => [{
        id: 'p', kind: 'plot', square: true, x: { label: 'about money', min: 0, max: 10, ticks: [0, 5, 10] }, y: { label: 'about comfort', min: 0, max: 10, ticks: [0, 5, 10] },
        lines: [...(o.net ? links.flatMap((ls, i) => ls.filter((j) => j > i).map((j) => ({ id: `l${i}-${j}`, points: [ps[i], ps[j]], tone: 'gone' as const }))) : []), ...(o.path && o.path.length > 1 ? [{ id: 'way', points: o.path.map((i) => ps[i]), tone: 'now' as const }] : [])],
        points: [...d.points.map((p, i) => ({ id: `p${i}`, x: p.at[0], y: p.at[1], tone: i === o.at ? (o.end ?? 'now' as const) : o.lit?.includes(i) ? 'seen' as const : undefined })), ...(o.ask ? [{ id: 'q', x: q.at[0], y: q.at[1], label: 'new', tone: 'now' as const }] : [])],
      }, { id: 't', kind: 'table', beside: true, cols: ['Old complaint', 'Distance'], rows: (o.told ?? []).map((i) => ({ id: `t${i}`, cells: [d.points[i].name, dist(i)], tone: i === o.at ? (o.end === 'bad' ? 'bad' as const : 'now' as const) : undefined })) }]
      n.step(`${d.points.length} old complaints`, 'Each is a point. Texts that mean something alike lie near each other, even if they share no word.', show({}))
      n.step(`“${q.name}”`, 'The new text becomes a point in the same way. Which old complaint is nearest? Its answer will probably help here too.', show({ ask: true }))
      if (all) {
        n.step('Measure every distance', `${d.points.length} distances, and the smallest one wins. This is always right. With ten million complaints it is slow.`, show({ ask: true, lit: ps.map((_, i) => i), at: right, end: 'done', told: ps.map((_, i) => i).toSorted((a, b) => far(ps[a], q.at) - far(ps[b], q.at)).slice(0, 3) }), { result: `“${d.points[right].name}” after ${d.points.length} comparisons` })
      } else {
        n.step('Links between near ones', `When a complaint was stored, it was linked with its ${d.links} nearest. This net is the index.`, show({ ask: true, net: true }))
        const steps = walk(ps, links, d.entry, q.at)
        steps.forEach((s, i) => {
          const end = i === steps.length - 1
          const ok = s.at === right
          n.step(end ? 'No neighbour is nearer' : i ? 'On to the nearest one' : 'Start at the entry', end ? (ok ? 'The walk ends here, and it is the right one.' : `The walk ends here. But “${d.points[right].name}” is nearer, and no link led there.`) : 'Its neighbours are compared with the new point. The nearest of them is the next stop.', show({ ask: true, net: true, lit: end && !ok ? [...s.seen, right] : s.seen, at: s.at, path: steps.slice(0, i + 1).map((x) => x.at), told: [...steps.slice(0, i + 1).map((x) => x.at), ...(end && !ok ? [right] : [])], end: end ? (ok ? 'done' : 'bad') : undefined }), { result: end ? `“${d.points[s.at].name}” after ${s.seen.length} comparisons` : `${s.seen.length} compared` })
        })
      }
      return n.done()
    },
  }),
}
