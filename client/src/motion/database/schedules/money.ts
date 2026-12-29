/* Schedules with values: accounts, what each transaction knows, crashes, rows that move into a condition, the life of a transaction. */
import { view, type Views } from '../../compiler/view.ts'
import { table as rowsOf } from '../college.ts'
import { db, type AnyPanel, type Relation, type Tone } from '../picture.ts'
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

const LETTERS = [['A', 'Atomicity'], ['C', 'Consistency'], ['I', 'Isolation'], ['D', 'Durability']] as const
type Letter = (typeof LETTERS)[number][0]
interface Scene { title: string; why: string; memory: Store | null; disk: Store; mark?: Partial<Record<string, Tone>>; dark?: boolean; result?: string }

/** The four stories: a transfer without the property, and what the system does to keep it. */
function acid(letter: Letter, start: Store, amount: number): Scene[] {
  const [a, b] = Object.keys(start)
  const half = { ...start, [a]: start[a] - amount }
  const full = { ...half, [b]: start[b] + amount }
  const sum = total(start)
  const go: Scene = { title: 'A transfer begins', why: `T1 moves ${amount} from ${a} to ${b}. The database works in memory, and the disk keeps what must last. The sum is ${sum}.`, memory: start, disk: start }
  if (letter === 'A') return [
    go,
    { title: `T1 has taken ${amount} from ${a}`, why: `The new ${a} is on the disk already. The other half of the transfer is still missing.`, memory: half, disk: half, mark: { [a]: 'now' } },
    { title: 'The power fails', why: `Memory is empty. On the disk ${a} is smaller and ${b} is not larger: half a transfer. Atomicity is broken.`, memory: null, disk: half, mark: { [a]: 'bad', [b]: 'bad' }, dark: true, result: `${amount} rupees are gone` },
    { title: 'Recovery takes the half back', why: `The log on the disk says which value ${a} had before. The recovery manager writes it back. All or nothing: here it is nothing.`, memory: start, disk: start, mark: { [a]: 'done' }, result: `sum ${sum} again` },
  ]
  if (letter === 'C') {
    const wrong = { ...full, [b]: start[b] + amount - 10 }
    return [
      go,
      { title: 'The program has a mistake', why: `It takes ${amount} from ${a} and adds only ${amount - 10} to ${b}. It runs alone, to its end, and nothing crashes.`, memory: wrong, disk: start, mark: { [b]: 'now' } },
      { title: 'The database keeps the mistake', why: 'All of it happened, nobody disturbed it, and it is saved. Still the rule “the sum stays the same” is broken. Consistency is dark.', memory: wrong, disk: wrong, mark: { [b]: 'bad' }, dark: true, result: `sum ${total(wrong)}, not ${sum}` },
      { title: 'Who guards it?', why: 'The programmer first: a transaction must be right when it runs alone. The database helps with the rules it was told, such as keys, foreign keys and checks.', memory: full, disk: full, mark: { [b]: 'done' }, result: `sum ${sum}` },
    ]
  }
  if (letter === 'I') return [
    go,
    { title: `T1 has taken ${amount} from ${a}`, why: 'T1 is in the middle of its work. That is normal, as long as nobody looks.', memory: half, disk: start, mark: { [a]: 'now' } },
    { title: 'T2 adds up the accounts now', why: `T2 reads both accounts between the two halves and reports ${total(half)}. No moment before or after the transfer has this sum. Isolation is broken.`, memory: half, disk: start, mark: { [a]: 'bad', [b]: 'bad' }, dark: true, result: `T2 reports ${total(half)}, not ${sum}` },
    { title: 'Concurrency control makes T2 wait', why: `With a lock on ${a}, T2 reads only after T1 has finished. It sees all of the transfer or nothing of it.`, memory: full, disk: full, mark: { [a]: 'done', [b]: 'done' }, result: `T2 reports ${sum}` },
  ]
  return [
    go,
    { title: 'T1 commits', why: 'Both halves are done in memory, and the customer reads “successful”. The disk still has the old values.', memory: full, disk: start, mark: { [a]: 'now', [b]: 'now' } },
    { title: 'The power fails', why: 'Memory is empty, and the disk knows nothing of a transfer that was promised. Durability is broken.', memory: null, disk: start, mark: { [a]: 'bad', [b]: 'bad' }, dark: true, result: 'a promise is broken' },
    { title: 'Recovery does it again', why: 'Before the word “successful”, the log records of T1 were forced to the disk. The recovery manager repeats the changes from them.', memory: full, disk: full, mark: { [a]: 'done', [b]: 'done' }, result: 'the transfer is there' },
  ]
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
  /** One transfer, four failures: the letter that goes dark, and who repairs it. */
  acid: view<{ start: Store; amount: number; first?: Letter }>({
    controls: (d) => [{ kind: 'choice', key: 'letter', label: 'Break', options: LETTERS.map(([l, w]): [string, string] => [l, w]), value: d.first ?? 'A' }],
    make: (d, input) => {
      const letter = (input.letter ?? d.first ?? 'A') as Letter
      const items = Object.keys(d.start)
      const n = db(`Without ${LETTERS.find(([l]) => l === letter)![1].toLowerCase()}`)
      for (const s of acid(letter, d.start, d.amount)) {
        n.step(s.title, s.why, [
          { id: 'l', kind: 'bits', rows: [{ id: 'acid', cells: LETTERS.map(([l]) => ({ id: l, v: l, tone: l !== letter ? undefined : s.dark ? 'bad' : 'seen' })) }] },
          { id: 'v', kind: 'table', cols: ['', 'In memory', 'On the disk'], rows: [
            ...items.map((x) => ({ id: x, cells: [x, s.memory ? numbers(s.memory[x]) : 'lost', numbers(s.disk[x])], tone: s.mark?.[x] })),
            { id: 'sum', cells: ['Sum', s.memory ? numbers(total(s.memory)) : '', numbers(total(s.disk))] },
          ] },
        ], { result: s.result })
      }
      return n.done()
    },
  }),
  /** A row moves into a condition between two looks: the phantom. */
  phantom: view<{ dept: string; roll: string }>({
    make: (d) => {
      const n = db('The same question twice')
      const cols = ['roll', 'name', 'dept_id']
      const base = rowsOf('student', { cols })
      const at = (moved: boolean, look: boolean, ghost = false): AnyPanel[] => {
        const rows = base.rows.map((r) => {
          const cells = r.id === d.roll && moved ? [...r.cells.slice(0, 2), d.dept] : r.cells
          const inside = cells[2] === d.dept
          return { ...r, cells, tone: ghost && r.id === d.roll ? 'bad' as const : look && inside ? 'done' as const : undefined }
        })
        return [{ id: 'r', kind: 'relations', tables: [{ ...base, rows } as Relation] }, table('c', ['T1 asks', 'Answer'], [{ id: 'one', cells: ['First time', String(count(false))] }, { id: 'two', cells: ['Second time', ghost ? String(count(true)) : ''], tone: ghost ? 'bad' : undefined }])]
      }
      const count = (moved: boolean) => base.rows.filter((r) => (r.id === d.roll && moved ? d.dept : r.cells[2]) === d.dept).length
      const who = String(base.rows.find((r) => r.id === d.roll)!.cells[1])
      n.step(`T1 counts the ${d.dept} students`, `T1 looks for rows with dept_id = ${d.dept} and finds ${count(false)}. It could lock exactly these rows, and nobody could change them.`, at(false, true), { result: `${count(false)} students` })
      n.step(`T2 puts ${who} into ${d.dept}`, `T2 changes a row that T1 never counted, so no lock of T1 is in the way. A new row inserted for ${d.dept} would do the same. T2 commits.`, at(true, false))
      n.step('T1 counts again: a phantom', `Every row that T1 had counted is unchanged. Still there is one more now. A row that was not there before cannot be locked as a row.`, at(true, true, true), { result: `${count(true)} students` })
      return n.done()
    },
  }),
  /** Two updates of all rows, one for low and one for high values: only one order treats everybody once. */
  raise: view<{ limit: number; low: number; high: number }>({
    controls: () => [{ kind: 'choice', key: 'order', label: 'Order', options: [['12', 'T1, then T2'], ['21', 'T2, then T1']] }],
    make: (d, input) => {
      const first = (input.order ?? '12') === '12'
      const base = rowsOf('teacher', { cols: ['name', 'salary'] })
      const salary = new Map(base.rows.map((r) => [r.id, Number(r.cells[1])]))
      const times = new Map(base.rows.map((r) => [r.id, 0]))
      const n = db(first ? 'The low ones first' : 'The high ones first')
      const at = (hit: Set<string>, end = false): AnyPanel[] => [{ id: 'r', kind: 'relations', tables: [{
        id: 't', name: 'teacher', cols: ['name', 'salary', 'raises'],
        rows: base.rows.map((r) => ({ id: r.id, cells: [r.cells[0], salary.get(r.id)!, times.get(r.id)!], tone: times.get(r.id)! > 1 ? 'bad' : hit.has(r.id) ? 'now' : end ? 'done' : undefined })),
      }] }]
      const pc = (f: number) => `${Math.round((f - 1) * 100)}%`
      n.step('Two rules, two transactions', `T1 raises every salary up to ${d.limit} by ${pc(d.low)}. T2 raises every salary above ${d.limit} by ${pc(d.high)}. Each teacher should get one raise.`, at(new Set()))
      for (const low of first ? [true, false] : [false, true]) {
        const hit = new Set([...salary].filter(([, v]) => (low ? v <= d.limit : v > d.limit)).map(([id]) => id))
        for (const id of hit) {
          salary.set(id, Math.round(salary.get(id)! * (low ? d.low : d.high)))
          times.set(id, times.get(id)! + 1)
        }
        const twice = [...times.values()].filter((v) => v > 1).length
        n.step(low ? 'T1 raises the low salaries' : 'T2 raises the high salaries', twice ? `${twice} teachers were lifted over ${d.limit} by T1 a moment ago. T2 cannot know that, and raises them a second time.` : low && first ? `These rows are at most ${d.limit}. Look where some of them stand afterwards: above ${d.limit}.` : low ? `The rows that T1 lifts over ${d.limit} are safe: T2 has already run.` : `Rows above ${d.limit} go up and stay above. T1 will not touch them.`, at(hit))
      }
      const twice = [...times.values()].filter((v) => v > 1).length
      n.step(twice ? 'Some were raised twice' : 'Everybody once', twice ? 'Both transactions ran alone and without a mistake. The order itself was wrong for this task.' : 'Go from the top down: a row that moves up only enters a range that is finished.', at(new Set(), true), { result: twice ? `${twice} raised twice` : 'one raise each' })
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
