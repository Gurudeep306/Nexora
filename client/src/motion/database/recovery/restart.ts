/* The restart: undo and redo from a log, with and without a checkpoint, stopped half-way and begun again (lessons undo-redo and checkpoints). */
import { view } from '../../compiler/view.ts'
import { db, type AnyPanel, type Tone } from '../picture.ts'
import { apply, fates, initial, items, lastCheckpoint, listOf, parseLog, plan, reach, recover, showRec, type Fix, type LogRec, type Values, type Write } from '../rules/log.ts'
import { and, diskPanel, logTable, say, set } from './parts.ts'

/** Every page as it was in memory at the crash, or as the last checkpoint left it. */
export function leftOnDisk(log: LogRec[], how: 'all' | 'none'): Values {
  const upTo = how === 'all' ? log.length : lastCheckpoint(log) + 1
  const now = initial(log)
  for (const [i, r] of log.slice(0, upTo).entries()) {
    if (r.kind === 'write') now[r.x] = r.new
    if (r.kind === 'abort') for (const w of log.slice(0, i).filter((q): q is Write => q.kind === 'write' && q.t === r.t).reverse()) now[w.x] = w.old
  }
  return now
}
export const lists = (log: LogRec[], known: boolean, beside = false): AnyPanel => ({ id: 'l', kind: 'table', beside, cols: ['Undo', 'Redo', 'Nothing to do'], rows: [{ id: 'l', cells: known ? [set(listOf(log, 'undo')), set(listOf(log, 'redo')), set(listOf(log, 'none'))] : ['?', '?', '?'] }] })
const why = (log: LogRec[]) => {
  const f = fates(log)
  const [u, r, o] = [f.filter((x) => x.list === 'undo'), f.filter((x) => x.list === 'redo'), f.filter((x) => x.list === 'none')]
  const cp = lastCheckpoint(log) >= 0
  return [r.length ? `${and(r.map((x) => x.t))} committed${cp ? ' after the checkpoint' : ''}: redo.` : '', u.length ? `${and(u.map((x) => x.t))} ${u.length > 1 ? 'have' : 'has'} no commit record: undo.` : '', o.length ? `${and(o.map((x) => x.t))} ended before the checkpoint: nothing to do.` : ''].filter(Boolean).join(' ')
}
export const mark = (f: Fix) => `${f.kind}: ${f.value}`
/** The words for one repair. */
export function fix(f: Fix, log: LogRec[], disk: Values): [string, string] {
  const r = log[f.at] as Write
  const idle = disk[f.x] === f.value ? ` It is ${f.value} already; writing it once more does no harm.` : ''
  return f.kind === 'undo' ? [`Undo record ${f.at + 1}: ${f.x} gets ${f.value} back`, `${r.t} did not commit. Going back from the end, its old value is written.${idle}`] : [`Redo record ${f.at + 1}: ${f.x} becomes ${f.value}`, `${r.t} committed. Going forward, its new value is written.${idle}`]
}

export interface Restart {
  log: string
  /** What the disk holds after the crash; when left out, every page as it was in memory. */
  disk?: Values
  /** Lets the reader choose what had reached the disk. */
  any?: boolean
  /** Redo first: the wrong way round, to see what happens. */
  order?: boolean
}
const chosen = (d: Restart, log: LogRec[], input: Record<string, string>) => (input.disk ? leftOnDisk(log, input.disk as 'all' | 'none') : (d.disk ?? leftOnDisk(log, 'all')))

