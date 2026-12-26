/* ARIES: the analysis, the redo that repeats history, the undo that leaves notes (lesson aries). */
import { view } from '../../compiler/view.ts'
import type { TablePanel } from '../../network/picture.ts'
import { db, type AnyPanel, type Tone } from '../picture.ts'
import { analysis, redo, restart, run, showARec, undo, type ARec, type Look, type Pages, type Skip } from '../rules/aries.ts'
import { and, set } from './parts.ts'

type Rows = Record<string, number>
const log = (l: ARec[], tone: (r: ARec) => Tone | undefined, more?: [string, (r: ARec) => string]): TablePanel => ({ id: 'log', kind: 'table', title: 'Log', cols: ['LSN', 'Record', ...(more ? [more[0]] : [])], rows: l.map((r) => ({ id: `r${r.lsn}`, cells: [String(r.lsn), showARec(r), ...(more ? [more[1](r)] : [])], tone: tone(r) })) })
const small = (id: string, title: string, cols: [string, string], rows: Rows, now?: string, beside = true): TablePanel => ({ id, kind: 'table', title, beside, cols, rows: Object.entries(rows).sort().map(([k, v]) => ({ id: k, cells: [k, String(v)], tone: k === now ? 'now' : undefined })) })
const stamps = (p: Pages, now?: string, tone: Tone = 'now'): TablePanel => ({ id: 'pages', kind: 'table', title: 'Pages', beside: true, cols: ['Page', 'Value', 'Stamp'], rows: Object.entries(p).map(([k, v]) => ({ id: k, cells: [k, String(v.value), String(v.lsn)], tone: k === now ? tone : undefined })) })
const written = (rows: Rows) => Object.entries(rows).map(([k, v]) => `${k} (${v})`).join(', ') || 'nobody'

const LOOK: Record<Look['why'], (r: ARec) => string> = {
  checkpoint: () => 'The two tables were saved here, so reading starts with them and not at the beginning of the log.',
  start: (r) => `${r.t} is at work from here on. Until its commit is seen, it counts as a loser.`,
  work: (r) => `${r.t} is still at work. The table keeps the number of its last record.`,
  over: (r) => `${r.t} is finished and leaves the table. It is no loser.`,
  dirty: (r) => `${r.page} was clean until now. The disk may miss this change and everything after it, so ${r.lsn} is written beside it.`,
  known: (r) => `${r.page} is in the table already. The older number stays: the disk may miss changes from there on.`,
}
export const pass1 = view<{ run: string }>({
  make: (d) => {
    const c = run(d.run)
    const a = analysis(c.log)
    const n = db('Analysis')
    const at = (now: number | undefined, act: Rows, dirty: Rows, t?: string, p?: string): AnyPanel[] => [log(c.log, (r) => (r.lsn === now ? 'now' : r.lsn < a.from ? 'gone' : now === undefined || r.lsn > now ? undefined : 'seen')), small('act', 'At work', ['Who', 'Last LSN'], act, t), small('dirty', 'Pages perhaps old on the disk', ['Page', 'First LSN'], dirty, p, false)]
    for (const s of a.steps) n.step(s.rec.kind === 'checkpoint' ? `${s.rec.lsn}: begin at the checkpoint` : `${s.rec.lsn}: ${showARec(s.rec)}`, LOOK[s.why](s.rec), at(s.rec.lsn, s.active, s.dirty, s.rec.t && s.rec.t in s.active ? s.rec.t : undefined, s.rec.page))
    const losers = Object.keys(a.active)
    n.step('What the first pass knows', `${losers.length ? `Losers: ${and(losers)}.` : 'There are no losers.'} ${Object.keys(a.dirty).length ? `Redo starts at the smallest number in the page table: ${Math.min(...Object.values(a.dirty))}.` : 'No page can be old, so there is nothing to redo.'}`, at(undefined, a.active, a.dirty), { result: `losers ${written(a.active)}` })
    return n.done()
  },
})

const SKIP: Record<Skip, (r: ARec, dirty: Rows) => string> = {
  clean: (r) => `${r.page} is not in the page table: it was written out later. The page need not even be read.`,
  later: (r, dirty) => `${r.page} stands in the table with ${dirty[r.page!]}. That is later than ${r.lsn}, so this change is on the disk.`,
  there: (r) => `The stamp of ${r.page} is ${r.lsn} or higher: the page holds this change already.`,
}
export const pass2 = view<{ run: string }>({
  make: (d) => {
    const c = run(d.run)
    const a = analysis(c.log)
    const r2 = redo(c.log, c.disk, a.dirty)
    const n = db('Redo repeats history')
    const did: Record<number, string> = {}
    const at = (p: Pages, now?: ARec, tone: Tone = 'now'): AnyPanel[] => [log(c.log, (r) => (r === now || r.lsn === now?.lsn ? 'now' : r.lsn < (r2.from ?? 0) ? 'gone' : undefined), ['Redo', (r) => did[r.lsn] ?? '']), stamps(p, now?.page, tone), small('dirty', 'Page table of the analysis', ['Page', 'First LSN'], a.dirty, undefined, false)]
    n.step(r2.from === undefined ? 'Nothing to redo' : `Start at ${r2.from}`, r2.from === undefined ? 'The page table is empty: the disk holds every change.' : `This is the smallest number in the page table. Everything older is on the disk. The stamp of a page is the LSN of the last change it holds.`, at(c.disk))
    for (const s of r2.steps) {
      const lost = s.rec.t! in a.active
      did[s.rec.lsn] = s.skip ? 'skip' : 'done'
      n.step(`${s.rec.lsn}: ${s.skip ? 'skip it' : `${s.rec.page} becomes ${s.rec.new}`}`, s.skip ? SKIP[s.skip](s.rec, a.dirty) : `The stamp was older than ${s.rec.lsn}, so the change was missing. ${lost ? `${s.rec.t} is a loser, and it is repeated all the same.` : 'The page gets the value and the new stamp.'}`, at(s.pages, s.rec, s.skip ? 'seen' : 'now'))
    }
    n.step('Memory is as it was at the crash', 'History is repeated, with the unfinished work in it. Now the losers can be taken back like in normal work.', at(r2.pages), { result: `${r2.steps.filter((s) => !s.skip).length} of ${r2.steps.length} changes repeated` })
    return n.done()
  },
})

