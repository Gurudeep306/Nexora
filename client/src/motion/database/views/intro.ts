/* Chapter 1, what a database is for: failures of plain files, the three data models, the three levels, and the way of a query through a DBMS. Guide: docs/ui/database-figures.md. */
import { view, type Views } from '../../compiler/view.ts'
import type { MapLink, MapNode, MapPacket, TablePanel } from '../../network/picture.ts'
import { COLLEGE, table } from '../college.ts'
import { rail, RAILWAY } from '../railway.ts'
import { fileViews } from '../intro/files.ts'
import { db, type AnyPanel, type GraphPanel, type Relation, type Tone, type Value } from '../picture.ts'

const list = (a: string[]) => (a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a.at(-1)}` : (a[0] ?? ''))

/* ---------------------------------------------------- the three models */

const PICKED = ['1', '2', '3']
const TRAINS = ['29101', '29205']
const people = RAILWAY.passenger.rows.filter((r) => PICKED.includes(String(r[0]))).map((r) => ({ id: String(r[0]), name: String(r[1]).split(' ')[0] }))
const taken = RAILWAY.booking.rows.filter((r) => PICKED.includes(String(r[1])) && TRAINS.includes(String(r[2]))).map((r) => ({ pnr: String(r[0]), s: String(r[1]), c: String(r[2]) }))
const trains = [...new Set(taken.map((t) => t.c))].sort()

/* -------------------------------------------- tables written in the data */

/** `now`, `bad`, `seen` and `gone` name rows ("Asha") or cells ("Asha.city"). */
interface Sheet { name: string; /** The same table under a new name keeps its place. */ id?: string; cols: string[]; rows: Value[][]; ids?: string[]; tone?: Tone; now?: string[]; bad?: string[]; seen?: string[]; gone?: string[]; done?: string[] }
interface Shown { title: string; why: string; result?: string; tables: Sheet[]; arrows?: [string, string][] }
const rowId = (t: Sheet, r: Value[], i: number) => t.ids?.[i] ?? String(r[0])
const marks = (t: Sheet): [string, Tone][] => (['now', 'bad', 'seen', 'gone', 'done'] as const).flatMap((k) => (t[k] ?? []).map((at): [string, Tone] => [at, k]))

/* ------------------------------------------------------ the three levels */

const LEVELS = ['External', 'Conceptual', 'Internal'] as const
interface Shift { name: string; /** 0 external, 1 conceptual, 2 internal: where the change is made. */ level: 0 | 1 | 2; before: string; after: string; map: string; still: string; breaks?: string }

/** The conductor's list of train 29101 on 15 January: the same three rows of facts on every level. */
const SEATED = RAILWAY.booking.rows.filter((r) => r[2] === 29101 && r[3] === '15 Jan' && r[4])
const PNRS = SEATED.map((r) => String(r[0]))
const RIDERS = SEATED.map((r) => RAILWAY.passenger.rows.find((p) => p[0] === r[1])!)
interface Lit { view?: string; map1?: boolean; map2?: boolean; rows?: string; block?: string; cell?: string; /** The phone is gone. */ lost?: boolean }
interface Stand { tables: (lit: Lit) => Relation[]; map1: string; map2: string; blocks: string[][]; index?: boolean; lit?: Lit; /** This mapping no longer fits what is below it. */ stale?: 1 | 2 }
const riders = (cols: string[], name = 'passenger', id = name) => (lit: Lit): Relation => {
  const now = lit.rows && String(RIDERS[PNRS.indexOf(lit.rows)][0])
  return { ...rail('passenger', { cols, rows: RIDERS.map((r) => String(r[0])), tones: now ? { [now]: 'now' } : {} }), id, name }
}
const seats = (lit: Lit) => rail('booking', { cols: ['pnr', 'pid', 'seat_no'], rows: PNRS, tones: lit.rows ? { [lit.rows]: 'now' } : {} })
const START: Stand = {
  tables: (lit) => [seats(lit), riders(['pid', 'name', 'phone'])(lit)],
  map1: 'booking, passenger by pid', map2: 'in block 1', blocks: [['4101', '4102'], ['4103', '4104']],
}
function levels(s: Stand): AnyPanel[] {
  const lit = s.lit ?? {}
  const list: Relation = {
    id: 'list', name: 'External: list', cols: ['seat_no', 'name', 'phone'],
    rows: SEATED.map((r, i) => ({ id: String(r[0]), cells: [r[4], RIDERS[i][1], lit.lost ? '?' : RIDERS[i][2]], tone: lit.view === '*' || lit.view === String(r[0]) ? 'now' as const : undefined, tones: lit.lost ? [undefined, undefined, 'bad' as const] : undefined })),
  }
  const map = (id: string, a: string, b: string, now?: boolean, bad?: boolean) => ({ id, cells: [a, b], tone: bad ? 'bad' as const : now ? 'now' as const : undefined })
  const [first, ...rest] = s.tables(lit)
  return [
    { id: 'tables', kind: 'relations', tables: [list, { ...first, name: 'Conceptual: booking' }, ...rest] },
    { id: 'maps', kind: 'table', cols: ['Mapping', 'Its rule'], rows: [
      map('map1', '1: list', s.stale === 1 ? 'no longer fits' : lit.lost ? 'no phone to take' : s.map1, lit.map1, s.stale === 1 || lit.lost),
      map('map2', '2: row 4104', s.stale === 2 ? 'no longer fits' : s.map2, lit.map2, s.stale === 2),
    ] },
    { id: 'pages', kind: 'pages', size: 2, places: [
      { id: 'disk', name: 'Internal: the file of booking', pages: [...(s.index ? [{ id: 'ix', name: 'Index', tone: lit.block === 'ix' ? 'now' as const : undefined, cells: [{ id: 'a', v: '4101' }, { id: 'b', v: '4103' }] }] : []), ...s.blocks.map((b, i) => ({ id: `b${i}`, name: `Block ${i}`, tone: lit.block === `b${i}` || lit.block === '*' ? 'now' as const : undefined, cells: b.map((v, k) => ({ id: 'ab'[k], v, tone: lit.cell === v ? 'now' as const : undefined })) }))] },
    ] },
  ]
}
interface Change { id: string; name: string; title: string; did: string; map: string; still: string; inner?: boolean; lost?: boolean; after: Partial<Stand>; lit: Lit }
const CHANGES: Change[] = [
  { id: 'index', name: 'add an index', title: 'An index is built', did: 'A small extra structure says which block starts with which pnr. It is a change on the internal level.', inner: true, map: 'It now says: look into the index first, then read one block.', still: 'No table has changed, so nobody above notices. Only the speed is new.', after: { index: true, map2: 'ask the index, block 1' }, lit: { block: 'ix' } },
  { id: 'order', name: 'reorder the file', title: 'The file is stored in a new order', did: 'The newest bookings now come first. Every row lies at another place: the internal level has changed.', inner: true, map: 'It is told the new place of each row.', still: 'A table has no order, so table, view and program are the same as before.', after: { blocks: [['4104', '4103'], ['4102', '4101']], map2: 'in block 0' }, lit: { block: '*' } },
  { id: 'split', name: 'split a table', title: 'passenger is split in two', did: 'The phones move to a table of their own. This is a change on the conceptual level.', map: 'The rule now joins three tables. All facts are still there, so it can build the old rows.', still: 'The conductor’s program reads the view and notices nothing.', after: { tables: (l) => [seats(l), riders(['pid', 'name'])(l), riders(['pid', 'phone'], 'contact')(l)], map1: 'booking, passenger, contact' }, lit: { } },
  { id: 'drop', name: 'delete a column', title: 'The column phone is deleted', did: 'The office wants no phone numbers any more. This is a change on the conceptual level, too.', map: 'The phones are stored nowhere, so no rewritten rule can show them. Each program that prints them has to change.', still: '', lost: true, after: { tables: (l) => [seats(l), riders(['pid', 'name'])(l)] }, lit: {} },
]

/* ------------------------------------------------------ inside a DBMS */

const PARTS: MapNode[] = [
  { id: 'user', part: 'person', name: 'You', at: [0, 1] },
  { id: 'parser', part: 'file', name: 'Parser', at: [1, 1] },
  { id: 'catalog', part: 'file', name: 'Catalog', at: [1, 0] },
  { id: 'opt', part: 'host', name: 'Optimiser', at: [2, 1] },
  { id: 'exec', part: 'server', name: 'Executor', at: [3, 1] },
  { id: 'locks', part: 'gate', name: 'Locks', at: [3, 0] },
  { id: 'log', part: 'file', name: 'Log', at: [4, 0] },
  { id: 'buffer', part: 'host', name: 'Buffer', at: [4, 1] },
  { id: 'disk', part: 'database', name: 'Disk', at: [5, 1] },
]
const WIRES: MapLink[] = [
  { a: 'user', b: 'parser' }, { a: 'parser', b: 'catalog' }, { a: 'parser', b: 'opt' }, { a: 'opt', b: 'exec' },
  { a: 'exec', b: 'locks' }, { a: 'exec', b: 'buffer' }, { a: 'buffer', b: 'log' }, { a: 'buffer', b: 'disk' },
]
interface Stop { at: string; title: string; why: string; carry: string; notes?: Record<string, string>; via?: string[]; result?: string }

export const views: Views = {
  ...fileViews,

  /** Small tables that change from step to step, written out in the figure's data. A row is known by its first value, or by `id`. */
  rows: view<{ steps: Shown[] }>({
    problems: (d) => d.steps.flatMap((s) => s.tables.flatMap((t) => marks(t).filter(([at]) => !t.rows.some((r, i) => at.split('.')[0] === rowId(t, r, i)) || (at.includes('.') && !t.cols.includes(at.split('.')[1]))).map(([at]) => `“${s.title}”: ${t.name} has no ${at}`))),
    make: (d) => {
      const n = db('Tables that change')
      for (const s of d.steps) {
        const tables = s.tables.map((t): Relation => {
          const tone = new Map(marks(t))
          return {
            id: t.id ?? t.name, name: t.name, cols: t.cols, tone: t.tone,
            rows: t.rows.map((cells, i) => { const id = rowId(t, cells, i); return { id, cells, tone: tone.get(id), tones: t.cols.map((c) => tone.get(`${id}.${c}`)) } }),
          }
        })
        n.step(s.title, s.why, [{ id: 'rows', kind: 'relations', tables, arrows: s.arrows?.map(([from, to]) => ({ id: `${from}>${to}`, from, to, tone: 'now' as const })) }], { result: s.result })
      }
      return n.done()
    },
  }),

  /** The same facts as a tree, as a network and as tables, with one question asked of each. */
  models: view({
    controls: () => [
      { kind: 'choice', key: 'model', label: 'Data model', options: [['tree', 'Hierarchical'], ['net', 'Network'], ['rel', 'Relational']] },
      { kind: 'choice', key: 'ask', label: 'Question', options: [['s', 'Which trains did Asha book?'], ['c', 'Who booked 29101?']] },
    ],
    make: (_, input) => {
      const model = input.model ?? 'tree'
      const down = (input.ask ?? 's') === 's'
      const n = db('Three ways to store the same facts')
      const name = (s: string) => people.find((p) => p.id === s)!.name
      const who = people[0]
      const hit = taken.filter((t) => (down ? t.s === who.id : t.c === '29101'))
      const answer = list(hit.map((t) => (down ? t.c : name(t.s))))
      const q = down ? `Which trains did ${who.name} book?` : 'Who booked 29101?'
      if (model === 'rel') {
        const show = (tones: Record<string, Tone> = {}, own?: [string, Tone]): AnyPanel[] => [{ id: 'rows', kind: 'relations', tables: [
          rail('passenger', { cols: ['pid', 'name'], rows: PICKED, tones: own && down ? { [own[0]]: own[1] } : down ? {} : Object.fromEntries(Object.entries(tones).map(([k, v]) => [taken.find((t) => t.pnr === k)!.s, v])) }),
          rail('booking', { cols: ['pnr', 'pid', 'train_no'], rows: taken.map((t) => t.pnr), tones }),
          rail('train', { cols: ['train_no', 'name'], rows: trains, tones: own && !down ? { [own[0]]: own[1] } : down ? Object.fromEntries(Object.entries(tones).map(([k, v]) => [taken.find((t) => t.pnr === k)!.c, v])) : {} }),
        ] }]
        n.step('Three tables', 'No arrows at all. A row of booking holds two numbers, and the same numbers stand in the other tables.', show(), { result: 'each fact once' })
        n.step(q, `Find ${down ? who.name : '29101'}. The key is ${down ? who.id : '29101'}.`, show({}, [down ? who.id : '29101', 'now']))
        n.step('Look for equal values', `The rows of booking with ${down ? `pid ${who.id}` : 'train_no 29101'}. Their other number leads to the other table.`, show(Object.fromEntries(hit.map((t) => [t.pnr, 'now'])), [down ? who.id : '29101', 'seen']), { result: answer })
        n.step('Any question works this way', 'You say what you want, by values. No path was planned for it, and the other direction is just as short.', show())
        return n.done()
      }
      const net = model === 'net'
      // The tree has the passengers on top, so a train stands once under each of its passengers.
      const rows = net ? trains.map((c, i) => ({ id: c, at: [1.5 + i, 1] as [number, number] })) : taken.map((t, i) => ({ id: `${t.s}-${t.c}`, at: [i, 1] as [number, number] }))
      const top = (s: string): [number, number] => { const mine = taken.flatMap((t, i) => (t.s === s ? [i] : [])); return [net ? people.findIndex((p) => p.id === s) + 1 : mine.reduce((a, b) => a + b, 0) / mine.length, 0] }
      const show = (now: string[] = [], past: string[] = [], found: string[] = []): AnyPanel[] => {
        const tone = (x: string): Tone | undefined => (now.includes(x) ? 'now' : found.includes(x) ? 'done' : past.includes(x) ? 'seen' : undefined)
        const g: GraphPanel = { id: 'g', kind: 'graph', nodes: [...people.map((p) => ({ id: p.id, name: p.name, at: top(p.id), tone: tone(p.id) })), ...rows.map((r) => ({ id: r.id, name: net ? r.id : r.id.split('-')[1], at: r.at, tone: tone(r.id) }))], edges: taken.map((t) => ({ a: t.s, b: net ? t.c : `${t.s}-${t.c}`, tone: undefined })) }
        return [g]
      }
      const copies = taken.length - trains.length
      n.step(net ? 'Records with links' : 'A tree of records', net ? 'Each record stands once. A record may hang under several owners, so 29101 has two.' : 'The passenger is the parent, the trains hang below. A child has one parent only, so each train is written once for every passenger.', show(), { result: net ? 'each record once' : `${copies} copies` })
      n.step(q, down ? `Start at ${who.name} and follow the links down. This is the way the data was built for.` : net ? 'Start at 29101 and follow its links back to the owners.' : 'The question runs against the tree. There is no way from a train up to all its passengers, so every passenger is visited.', show(down ? [who.id] : net ? ['29101'] : [people[0].id]))
      if (down) n.step('One look at the children', 'Few steps, no search.', show([], [who.id], hit.map((t) => (net ? t.c : `${t.s}-${t.c}`))), { result: answer })
      else if (net) n.step('Along the links', 'The program must know these links by name. When the links change, the program changes.', show([], ['29101'], hit.map((t) => t.s)), { result: answer })
      else people.slice(0).forEach((p, i) => { const mine = taken.filter((t) => t.s === p.id); n.step(`${p.name}: ${mine.some((t) => t.c === '29101') ? 'yes' : 'no'}`, `Read all children of ${p.name} and compare.`, show([p.id], people.slice(0, i).map((x) => x.id), hit.filter((t) => Number(t.s) <= i + 1).map((t) => `${t.s}-${t.c}`)), { result: `${i + 1} of ${people.length} passengers read` }) })
      n.step(net ? 'The price of links' : 'The price of a tree', net ? 'A program walks from record to record. For a new kind of question a programmer has to write a new walk.' : 'One direction is short, the other reads everything. And each copy of a train can be wrong.', show())
      return n.done()
    },
  }),

  /** A question sinks from the view through the tables to the pages, and the answer rises. */
  sink: view({
    make: () => {
      const n = db('One question on three levels')
      const show = (o: Lit = {}) => levels({ ...START, lit: o })
      n.step('What the conductor sees', 'Seat, name and phone for train 29101 on 15 January. No payments, no other trains. This picture for one group of users is the external level.', show({ view: '*' }))
      n.step('Who sits in C1-13?', 'The conductor asks the view. The view holds no rows of its own: it is a rule how to make them.', show({ view: '4104' }))
      n.step('The view becomes tables', 'Mapping 1: take the seat from booking, then find name and phone by pid. This is the conceptual level: all data, no storage.', show({ map1: true, rows: '4104' }))
      n.step('The tables become blocks', 'Mapping 2 knows that booking 4104 lies in block 1. Files, blocks and indexes are the internal level.', show({ map2: true, block: 'b1', cell: '4104' }))
      n.step('And up again', 'The rows go up and become one row of the list. The conductor never saw a table or a block.', show({ view: '4104' }), { result: 'C1-13: Ravi Kumar' })
      return n.done()
    },
  }),
  /** A change on one level, with the real rows on all three: what is rewritten, and does the list of the conductor stay the same? */
  change: view<{ goals?: { ask: string; wants: 'both' | 'break'; why: string }[] }>({
    controls: () => [{ kind: 'choice', key: 'what', label: 'Friday evening, you …', options: CHANGES.map((c): [string, string] => [c.id, c.name]) }],
    goals: (d) => (d.goals ?? []).map((g) => ({ ask: g.ask, why: g.why, solution: { what: g.wants === 'both' ? 'split' : 'drop' }, met: (input: Record<string, string>) => input.what === (g.wants === 'both' ? 'split' : 'drop') })),
    make: (_, input) => {
      const c = CHANGES.find((x) => x.id === input.what) ?? CHANGES[0]
      const n = db(c.name)
      const after: Stand = { ...START, ...c.after }
      n.step('Friday evening', 'The list of the conductor, the tables behind it, and the blocks behind the tables.', levels(START))
      n.step(c.title, c.did, levels({ ...START, tables: after.tables, blocks: after.blocks, index: after.index, lit: c.lit, stale: c.inner ? 2 : 1 }))
      if (c.lost) n.step('No rule can bring it back', c.map, levels({ ...after, lit: { lost: true, map1: true } }), { result: 'the program must change' })
      else {
        n.step(`Mapping ${c.inner ? 2 : 1} is rewritten`, c.map, levels({ ...after, lit: { [c.inner ? 'map2' : 'map1']: true } }))
        n.step('Monday: the same list', c.still, levels({ ...after, lit: { view: '*' } }), { result: c.inner ? 'physical data independence' : 'logical data independence' })
      }
      return n.done()
    },
  }),
  shift: view<{ shifts: Shift[] }>({
    controls: (d) => [{ kind: 'choice', key: 'what', label: 'Change', options: d.shifts.map((s): [string, string] => [s.name, s.name]) }],
    make: (d, input) => {
      const s = d.shifts.find((x) => x.name === input.what) ?? d.shifts[0]
      const n = db(s.name)
      const at = (now: number, tone: Tone = 'now', words: Record<number, string> = {}): TablePanel => ({
        id: 'levels', kind: 'table', cols: ['Layer', 'What is there'],
        rows: [['Programs', 'as written'], ['External level', 'the views'], ['Mapping 1', 'view to tables'], ['Conceptual level', 'the tables'], ['Mapping 2', 'tables to files'], ['Internal level', 'files, indexes']].map(([a, b], i) => ({ id: `l${i}`, cells: [a, words[i] ?? b], tone: i === now ? tone : words[i] ? 'done' : undefined })),
      })
      const row = [1, 3, 5][s.level]
      const map = s.level === 2 ? 4 : 2
      n.step('Before the change', 'Six layers. Each knows only the one below it.', [at(-1, 'now', { [row]: s.before })])
      n.step(s.name, `The change is made on the ${LEVELS[s.level].toLowerCase()} level.`, [at(row, 'now', { [row]: s.after })])
      if (s.breaks) n.step('No mapping can hide it', s.breaks, [at(0, 'bad', { [row]: s.after, 0: 'must be rewritten' })], { result: 'programs change' })
      else {
        n.step(`Mapping ${s.level === 2 ? 2 : 1} is rewritten`, s.map, [at(map, 'now', { [row]: s.after, [map]: 'new' })])
        n.step('Above it nothing moves', s.still, [at(-1, 'now', { [row]: s.after, [map]: 'new' })], { result: s.level === 2 ? 'physical data independence' : 'logical data independence' })
      }
      return n.done()
    },
  }),

  /** One order from the keyboard to the disk and back, on the map of a DBMS. */
  journey: view<{ trips: { name: string; stops: Stop[] }[] }>({
    problems: (d) => d.trips.flatMap((t) => t.stops.filter((s) => !PARTS.some((p) => p.id === s.at)).map((s) => `there is no part “${s.at}”`)),
    controls: (d) => (d.trips.length > 1 ? [{ kind: 'choice', key: 'trip', label: 'Follow', options: d.trips.map((t): [string, string] => [t.name, t.name]) }] : []),
    make: (d, input) => {
      const t = d.trips.find((x) => x.name === input.trip) ?? d.trips[0]
      const n = db(t.name)
      let notes: Record<string, string> = {}
      for (const s of t.stops) {
        notes = { ...notes, ...s.notes }
        const p: MapPacket = { id: 'order', at: s.at, via: s.via, name: s.carry, tone: 'now' }
        n.step(s.title, s.why, [{ id: 'map', kind: 'map', nodes: PARTS.map((m) => ({ ...m, tone: m.id === s.at ? 'now' : undefined, note: notes[m.id] || undefined })), links: WIRES, packets: [p] }], { result: s.result })
      }
      return n.done()
    },
  }),

  /** Statements fall into the machine: which of its three stores changes? */
  kinds: view<{ orders: { text: string; kind: 'DDL' | 'DML' | 'DCL' | 'query'; where: 'catalog' | 'data' | 'rights' | 'nothing'; why: string }[] }>({
    make: (d) => {
      const n = db('What does the order change?')
      const at = (k: number): AnyPanel[] => [{ id: 't', kind: 'table', cols: ['Order', 'Kind', 'Changes'], rows: d.orders.map((o, i) => ({ id: `o${i}`, cells: [o.text, i < k ? (o.kind === 'query' ? 'DML (query)' : o.kind) : '?', i < k ? o.where : '?'], tone: i === k - 1 ? 'now' : undefined })) }]
      n.step('Orders at the door', 'Ask of each one: what is different in the database afterwards?', at(0))
      d.orders.forEach((o, i) => n.step(o.kind === 'query' ? 'A question changes nothing' : `${o.kind}: the ${o.where} ${o.where === 'data' || o.where === 'rights' ? 'change' : 'changes'}`, o.why, at(i + 1)))
      return n.done()
    },
  }),

  /** A task for any lesson: put each thing where it belongs. A wrong answer is told why. */
  sort: view<{ ask: string; clue?: string; options: string[]; items: { name: string; is: string; why: string }[] }>({
    problems: (d) => d.items.filter((i) => !d.options.includes(i.is)).map((i) => `“${i.is}” is not one of the options`),
    task: (d) => ({
      ask: d.ask, clue: d.clue,
      gaps: d.items.map((x, i) => ({ key: `g${i}`, label: x.name, options: d.options })),
      answer: Object.fromEntries(d.items.map((x, i) => [`g${i}`, x.is])),
      check: (g) => {
        const no = d.items.find((x, i) => g[`g${i}`] !== x.is)
        return no ? { ok: false, say: `Look again at “${no.name}”: ${no.why}` } : { ok: true, say: d.items.length > 3 ? 'All in their place.' : d.items.map((x) => x.why).join(' ') }
      },
    }),
  }),
}