export const restart = view<Restart>({
  problems: (d) => (d.disk && items(parseLog(d.log)).some((x) => !(x in d.disk!)) ? ['disk needs a value for every item'] : []),
  controls: (d) => [
    ...(d.any ? [{ kind: 'choice' as const, key: 'disk', label: 'Before the crash', options: [['all', 'Every page went out'], ['none', 'No page went out']] as [string, string][] }] : []),
    ...(d.order ? [{ kind: 'choice' as const, key: 'order', label: 'First', options: [['undo', 'Undo, then redo'], ['redo', 'Redo, then undo']] as [string, string][] }] : []),
  ],
  make: (d, input) => {
    const log = parseLog(d.log)
    let disk = chosen(d, log, input)
    const n = db('Restart from the log')
    const todo = plan(log, input.order === 'redo' ? 'redo' : 'undo')
    const right = recover(log, disk)
    const done: Fix[] = []
    const at = (now?: Fix, commits = false): AnyPanel[] => [
      logTable(log, (i, r) => ({
        tone: i === now?.at ? 'now' : commits && r.kind === 'commit' ? 'done' : undefined,
        cells: [done.filter((f) => f.at === i).map(mark).join()],
      }), ['Restart']),
      diskPanel(disk, now ? { [now.x]: 'now' } : {}),
      lists(log, !!now || commits || done.length > 0),
    ]
    n.step('After the crash', `Memory is empty. The disk holds ${say(disk)}, and the log up to here.`, at())
    n.step('Read the log: who committed?', why(log), at(undefined, true))
    for (const f of todo) {
      const [title, text] = fix(f, log, disk)
      disk = apply(disk, [f])
      done.push(f)
      n.step(title, text, at(f), { result: say(disk) })
    }
    const wrong = Object.keys(right).filter((x) => right[x] !== disk[x])
    n.step(wrong.length ? `${and(wrong)} ended wrong` : 'Ready', wrong.length ? `Committed work says ${say(right)}. The undo came last and wrote an old value over it.` : `${todo.length ? 'Every committed change is there, and nothing of the others.' : 'No record asks for a repair.'}`, [logTable(log, (i) => ({ cells: [done.filter((f) => f.at === i).map(mark).join()] }), ['Restart']), diskPanel(disk, Object.fromEntries(Object.keys(disk).map((x) => [x, wrong.includes(x) ? 'bad' as Tone : 'done' as Tone]))), lists(log, true)], { result: say(disk) })
    return n.done()
  },
})

/** The reader's own log. */
export const lab = view<{ tries: { name: string; log: string }[] }>({
  controls: (d) => [
    { kind: 'lines', key: 'log', label: 'Log', tries: d.tries.map((t) => ({ name: t.name, lines: t.log.split(';').map((s) => s.trim()) })), max: 400 },
    { kind: 'choice', key: 'disk', label: 'Before the crash', options: [['all', 'Every page went out'], ['none', 'No page went out']] },
  ],
  make: (_, input) => {
    const log = parseLog(input.log)
    if (!log.length) throw new Error('Write at least one record, for example “start T1”.')
    if (log.length > 12 || plan(log).length > 10) throw new Error('At most 12 records and 10 repairs fit here.')
    if (!items(log).length) throw new Error('No record changes anything yet. Add one like “T1 A 1000 500”.')
    if (items(log).length > 5) throw new Error('At most 5 items fit here.')
    return restart.make!({ log: input.log }, { disk: input.disk })
  },
})

