/* Schedules with values: what each transaction knows, rows that come into a condition, the life of a transaction. Sessions with SQL are in sessions.ts. */
import { view, type Views } from '../../compiler/view.ts'
import { db, type AnyPanel, type Tone } from '../picture.ts'
import { rail } from '../railway.ts'
import { isSerial, transactions } from '../rules/schedule.ts'
import { run, script, serialEnds, type After, type Move, type Store } from '../rules/run.ts'
import { columns, numbers, order, table } from './words.ts'

interface Told {
  start: Store
  /** One or more schedules with values; the reader picks one. */
  runs: { name: string; script: string; /** Its own values at the start. */ start?: Store }[]
  /** A row for the sum of all items. */
  sum?: boolean
  /** Do not name the trouble on the way: only the values count here. */
  quiet?: boolean
  /** What the program is, in a few words, for the first step. */
  about: string
}

export const same = (a: Store, b: Store) => Object.keys(a).every((x) => a[x] === b[x])
export const list = (s: Store) => Object.entries(s).map(([x, v]) => `${x} = ${v}`).join(', ')
const total = (s: Store) => Object.values(s).reduce((a, b) => a + b, 0)

/** The words of one step: what happened, and why it matters. */
export function tell(moves: Move[], i: number, now: After, was: Store): [string, string] {
  const m = moves[i]
  if (m.act === 'c') return [`${m.t} commits`, `${m.t} is finished. From now on its changes count, whatever happens next.`]
  if (m.act === 'a') return [`${m.t} aborts`, `Everything ${m.t} wrote is taken back: each item gets the value it had before ${m.t} wrote it.`]
  const by = now.trouble && moves[now.trouble.by]
  if (m.act === 'r') {
    if (now.trouble?.kind === 'dirty read') return [`${m.t} reads ${m.item} = ${now.value}: a dirty read`, `${by!.t} wrote this value and has not committed. If ${by!.t} is taken back, ${m.t} has worked with a value that never counted.`]
    if (now.trouble) return [`${m.t} reads ${m.item} again: ${now.value}`, `An unrepeatable read. ${m.t} did nothing in between, but ${by!.t} changed ${m.item}, so the same question got two answers.`]
    return [`${m.t} reads ${m.item} = ${now.value}`, `${m.t} copies the value into its own memory and works with the copy from now on.`]
  }
  const how = /^[\d.]+$/.test(m.expr ?? '') ? `${m.t} sets ${m.item} to ${now.value} without asking what stands there.` : m.expr ? `${m.t} works out ${m.expr.replaceAll('-', '−').replaceAll('*', '×')} from its own copy: ${now.value}.` : `${m.t} writes its own copy.`
  if (now.trouble) return [`${m.t} writes ${m.item} = ${now.value}: a lost update`, `${how} It never saw the ${was[m.item!]} that ${by!.t} wrote, and writes over it.`]
  return [`${m.t} writes ${m.item} = ${now.value}`, `${how} In the database it replaces ${was[m.item!]}.`]
}

const WAYS = {
  good: ['Active', 'Partially committed', 'Committed'],
  stop: ['Active', 'Failed', 'Aborted'],
  late: ['Active', 'Partially committed', 'Failed', 'Aborted'],
} as const
const SAID: Record<string, string> = {
  Active: 'The transaction runs its reads and writes. It can still go either way.',
  'Partially committed': 'The last step has run, but its changes may be only in memory. It is not safe yet.',
  Committed: 'The commit record is on the disk. This is the point of no return: a committed transaction can never be aborted.',
  Failed: 'It cannot go on: a rule was broken, the user cancelled, a deadlock was found, or the system stopped.',
  Aborted: 'All its changes have been taken back. The database looks as if it had never run. Now it may be started again, or given up.',
}

