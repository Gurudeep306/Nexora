/* The crash lab: the reader stops two bookings at any moment, memory is gone, and the log that is left is replayed on the pages. */
import { view, type Goal, type Input } from '../../compiler/view.ts'
import { db, type AnyPanel, type PagesPanel, type Tone } from '../picture.ts'
import { apply, crash, listOf, parseEvents, plan, runs, showRec, type Event, type Fix, type Moment, type Values } from '../rules/log.ts'
import { and, logTable, pages, say, set } from './parts.ts'
import { fix, lists, mark } from './restart.ts'

type Want = 'redo' | 'both' | 'unseen'
interface Lab {
  start: Values
  /** The same work, with the pages going out at different moments; the first one stands there at the start. */
  tries: { name: string; do: string }[]
  /** The crash comes after this event when the figure opens. */
  crash: number
  goals: { ask: string; want: Want; run: number; crash: number; why: string }[]
}

const pick = (d: Lab, input: Input): { events: Event[]; at: number } => {
  const events = parseEvents(d.tries[Number(input.run ?? 0)].do)
  return { events, at: Math.min(Number(input.crash ?? d.crash), events.length) }
}
const moment = (d: Lab, input: Input): Moment => {
  const { events, at } = pick(d, input)
  return runs(events, d.start, { ahead: true })[at]
}
/** The repairs that really change a page. */
const changing = (todo: Fix[], disk: Values) => {
  let now = disk
  return todo.filter((f) => { const news = now[f.x] !== f.value; now = apply(now, [f]); return news })
}

/** Is this crash the one that the task asks for? */
export function hasCrash(d: Lab, input: Input, want: Want): boolean {
  const m = moment(d, input)
  const c = crash(m, d.start)
  if (want === 'unseen') return c.committed.length > 0 && m.log.some((r) => r.kind === 'write' && !c.log.some((q) => q.kind !== 'checkpoint' && q.t === r.t))
  const kinds = new Set(changing(plan(c.log), m.disk).map((f) => f.kind))
  return want === 'both' ? kinds.has('undo') && kinds.has('redo') : kinds.has('redo') && !listOf(c.log, 'undo').length
}

const said = (e: Event) => (e.kind === 'page' ? `Page ${e.x} has just gone to the disk` : e.kind === 'log' ? 'The log has just gone to the disk' : e.rec.kind === 'write' ? `${e.rec.t} has just changed ${e.rec.x} from ${e.rec.old} to ${e.rec.new}` : `${showRec(e.rec)} has just been written`)

export const crashLab = view<Lab>({
  problems: (d) => d.goals.filter((g) => !d.tries[g.run]).map((g) => `“${g.ask}”: there is no run ${g.run}`),
  controls: (d) => [
    { kind: 'choice', key: 'run', label: 'When do the pages go out?', options: d.tries.map((t, i) => [String(i), t.name]) },
    { kind: 'number', key: 'crash', label: 'The power fails after step', min: 1, max: Math.max(...d.tries.map((t) => parseEvents(t.do).length)), value: d.crash },
  ],
  goals: (d) => d.goals.map((g): Goal => ({ ask: g.ask, why: g.why, solution: { run: String(g.run), crash: String(g.crash) }, met: (input) => hasCrash(d, input, g.want) })),
  make: (d, input) => {
    const { events, at } = pick(d, input)
    const m = moment(d, input)
    const c = crash(m, d.start)
    const [names, todo] = [Object.keys(d.start), plan(c.log)]
    const done: Fix[] = []
    let disk = { ...m.disk }
    const both = (dark: boolean, tones: Record<string, Tone | undefined> = {}): PagesPanel => ({
      id: 'p', kind: 'pages', size: 1,
      places: [
        { id: 'mem', name: dark ? 'Memory: empty' : 'Memory', frames: names.length, pages: dark ? [] : pages(m.memory) },
        { id: 'disk', name: 'Disk', pages: pages(disk, tones) },
      ],
    })
    /** Every record keeps its line; lost ones stay in sight, crossed out. */
    const log = (dark: boolean, now?: Fix, commits = false) => logTable(m.log, (i, r) => ({
      tone: dark && i >= m.safe ? 'gone' : i === now?.at ? 'now' : commits && r.kind === 'commit' ? 'done' : undefined,
      cells: [i < m.safe ? 'on disk' : dark ? 'lost' : 'in memory', done.filter((f) => f.at === i).map(mark).join()],
    }), ['Where', 'Restart'], true)
    const show = (o: { dark?: boolean; tones?: Record<string, Tone | undefined>; now?: Fix; commits?: boolean; known?: boolean } = {}): AnyPanel[] => [both(!!o.dark, o.tones), log(!!o.dark, o.now, o.commits), lists(c.log, !!o.known)]

    const n = db('Crash and restart')
    const late = m.log.length - m.safe
    n.step(said(events[at - 1]), `This was step ${at} of the run. Memory holds ${say(m.memory)}. ${late ? `The last ${late > 1 ? `${late} records` : 'record'} of the log ${late > 1 ? 'are' : 'is'} still in memory.` : 'The whole log is on the disk.'}`, show())
    n.step('The power fails', `Memory is empty. ${late ? `${late > 1 ? `${late} records` : 'One record'} of the log went with it.` : 'No record of the log is lost.'}`, show({ dark: true }), { result: `disk: ${say(m.disk)}` })
    const [undo, redo] = [listOf(c.log, 'undo'), listOf(c.log, 'redo')]
    n.step('Restart: read the log, make two lists', [redo.length ? `${and(redo)} ${redo.length > 1 ? 'have commit records' : 'has a commit record'}: redo.` : 'No commit record is on the disk.', undo.length ? `${and(undo)} ${undo.length > 1 ? 'have' : 'has'} none: undo.` : 'Nobody has to be undone.'].join(' '), show({ dark: true, commits: true, known: true }), { result: `undo ${set(undo)}; redo ${set(redo)}` })
    for (const f of todo) {
      const [title, text] = fix(f, c.log, disk)
      disk = apply(disk, [f])
      done.push(f)
      n.step(title, text, show({ dark: true, now: f, known: true, tones: { [f.x]: 'now' } }), { result: say(disk) })
    }
    const real = changing(todo, m.disk).length
    n.step('Ready: the final values', `${todo.length ? `${todo.length} ${todo.length > 1 ? 'values were' : 'value was'} written, and ${real || 'none'} of them changed a page.` : 'The log asks for no repair.'} ${c.committed.length ? `The work of ${and(c.committed)} is there, and nothing else.` : 'Nobody had committed, so all is as before.'}`, show({ dark: true, known: true, tones: Object.fromEntries(names.map((x) => [x, 'done' as const])) }), { result: say(disk) })
    return n.done()
  },
})