/** The restart is stopped after some repairs and begins again. */
export const again = view<{ log: string; disk: Values; stop: number }>({
  controls: (d) => [{ kind: 'number', key: 'stop', label: 'Second crash after repair', min: 0, max: plan(parseLog(d.log)).length, value: d.stop }],
  make: (d, input) => {
    const log = parseLog(d.log)
    const todo = plan(log)
    const stop = Number(input.stop ?? d.stop)
    let disk = { ...d.disk }
    const n = db('A crash during the restart')
    const ran: [string[], string[]] = [log.map(() => ''), log.map(() => '')]
    const at = (run: 0 | 1, now?: Fix): AnyPanel[] => [logTable(log, (i) => ({ tone: i === now?.at ? 'now' : undefined, cells: [ran[0][i], ran[1][i]] }), ['1st', '2nd']), diskPanel(disk, now ? { [now.x]: 'now' } : {}), lists(log, run > 0 || !!now || ran[0].some(Boolean))]
    n.step('The first restart begins', why(log), [logTable(log, () => ({}), ['1st', '2nd']), diskPanel(disk), lists(log, true)], { result: say(disk) })
    for (const f of todo.slice(0, stop)) {
      ran[0][f.at] = mark(f)
      const [title, text] = fix(f, log, disk)
      disk = apply(disk, [f])
      n.step(title, text, at(0, f), { result: say(disk) })
    }
    n.step(`The power fails again${stop ? '' : ' at once'}`, stop === todo.length ? 'All repairs were made, but nobody wrote down that they were.' : `${stop} of ${todo.length} repairs are made. Nothing in the log says how far it came.`, [logTable(log, (i) => ({ cells: [ran[0][i], ran[1][i]] }), ['1st', '2nd']), diskPanel(disk, Object.fromEntries(Object.keys(disk).map((x) => [x, 'bad' as Tone]))), lists(log, false)], { result: say(disk) })
    n.step('The same log gives the same lists', `${why(log)} So everything is done once more from the beginning.`, [logTable(log, (i, r) => ({ tone: r.kind === 'commit' ? 'done' : undefined, cells: [ran[0][i], ran[1][i]] }), ['1st', '2nd']), diskPanel(disk), lists(log, true)])
    for (const f of todo) {
      ran[1][f.at] = mark(f)
      const [title, text] = fix(f, log, disk)
      disk = apply(disk, [f])
      n.step(title, text, at(1, f), { result: say(disk) })
    }
    n.step('The same values as without the second crash', 'Each repair writes a fixed value. Written twice, it is still that value.', [logTable(log, (i) => ({ cells: [ran[0][i], ran[1][i]] }), ['1st', '2nd']), diskPanel(disk, Object.fromEntries(Object.keys(disk).map((x) => [x, 'done' as Tone]))), lists(log, true)], { result: say(disk) })
    return n.done()
  },
})

/* ------------------------------------------------------------ checkpoints */

/** The log with a checkpoint after so many records; 0 leaves it out. */
const withCheckpoint = (text: string, at: number) => {
  const lines = text.split(';').map((s) => s.trim())
  return parseLog((at ? [...lines.slice(0, at), 'checkpoint', ...lines.slice(at)] : lines).join(';'))
}
const TONE = { undo: 'bad', redo: 'done', none: 'gone' } as const
/** Transactions as bars over the log; the reader moves the checkpoint. */
export const bars = view<{ log: string; at: number; fixed?: boolean; names?: Record<string, string> }>({
  controls: (d) => (d.fixed ? [] : [{ kind: 'number', key: 'at', label: 'Checkpoint after record', min: 1, max: d.log.split(';').length - 1, value: d.at }]),
  make: (d, input) => {
    const log = withCheckpoint(d.log, Number(input.at ?? d.at))
    const cp = lastCheckpoint(log)
    const f = fates(log)
    const max = log.length
    const n = db('Bars across the checkpoint')
    const at = (done: number, line: boolean): AnyPanel[] => [
      {
        id: 'b', kind: 'line', title: 'Time, one step for each record', max, ticks: [{ at: 0, label: 'start' }, { at: max, label: 'crash' }],
        rows: f.map((x, i) => ({ id: x.t, name: x.t, bars: [{ id: 'bar', from: x.start, to: x.end === undefined ? max : x.end + 1, label: x.how ?? 'no end', tag: x.how === 'commit' ? 'ok' : x.how ? 'back' : '?', tone: i === done ? ('now' as const) : i < done ? TONE[x.list] : undefined }] })),
        pointer: line ? { at: cp + 0.5, label: 'checkpoint' } : undefined,
      },
      { id: 'l', kind: 'table', cols: ['Undo', 'Redo', 'Nothing to do'], rows: [{ id: 'l', cells: (['undo', 'redo', 'none'] as const).map((k) => f.slice(0, done + (done < f.length ? 1 : 0)).filter((x) => x.list === k).map((x) => x.t).join(', ')) }] },
    ]
    n.step('Each transaction is a bar', 'It begins at its start record. It ends at its commit, or it runs into the crash.', at(-1, false))
    n.step('The checkpoint is a line across', 'At this moment every changed page was written to the disk. What was finished before it needs nothing.', at(-1, true))
    f.forEach((x, i) => {
      const reason = x.list === 'none' ? `${x.t} ended left of the line. All its pages were written at the checkpoint.` : x.how === 'commit' ? `${x.t} committed after the line. Changes made after it may be missing on the disk.` : x.how === 'abort' ? `${x.t} was taken back after the line. The old values may be missing on the disk.` : `${x.t} runs into the crash without a commit. ${x.start < cp ? 'It does not matter that it began before the line.' : 'Its changes may stand on the disk.'}`
      n.step(`${x.t}: ${x.list === 'none' ? 'nothing to do' : x.list}`, reason, at(i, true))
    })
    n.step('The two lists', 'Undo is worked off from the end back, redo from the checkpoint forward.', at(f.length, true), { result: `undo ${set(listOf(log, 'undo'))}; redo ${set(listOf(log, 'redo'))}` })
    return n.done()
  },
})

