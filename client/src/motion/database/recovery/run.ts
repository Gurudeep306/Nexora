/* Before the crash: memory, disk and the log's tail (lesson write-ahead-log), and the four buffer policies (undo-redo). */
import { view } from '../../compiler/view.ts'
import { db, type AnyPanel, type PagesPanel, type Tone } from '../picture.ts'
import { crash, parseEvents, runs, showRec, type Event, type Moment, type Values } from '../rules/log.ts'
import { and, logTable, pages, same, say, set } from './parts.ts'

const uncommitted = (m: Moment, x: string) => {
  const last = m.log.findLast((r) => r.kind === 'write' && r.x === x)
  return last?.kind === 'write' && !m.log.some((r) => (r.kind === 'commit' || r.kind === 'abort') && r.t === last.t) ? last.t : undefined
}
/** The record of the page's last change is not on the disk: this page may not go out alone. */
const unsaved = (m: Moment, x: string) => m.log.findLastIndex((r) => r.kind === 'write' && r.x === x) >= m.safe

function words(e: Event, was: Moment, m: Moment): [string, string] {
  if (e.kind === 'log') return ['The tail of the log goes to the disk', 'One write at the end of one file carries every record since the last time.']
  if (e.kind === 'page') {
    const by = uncommitted(was, e.x)
    const last = was.log.findLast((r) => r.kind === 'write' && r.x === e.x)
    if (unsaved(was, e.x) && !m.sent.log) return [`Page ${e.x} goes out without its record`, `The disk now holds ${m.disk[e.x]}. ${last?.kind === 'write' ? `Nothing on the disk says that it was ${last.old}.` : ''}`]
    if (m.sent.log) return [`Page ${e.x} wants to go out: first the log`, `The record of its change was only in memory. So the log goes to the disk, and the page follows.`]
    return [`Page ${e.x} goes to the disk`, by ? `${by} is not finished. That is allowed: its record is on the disk, so the change can be taken back.` : 'Memory needs the room, or has time for it. The record of its change is on the disk already.']
  }
  const r = e.rec
  if (r.kind === 'start') return [`${r.t} starts`, 'Its first record goes to the end of the log. The end of the log still stands in memory.']
  if (r.kind === 'write') return [`${r.t} changes ${r.x} from ${r.old} to ${r.new}`, 'First the record with the old and the new value, then the page in memory. The disk has seen neither.']
  if (r.kind === 'abort') return [`${r.t} is taken back`, 'Its old values stand in the log. They are written back in memory.']
  const late = Object.keys(m.memory).filter((x) => m.memory[x] !== m.disk[x])
  return [`${r.t} commits`, `The log goes to the disk, up to the commit record. Then the user is told: done.${m.sent.pages.length ? ` Its pages ${and(m.sent.pages)} are written too.` : late.length ? ` Page ${and(late)} may follow later.` : ''}`]
}

const both = (m: Moment, o: { dark?: boolean; memory?: Record<string, Tone>; disk?: Record<string, Tone> } = {}): PagesPanel => ({
  id: 'p', kind: 'pages', size: 1,
  places: [
    { id: 'mem', name: o.dark ? 'Memory: empty' : 'Memory', frames: Object.keys(m.memory).length, pages: o.dark ? [] : pages(m.memory, o.memory) },
    { id: 'disk', name: 'Disk', pages: pages(m.disk, o.disk) },
  ],
})
const tail = (m: Moment, now?: number, dark = false) => logTable(m.log, (i) => ({ tone: dark && i >= m.safe ? 'gone' : i === now ? 'now' : undefined, cells: [i < m.safe ? 'on disk' : dark ? 'lost' : 'in memory'] }), ['Where'], true)

