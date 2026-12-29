/* Chapter 1, what a database is for: failures of plain files, the three data models, the three levels, and the way of a query through a DBMS. Guide: docs/ui/database-figures.md. */
import { view, type Views } from '../../compiler/view.ts'
import type { MapLink, MapNode, MapPacket, TablePanel } from '../../network/picture.ts'
import { COLLEGE, table } from '../college.ts'
import { RAILWAY, rail } from '../railway.ts'
import { fileViews } from '../intro/files.ts'
import { db, type AnyPanel, type GraphPanel, type PagesPanel, type Relation, type Tone, type Value } from '../picture.ts'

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
      const rows = ['1', '2', '3']
      const bld = Object.fromEntries(COLLEGE.department.rows.map((r) => [String(r[0]), String(r[2])]))
      const S = COLLEGE.student.rows.filter((r) => rows.includes(String(r[0])))
      const V = (t?: Tone, now?: string): Relation => ({ id: 'view', name: 'External: a view for the gate', tone: t, cols: ['name', 'building'], rows: S.map((r) => ({ id: String(r[0]), cells: [r[1], bld[String(r[2])]], tone: now === String(r[0]) ? 'now' : undefined })) })
      const C = (now?: string): Relation[] => [{ ...table('student', { cols: ['roll', 'name', 'dept_id', 'cgpa'], rows, tones: now ? { [now]: 'now' } : {} }), name: 'Conceptual: student' }, table('department', { cols: ['dept_id', 'building'], rows: ['CS', 'EE'], tones: now ? { EE: 'now' } : {} })]
      const P = (now?: boolean): PagesPanel => ({ id: 'pages', kind: 'pages', size: 2, places: [{ id: 'disk', name: 'Internal: blocks on the disk', pages: [{ id: 'b0', name: 'Block 0', cells: [{ id: 'a', v: 1 }, { id: 'b', v: 2 }] }, { id: 'b1', name: 'Block 1', cells: [{ id: 'a', v: 3, tone: now ? 'now' : undefined }, { id: 'b', v: 4 }], tone: now ? 'now' : undefined }] }] })
      const show = (v: Relation, c: Relation[], p: PagesPanel): AnyPanel[] => [{ id: 'rows', kind: 'relations', tables: [v, ...c] }, p]
      n.step('The guard sees two columns', 'Name and building, nothing about marks. This picture for one kind of user is the external level.', show(V('now'), C(), P()))
      n.step('Where is Nisha’s building?', 'The guard asks the view. The view holds no rows of its own: it is only a rule how to make them.', show(V('now', '3'), C(), P()))
      n.step('The view becomes tables', 'The first mapping turns the question into one about student and department. This is the conceptual level: all data, no storage.', show(V(), C('3'), P()))
      n.step('The tables become blocks', 'The second mapping knows that row 3 lies in block 1. Files, blocks and indexes are the internal level.', show(V(), C(), P(true)))
      n.step('And up again', 'The row goes up, becomes a row of the view, and the guard reads Block B. No table and no block was ever visible at the gate.', show(V('now', '3'), C(), P()), { result: 'Nisha, Block B' })
      return n.done()
    },
  }),

  /** A change on one level: which mapping is rewritten, and what stays as it was. */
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