export const pass3 = view<{ run: string; stop?: number }>({
  controls: (d) => (d.stop === undefined ? [] : [{ kind: 'number', key: 'stop', label: 'Second crash after CLR', min: 0, max: restart(run(d.run)).undo.steps.length, value: d.stop }]),
  make: (d, input) => {
    const c = run(d.run)
    const first = restart(c)
    const stop = input.stop === undefined ? undefined : Number(input.stop)
    const n = db('Undo with notes')
    const at = (l: ARec[], p: Pages, now?: ARec, old?: ARec): AnyPanel[] => [log(l, (r) => (r.lsn === now?.lsn ? 'now' : r.lsn === old?.lsn ? 'seen' : undefined), ['Next', (r) => (r.kind === 'clr' ? String(r.next ?? 'none') : '')]), stamps(p, now?.page)]
    const walk = (l: ARec[], pages: Pages, active: Rows, max: number) => {
      const all = undo(l, pages, active, max)
      let end = l.length
      for (const s of all.steps) {
        end = all.log.findIndex((r) => r.lsn === s.clr.lsn) + 1
        n.step(`Take back ${s.undone.lsn}: ${s.clr.page} gets ${s.clr.new}`, `It is the largest number left to undo. The CLR ${s.clr.lsn} notes it. ${s.clr.next ? `Next for ${s.clr.t}: ${s.clr.next}.` : `Nothing is left of ${s.clr.t}.`}`, at(all.log.slice(0, end), s.pages, s.clr, s.undone))
      }
      return all
    }
    const losers = Object.keys(first.analysis.active)
    n.step(losers.length ? `Losers: ${and(losers)}` : 'No losers', losers.length ? 'Their changes are taken back one by one, always the largest LSN first, whoever it belongs to.' : 'Every transaction was finished, so the restart is over.', at(c.log, first.redo.pages))
    if (stop === undefined) {
      const u = walk(c.log, first.redo.pages, first.analysis.active, Infinity)
      n.step('The restart is over', 'Each loser gets an end record. The log now tells the whole story, the undo too.', at(u.log, u.pages), { result: Object.entries(u.pages).map(([p, v]) => `${p} = ${v.value}`).join(', ') })
      return n.done()
    }
    const half = walk(c.log, first.redo.pages, first.analysis.active, stop)
    const second = restart({ log: half.log, disk: c.disk, start: c.start })
    n.step('The power fails again', `The CLRs written so far are on the disk with the log. Memory is empty once more.`, at(half.log, c.disk), { result: `${stop} notes in the log` })
    n.step('Redo repeats the undo as well', 'A CLR is a change like any other, so the second redo writes it again. A CLR itself is never undone.', at(half.log, second.redo.pages))
    const u = walk(half.log, second.redo.pages, second.analysis.active, Infinity)
    n.step('No change was taken back twice', `The undo went on where the last CLR pointed. ${stop} and ${second.undo.steps.length} make ${stop + second.undo.steps.length}: as many as without the second crash.`, at(u.log, u.pages), { result: Object.entries(u.pages).map(([p, v]) => `${p} = ${v.value}`).join(', ') })
    return n.done()
  },
})

/** A task: the first pass by hand. */
export const lost = view<{ run: string; ask: string; losers: string[]; from: string[] }>({
  task: (d) => {
    const c = run(d.run)
    const a = analysis(c.log)
    const answer = { losers: set(Object.keys(a.active).sort()), from: String(Math.min(...Object.values(a.dirty))) }
    return {
      ask: d.ask, lines: c.log.map((r) => `${r.lsn}  ${showARec(r)}${r.kind === 'checkpoint' ? `   at work: ${written(r.active!)}; pages: ${written(r.dirty!).replace('nobody', 'none')}` : ''}`), clue: 'Start with the two tables of the checkpoint and read forward.',
      gaps: [{ key: 'losers', label: 'Losers', options: d.losers }, { key: 'from', label: 'Redo starts at', options: d.from }], answer,
      check: (g) => (g.losers === answer.losers && g.from === answer.from ? { ok: true, say: `Yes. Losers: ${answer.losers}. Redo starts at ${answer.from}.` } : { ok: false, say: g.losers === answer.losers ? 'The losers are right. Redo starts at the smallest number in the page table.' : 'Not yet. Who has neither a commit nor an end record?', show: pass1.make!({ run: d.run }, {}) }),
    }
  },
})