interface Run {
  start: Values
  /** "start T1; T1 A 1000 500; page A; log; commit T1" */
  do: string
  /** Where the crash stands when the figure opens: after so many events. The reader moves it. */
  crash?: number
  /** No crash: only the run. */
  calm?: boolean
  /** Offers the run with and without the rule "log first". */
  rule?: boolean
}
export const run = view<Run>({
  controls: (d) => [
    ...(d.calm ? [] : [{ kind: 'number' as const, key: 'crash', label: 'The power fails after step', min: 1, max: parseEvents(d.do).length, value: d.crash ?? parseEvents(d.do).length }]),
    ...(d.rule ? [{ kind: 'choice' as const, key: 'rule', label: 'Order', options: [['no', 'Page when it likes'], ['yes', 'Log first']] as [string, string][] }] : []),
  ],
  make: (d, input) => {
    const events = parseEvents(d.do)
    const all = runs(events, d.start, { ahead: input.rule !== 'no' })
    const last = d.calm ? events.length : Number(input.crash ?? d.crash ?? events.length)
    const n = db('Memory, log and disk')
    n.step('Before anything happens', `Memory and disk hold the same: ${say(d.start)}. The log is empty.`, [both(all[0]), tail(all[0])])
    for (let i = 1; i <= last; i++) {
      const [e, m] = [events[i - 1], all[i]]
      const [title, why] = words(e, all[i - 1], m)
      const lit = e.kind === 'rec' && e.rec.kind === 'write' ? { memory: { [e.rec.x]: 'now' as const } } : { disk: Object.fromEntries(m.sent.pages.map((x) => [x, unsaved(m, x) ? 'bad' as const : 'now' as const])) }
      n.step(title, why, [both(m, lit), tail(m, e.kind === 'rec' && (e.rec.kind !== 'write') ? m.log.length - 1 : undefined)])
    }
    if (d.calm) return n.done()
    const m = all[last]
    const c = crash(m, d.start)
    n.step('The power fails', `Memory is empty. ${m.safe < m.log.length ? `${m.log.length - m.safe} of the ${m.log.length} records stood only there and are lost too.` : 'All records of the log had reached the disk.'}`, [both(m, { dark: true }), tail(m, undefined, true)])
    const ok = same(c.after, c.right)
    const begun = c.log.flatMap((r) => (r.kind === 'start' ? [r.t] : []))
    const open = begun.filter((t) => !c.committed.includes(t))
    const wrong = Object.keys(c.right).filter((x) => c.after[x] !== c.right[x])
    const verdict = [
      c.committed.length ? `${and(c.committed)} ${c.committed.length > 1 ? 'have their commit records' : 'has its commit record'} on the disk and ${c.committed.length > 1 ? 'count' : 'counts'}.` : 'No commit record is on the disk, so nothing counts.',
      open.length ? `${and(open)} will be taken back.` : '',
    ].join(' ')
    n.step(ok ? 'What the restart can still do' : 'This cannot be repaired', ok ? `${verdict} The log has every value that is needed.` : `${and(wrong)} should be ${and(wrong.map((x) => String(c.right[x])))} again, but no record on the disk knows that value.`,
      [both({ ...m, disk: c.after, sent: { log: false, pages: [] } }, { dark: true, disk: Object.fromEntries(Object.keys(c.right).map((x) => [x, wrong.includes(x) ? 'bad' as const : c.after[x] !== m.disk[x] ? 'now' as const : 'done' as const])) }), logTable(c.log, (_i, r) => ({ cells: ['on disk'], tone: r.kind === 'commit' ? 'done' : undefined }), ['Where'], true)],
      { result: ok ? `after the restart: ${say(c.after)}` : `stays wrong: ${say(Object.fromEntries(wrong.map((x) => [x, c.after[x]])))}` })
    return n.done()
  },
})