export const money: Views = {
  /** A schedule with values, step by step, and at the end the comparison with every serial run. */
  run: view<Told>({
    problems: (d) => d.runs.flatMap((r) => (script(r.script).length > 12 ? [`${r.name}: at most 12 steps`] : [])),
    controls: (d) => (d.runs.length > 1 ? [{ kind: 'choice', key: 'run', label: 'Schedule', options: d.runs.map((r, i): [string, string] => [String(i), r.name]) }] : []),
    make: (d, input) => {
      const { script: text, name, start = d.start } = d.runs[Number(input.run ?? 0)]
      const moves = script(text)
      const ts = transactions(moves)
      const states = run(moves, start).map((x) => (d.quiet ? { ...x, trouble: undefined } : x))
      const items = Object.keys(start)
      const n = db(name)
      const at = (i: number, seen?: number): AnyPanel[] => {
        const store = i < 0 ? start : states[i].store
        const known = i < 0 ? {} : states[i].known
        const m = moves[i]
        const bad = !!states[i]?.trouble
        const tone: Tone = bad ? 'bad' : 'now'
        const rows = items.map((x) => ({
          id: x, cells: [x, numbers(store[x]), ...ts.map((t) => (known[t]?.[x] === undefined ? '' : numbers(known[t][x])))],
          tones: [undefined, m?.act === 'w' && m.item === x ? tone : undefined, ...ts.map((t) => (m?.act === 'r' && m.t === t && m.item === x ? tone : undefined))],
        }))
        if (d.sum) rows.push({ id: 'sum', cells: ['Sum', numbers(total(store)), ...ts.map(() => '')], tones: [] })
        return [columns(moves, { tones: new Map([...(i >= 0 && i < moves.length ? [[i, tone] as const] : []), ...(seen !== undefined ? [[seen, 'seen'] as const] : [])]), until: i }, ts), table('v', ['', 'Database', ...ts.map((t) => `${t} has`)], rows)]
      }
      n.step('Before the first step', d.about, at(-1), { result: list(start) })
      moves.forEach((_, i) => {
        const [title, why] = tell(moves, i, states[i], i ? states[i - 1].store : start)
        n.step(title, why, at(i, states[i].trouble?.by))
      })
      const end = states.at(-1)!.store
      const ends = serialEnds(moves, start)
      const good = ends.filter((e) => same(e.store, end))
      const trouble = states.find((s) => s.trouble)?.trouble
      const panel: AnyPanel[] = [at(moves.length - 1).map((p) => (p.kind === 'schedule' ? { ...p, ops: p.ops.map((o) => ({ ...o, tone: undefined })) } : p))[0], table('v', ['', ...items], [
        { id: 'end', cells: ['Here', ...items.map((x) => numbers(end[x]))], tone: good.length ? 'done' : 'bad' },
        ...ends.map((e, i) => ({ id: `o${i}`, cells: [order(e.order), ...items.map((x) => numbers(e.store[x]))], tone: same(e.store, end) ? 'done' as const : undefined })),
      ])]
      if (ts.length < 2) n.step(moves.at(-1)!.act !== 'a' ? `${ts[0]} is done` : `${ts[0]} has left no trace`, moves.at(-1)!.act !== 'a' ? 'It ran alone, from its first step to its last. That is how its programmer imagined it.' : 'All values are back where they were. It is as if it had never started.', at(moves.length - 1), { result: d.sum ? `sum ${total(end)}` : list(end) })
      else if (ends.length < 2) n.step(good.length ? 'As if only the other one had run' : `Not what ${ends[0].order[0]} alone would leave`, good.length ? `The aborted transaction has left no trace in the database.${trouble ? ' But the other one has seen its value, and may have told somebody.' : ''}` : `Alone, ${ends[0].order[0]} would have left ${list(ends[0].store)}. An aborted transaction must leave no trace, and here it did.`, panel, { result: list(end) })
      else if (!good.length) n.step('No serial order gives this', `One after the other they would have left other values. So this run is wrong${trouble?.kind === 'lost update' ? ', and one update is lost' : ''}.`, panel, { result: list(end) })
      else n.step(isSerial(moves.filter((m) => m.act !== 'c')) ? 'One after the other' : 'The same as a serial run', `The values are those of ${good.map((e) => order(e.order)).join(' and of ')}.${trouble ? ` The end is right, but there was ${trouble.kind === 'unrepeatable read' ? 'an' : 'a'} ${trouble.kind} on the way.` : ' That is what “right” means here.'}`, panel, { result: list(end) })
      return n.done()
    },
  }),
  /** What is wrong with this run? The answer is worked out from the values. */
  spot: view<{ start: Store; script: string; ask: string }>({
    task: (d) => {
      const moves = script(d.script)
      const found = new Set(run(moves, d.start).flatMap((s) => (s.trouble ? [s.trouble.kind] : [])))
      if (found.size > 1) throw new Error('This run has more than one kind of trouble')
      const right = [...found][0] ?? 'nothing is wrong'
      return {
        ask: d.ask, lines: d.script.split(';').map((s) => s.trim()), clue: 'For every read, ask who wrote the value and whether they have committed. For every write, ask whether the value it is worked out from is still the newest.',
        gaps: [{ key: 'k', label: 'It is', options: ['dirty read', 'lost update', 'unrepeatable read', 'nothing is wrong'] }],
        answer: { k: right },
        check: (g) => (g.k === right ? { ok: true, say: `Yes: ${right}.` } : { ok: false, say: 'Not yet. Follow the values.', show: money.run.make!({ start: d.start, about: 'Watch which value each one works with.', runs: [{ name: 'Step by step', script: d.script }] }, {}) }),
      }
    },
  }),
  /** Why transactions are mixed at all: while one waits for the disk, another one can compute. */
  overlap: view<{ n: number; cpu: number; disk: number }>({
    controls: (d) => [{ kind: 'number', key: 'n', label: 'Transactions', min: 2, max: 5, value: d.n }],
    make: (d, input) => {
      const k = Number(input.n ?? d.n)
      const one = d.cpu + d.disk
      const serialEnd = k * one
      // One processor: the next one computes as soon as it is free. The disk serves several at once.
      const mixedEnd = k * d.cpu + d.disk
      const rows = Array.from({ length: k }, (_, i) => ({ id: `T${i + 1}`, name: `T${i + 1}` }))
      const bars = (mixed: boolean) => rows.flatMap((r, i) => { const at = mixed ? i * d.cpu : i * one; return [{ id: `${r.id}c`, row: r.id, from: at, to: at + d.cpu, name: 'CPU', short: '', tone: 'now' as const }, { id: `${r.id}d`, row: r.id, from: at + d.cpu, to: at + one, name: 'waits for the disk', short: 'disk', tone: 'seen' as const }] })
      const n = db('One after the other, or mixed')
      const at = (mixed: boolean): AnyPanel[] => [{ id: 'l', kind: 'lanes', rows, bars: bars(mixed), span: serialEnd, unit: 'ms' }]
      n.step('One after the other', `Each transaction computes for ${d.cpu} ms and waits ${d.disk} ms for the disk. While it waits, the processor has nothing to do.`, at(false), { result: `${k} × ${one} = ${serialEnd} ms` })
      n.step('Mixed', 'While T1 waits, T2 computes. Nobody computes faster, but the waiting overlaps.', at(true), { result: `${mixedEnd} ms` })
      n.step(`${serialEnd} ms or ${mixedEnd} ms`, `The more of them wait, the more is saved. So a database mixes transactions, and must take care that the result stays right.`, [...at(true), { id: 'f', kind: 'formula', lines: [{ id: 'a', tex: `${k} \\cdot (${d.cpu} + ${d.disk}) = ${serialEnd}` }, { id: 'b', tex: `${k} \\cdot ${d.cpu} + ${d.disk} = \\now{${mixedEnd}}` }] }])
      return n.done()
    },
  }),
  /** A row comes into a condition between two looks: the phantom. */
  phantom: view<{ train: number; day: string; pnr: number; pid: number }>({
    make: (d) => {
      const n = db('The same question twice')
      const base = rail('booking', { cols: ['pnr', 'pid', 'status'], rows: (r) => r.train_no === d.train && r.day === d.day })
      const who = String(rail('passenger', { cols: ['name'], rows: [String(d.pid)] }).rows[0].cells[0]).split(' ')[0]
      const count = base.rows.length
      const ask = `SELECT count(*) FROM booking WHERE train_no = ${d.train} AND\u00a0…;`
      const insert = `INSERT INTO booking VALUES (${d.pnr}, …);`
      const at = (k: 1 | 2 | 3): AnyPanel[] => [
        { id: 'r', kind: 'relations', tables: [{ ...base, rows: [...base.rows.map((r) => ({ ...r, tone: k === 2 ? undefined : 'done' as const })), ...(k > 1 ? [{ id: 'new', cells: [d.pnr, d.pid, 'WL'], tone: k === 2 ? 'now' as const : 'bad' as const }] : [])] }] },
        { id: 's', kind: 'sessions', beside: true, ts: [{ id: 'T1', name: 'T1: a report', tone: k === 2 ? undefined : 'now' }, { id: 'T2', name: `T2: ${who}`, tone: k === 2 ? 'now' : undefined }], lines: [
          { id: 'one', t: 'T1', at: 1, sql: ask, out: `→ ${count}`, tone: k === 1 ? 'now' : undefined },
          ...(k > 1 ? [{ id: 'add', t: 'T2', at: 2, sql: `${insert} COMMIT;`, tone: k === 2 ? 'now' as const : 'seen' as const }] : []),
          ...(k > 2 ? [{ id: 'two', t: 'T1', at: 3, sql: ask, out: `→ ${count + 1}`, tone: 'bad' as const }] : []),
        ] },
      ]
      n.step('T1 counts the bookings', `T1 finds ${count} rows. It could lock exactly these rows, and nobody could change them.`, at(1), { result: `${count} bookings` })
      n.step(`T2 adds a booking for ${who}`, 'The row is new, so no lock of T1 is in the way. T2 commits.', at(2))
      n.step('T1 counts again: a phantom', 'Every row that T1 had counted is unchanged. Still there is one more now. A row that was not there before cannot be locked as a row.', at(3), { result: `${count + 1} bookings` })
      return n.done()
    },
  }),
  /** Two updates of all rows, one for low and one for high values: only one order treats everybody once. */
  raise: view<{ limit: number; low: number; high: number }>({
    controls: () => [{ kind: 'choice', key: 'order', label: 'Order', options: [['12', 'T1, then T2'], ['21', 'T2, then T1']] }],
    make: (d, input) => {
      const first = (input.order ?? '12') === '12'
      const base = rail('fare')
      const fare = new Map(base.rows.map((r) => [r.id, Number(r.cells[2])]))
      const times = new Map(base.rows.map((r) => [r.id, 0]))
      const n = db(first ? 'The low ones first' : 'The high ones first')
      const at = (hit: Set<string>, end = false): AnyPanel[] => [{ id: 'r', kind: 'relations', tables: [{
        id: 't', name: 'fare', cols: ['train_no', 'class', 'amount', 'raised'],
        rows: base.rows.map((r) => ({ id: r.id, cells: [r.cells[0], r.cells[1], fare.get(r.id)!, times.get(r.id)!], tone: times.get(r.id)! > 1 ? 'bad' : hit.has(r.id) ? 'now' : end ? 'done' : undefined })),
      }] }]
      const pc = (f: number) => `${Math.round((f - 1) * 100)}%`
      n.step('Two rules, two transactions', `T1 raises every fare up to ${d.limit} rupees by ${pc(d.low)}. T2 raises every fare above ${d.limit} by ${pc(d.high)}. Each fare should go up once.`, at(new Set()))
      for (const low of first ? [true, false] : [false, true]) {
        const hit = new Set([...fare].filter(([, v]) => (low ? v <= d.limit : v > d.limit)).map(([id]) => id))
        for (const id of hit) {
          fare.set(id, Math.round(fare.get(id)! * (low ? d.low : d.high)))
          times.set(id, times.get(id)! + 1)
        }
        const twice = [...times.values()].filter((v) => v > 1).length
        n.step(low ? 'T1 raises the low fares' : 'T2 raises the high fares', twice ? `${twice} fares were lifted over ${d.limit} by T1 a moment ago. T2 cannot know that, and raises them a second time.` : low && first ? `These rows are at most ${d.limit}. Look where some of them stand afterwards: above ${d.limit}.` : low ? `The rows that T1 lifts over ${d.limit} are safe: T2 has already run.` : `Rows above ${d.limit} go up and stay above. T1 will not touch them.`, at(hit))
      }
      const twice = [...times.values()].filter((v) => v > 1).length
      n.step(twice ? 'Some were raised twice' : 'Each fare once', twice ? 'Both transactions ran alone and without a mistake. The order itself was wrong for this task.' : 'Go from the top down: a row that moves up only enters a range that is finished.', at(new Set(), true), { result: twice ? `${twice} raised twice` : 'once each' })
      return n.done()
    },
  }),
  /** The life of a transaction: a marker in the state diagram. */
  states: view<{ first?: keyof typeof WAYS }>({
    controls: (d) => [{ kind: 'choice', key: 'way', label: 'What happens', options: [['good', 'All goes well'], ['stop', 'It fails on the way'], ['late', 'A crash after the last step']], value: d.first ?? 'good' }],
    make: (d, input) => {
      const way = WAYS[(input.way ?? d.first ?? 'good') as keyof typeof WAYS]
      const n = db('The life of a transaction')
      way.forEach((s, i) => {
        n.step(s, SAID[s], [{
          id: 'st', kind: 'states',
          boxes: [
            { id: 'Active', at: [0, 0] }, { id: 'Partially committed', short: 'Part. committed', at: [0, 1] }, { id: 'Committed', at: [0, 2] }, { id: 'Failed', at: [1, 1] }, { id: 'Aborted', at: [1, 2] },
          ].map((b) => ({ ...b, at: b.at as [number, number], tone: b.id === s ? (s === 'Failed' ? 'bad' as const : 'now' as const) : undefined })),
          arrows: ([['Active', 'Partially committed'], ['Active', 'Failed'], ['Partially committed', 'Committed'], ['Partially committed', 'Failed'], ['Failed', 'Aborted']] as const).map(([a, b]) => ({ a, b, tone: i && a === way[i - 1] && b === s ? 'now' as const : undefined })),
          markers: [{ id: 'T1', name: 'T', at: s }],
        }])
      })
      return n.done()
    },
  }),
}