/** Which records does the restart read, and for what? */
export const range = view<{ log: string; at: number; fixed?: boolean }>({
  controls: (d) => (d.fixed ? [] : [{ kind: 'number', key: 'at', label: 'Checkpoint after record (0: none)', min: 0, max: d.log.split(';').length - 1, value: d.at }]),
  make: (d, input) => {
    const log = withCheckpoint(d.log, Number(input.at ?? d.at))
    const cp = lastCheckpoint(log)
    const { undo, redo } = reach(log)
    const n = db('How far back?')
    const col = (i: number, k: number) => [k > 0 && i >= Math.max(cp, 0) ? 'yes' : '', k > 1 && undo !== undefined && i >= undo ? 'yes' : '', k > 2 && i >= redo ? 'yes' : '']
    const at = (k: number, lit: (i: number) => boolean): AnyPanel[] => [logTable(log, (i) => ({ tone: k && lit(i) ? 'seen' : undefined, cells: col(i, k) }), ['Lists', 'Undo', 'Redo'])]
    n.step('The log after the crash', cp < 0 ? 'There is no checkpoint, so nothing says which old records are done with.' : `The checkpoint is record ${cp + 1}. How much of the log does the restart need?`, at(0, () => false))
    n.step('For the lists: back to the checkpoint', cp < 0 ? 'Without a checkpoint this means the whole log.' : `The checkpoint names who was at work: ${set((log[cp] as { active: string[] }).active)}. Whoever starts later is seen on the way.`, at(1, (i) => i >= Math.max(cp, 0)), { result: `${log.length - Math.max(cp, 0)} records` })
    const u = listOf(log, 'undo')
    n.step(undo === undefined ? 'For the undo: nothing to change back' : `For the undo: back to record ${undo + 1}`, undo === undefined ? 'No undone transaction has changed anything.' : `That is the first change of ${and(u)}. ${undo < cp ? 'It lies before the checkpoint: the checkpoint wrote this change to the disk, but did not take it back.' : 'All of them lie after the checkpoint.'}`, at(2, (i) => undo !== undefined && i >= undo))
    n.step(redo >= log.length ? 'For the redo: nothing is left' : `For the redo: from record ${redo + 1} on`, cp < 0 ? 'Any page may be missing on the disk, so redo starts at the beginning.' : 'Older changes were on the disk at the checkpoint. Only later ones may be missing.', at(3, (i) => i >= redo))
    return n.done()
  },
})

/** A task: the two lists. */
export const pick = view<{ log: string; ask: string; undo: string[]; redo: string[] }>({
  task: (d) => {
    const log = parseLog(d.log)
    const answer = { undo: set(listOf(log, 'undo')), redo: set(listOf(log, 'redo')) }
    return {
      ask: d.ask, lines: log.map((r, i) => `${i + 1}  ${showRec(r)}`), clue: 'Look for commit records first, then for the checkpoint.',
      gaps: [{ key: 'undo', label: 'Undo', options: d.undo }, { key: 'redo', label: 'Redo', options: d.redo }], answer,
      check: (g) => (g.undo === answer.undo && g.redo === answer.redo ? { ok: true, say: `Yes. Undo ${answer.undo}, redo ${answer.redo}.` } : { ok: false, say: `Not yet: the ${g.undo === answer.undo ? 'redo' : 'undo'} list is different.`, show: restart.make!({ log: d.log }, {}) }),
    }
  },
})