/** steal and force, one of four worlds: T1 commits, T2 is caught by the crash. */
export const policy = view<{ start: Values; one: { x: string; new: number }; two: { x: string; new: number } }>({
  controls: () => [
    { kind: 'choice', key: 'steal', label: 'Pages of unfinished transactions', options: [['yes', 'May go out (steal)'], ['no', 'Stay in memory (no-steal)']] },
    { kind: 'choice', key: 'force', label: 'At a commit', options: [['no', 'Pages may wait (no-force)'], ['yes', 'Pages go out now (force)']] },
  ],
  make: (d, input) => {
    const [steal, force] = [input.steal !== 'no', input.force === 'yes']
    const [a, b] = [d.one, d.two]
    const text = ['start T1', 'start T2', `T1 ${a.x} ${d.start[a.x]} ${a.new}`, `T2 ${b.x} ${d.start[b.x]} ${b.new}`, ...(steal ? [`page ${b.x}`] : []), 'commit T1'].join('; ')
    const all = runs(parseEvents(text), d.start, { ahead: true, force })
    const n = db('Steal and force')
    const row = (s: boolean, f: boolean) => ({ id: `${s}${f}`, cells: [s ? 'steal' : 'no-steal', f ? 'force' : 'no-force', s ? 'yes' : 'no', f ? 'no' : 'yes'], tone: s === steal && f === force ? ('now' as const) : undefined })
    const all4 = (known: boolean): AnyPanel => ({ id: 'four', kind: 'table', beside: true, title: 'What the restart needs', cols: ['Pages', 'Commit', 'Undo', 'Redo'], rows: [row(true, false), row(true, true), row(false, false), row(false, true)].map((r) => (known ? r : { ...r, cells: [r.cells[0], r.cells[1], '?', '?'] })) })
    n.step('Two transactions change a page each', `T1 writes ${a.x} = ${a.new}, T2 writes ${b.x} = ${b.new}. Both changes are only in memory.`, [both(all[4], { memory: { [a.x]: 'now', [b.x]: 'now' } }), all4(false)])
    n.step(steal ? `Memory is full: page ${b.x} goes out` : `Page ${b.x} has to stay in memory`, steal ? 'T2 is not finished. With steal, its page may give up its place. Its log record goes first.' : 'T2 is not finished. With no-steal, its page may not go out, however full memory is.', [both(all[steal ? 5 : 4], steal ? { disk: { [b.x]: 'now' } } : { memory: { [b.x]: 'now' } }), all4(false)])
    const m = all.at(-1)!
    n.step('T1 commits', force ? `With force, every page that T1 changed goes to the disk at once. T1 waits for it.` : `Its commit record is on the disk, and that is enough. Page ${a.x} may wait.`, [both(m, { disk: force ? { [a.x]: 'now' } : {}, memory: force ? {} : { [a.x]: 'seen' } }), all4(false)])
    const c = crash(m, d.start)
    const [much, little] = [m.disk[b.x] !== c.right[b.x], m.disk[a.x] !== c.right[a.x]]
    n.step('The power fails', `The disk has ${say(m.disk)}. Only T1 counts, so ${say(c.right)} would be right.`, [both(m, { dark: true, disk: { [a.x]: little ? 'bad' : 'done', [b.x]: much ? 'bad' : 'done' } }), all4(false)], { result: much && little ? 'both pages are wrong' : much ? `${b.x} is wrong` : little ? `${a.x} is wrong` : 'both pages are right' })
    n.step(much && little ? 'Undo and redo are needed' : much ? 'Only undo is needed' : little ? 'Only redo is needed' : 'Nothing to repair', `${much ? `${b.x} holds unfinished work: undo.` : `No unfinished work could reach the disk: no undo.`} ${little ? `${a.x} misses committed work: redo.` : 'All committed work was on the disk: no redo.'}`,
      [both({ ...m, disk: c.after }, { dark: true, disk: { [a.x]: 'done', [b.x]: 'done' } }), all4(true)], { result: `undo: ${much ? 'yes' : 'no'}, redo: ${little ? 'yes' : 'no'}` })
    return n.done()
  },
})

/** A task: the machine stopped here. Who is committed? */
export const told = view<{ start: Values; do: string; ask: string; options: string[] }>({
  task: (d) => {
    const events = parseEvents(d.do)
    const m = runs(events, d.start, { ahead: true }).at(-1)!
    const right = set(crash(m, d.start).committed)
    return {
      ask: d.ask, lines: m.log.map((r, i) => `${i + 1}  ${showRec(r)}${i === m.safe - 1 ? '   ← on the disk up to here' : ''}`), clue: 'What stood only in memory never happened.',
      gaps: [{ key: 'x', label: 'Committed', options: d.options }], answer: { x: right },
      check: (g) => (g.x === right ? { ok: true, say: `Yes: ${right}. Only commit records on the disk count.` } : { ok: false, say: 'Not yet. Cross out the lines below the mark first, then look for commit records.', show: run.make!({ start: d.start, do: d.do }, {}) }),
    }
  },
})
