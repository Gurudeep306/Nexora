/* One touch of a page, followed all the way: the table, the trap, the disk and back. The reader touches the pages. */
import type { Control, Input } from '../../compiler/view.ts'
import type { BitsPanel, Tone } from '../../network/picture.ts'
import { system, type FramesPanel, type NetLesson, type SharedPanel } from '../picture.ts'
import { run } from '../rules/pages.ts'

export interface Told {
  pages: number
  frames: number
  /** What the program does first: "r0 r1 w1". */
  first: string
}
export const controls = (d: Told): Control[] => [
  { kind: 'number', key: 'n', label: 'Frames', min: 1, max: 4, value: d.frames },
  { kind: 'choice', key: 'how', label: 'Your next touch', options: [['r', 'reads'], ['w', 'writes']] },
  { kind: 'tap', key: 'go', label: 'Touch a page', options: [''], value: '' },
]
/** ns: a touch of memory, and one trip to a hard disk. */
export const TOUCH = 100
export const TRIP = 8_000_000
const nice = (ns: number) => `${ns.toLocaleString('en-IN')} ns`
/** So many touches are told; those before them only count. */
const TOLD = 7

export function touch(d: Told, input: Input): NetLesson {
  const n = Number(input.n)
  const text = input.go || d.first.replace(/ /g, '')
  const refs = [...text.matchAll(/([rw])(\d)/g)].map((m) => ({ page: Number(m[2]), write: m[1] === 'w' })).filter((r) => r.page < d.pages).slice(-30)
  const { seen } = run(refs, n, 'lru')
  const c = system('A page fault, there and back')
  const from = Math.max(0, seen.length - TOLD)
  let trips = seen.slice(0, from).reduce((a, s) => a + Number(!s.hit) + Number(!!s.saved), 0)
  let missed = seen.slice(0, from).filter((s) => !s.hit).length
  let last = 0
  let told = 0
  const now = (on: boolean): Tone | undefined => (on ? 'now' : undefined)

  seen.slice(from).forEach((s, k) => {
    const i = from + k
    const before = seen[i - 1]?.frames ?? []
    last = told
    type Look = { frames: typeof before; lit?: 'v' | 'row'; out?: boolean; comes?: boolean; sends?: boolean; stop?: boolean }
    const show = (o: Look, spent: number): [FramesPanel, BitsPanel, SharedPanel] => {
      const at = (p: number) => o.frames.findIndex((f) => f && f.page === p)
      const row = (id: string, name: string, f: (p: number) => string, lit: boolean) => ({ id, name, cells: Array.from({ length: d.pages }, (_, p) => ({ v: f(p), tone: (p === s.page ? (lit ? (o.stop ? 'bad' : 'now') : 'seen') : at(p) < 0 ? 'gone' : undefined) as Tone | undefined })) })
      return [
        {
          id: 'mem', kind: 'frames', frames: Array.from({ length: n }, (_, f) => ({ id: String(f), name: String(f), tone: f === s.slot && !s.hit && !o.stop ? ('now' as const) : undefined })),
          pages: [
            ...o.frames.flatMap((f, j) => (f ? [{ id: String(f.page), name: String(f.page), at: j, sub: f.dirty ? 'changed' : 'as on disk', dirty: f.dirty, tone: (f.page === s.page ? (s.hit ? 'seen' : 'now') : undefined) as Tone | undefined }] : [])),
            ...(o.out ? [{ id: String(s.victim), name: String(s.victim), at: s.slot, out: true, dirty: s.saved, tone: 'gone' as const }] : []),
          ],
          disk: Array.from({ length: d.pages }, (_, p) => ({ id: String(p), name: String(p), tone: now((!!o.comes && p === s.page) || (!!o.sends && p === s.victim)) })),
        },
        {
          id: 'table', kind: 'bits', title: 'Page table. Tap a page number to touch it',
          rows: [
            { id: 'p', name: 'Page', cells: Array.from({ length: d.pages }, (_, p) => ({ v: String(p), tone: now(p === s.page), tap: { label: `Touch page ${p}`, set: { key: 'go', value: `${text}${input.how}${p}`.slice(-60) } } })) },
            row('v', 'V: is it there?', (p) => (at(p) < 0 ? '0' : '1'), o.lit === 'v' || o.lit === 'row'),
            row('f', 'Frame', (p) => (at(p) < 0 ? '–' : String(at(p))), o.lit === 'row'),
            row('d', 'D: changed?', (p) => (at(p) >= 0 && o.frames[at(p)].dirty ? '1' : '0'), s.write && s.hit && !o.stop),
          ],
        },
        {
          id: 'sum', kind: 'shared', beside: true,
          cells: [
            { id: 'now', name: 'this touch', v: nice(spent), tone: spent > TRIP ? 'bad' : 'done' },
            { id: 'all', name: 'faults', v: `${missed} of ${i + 1}`, own: true },
            { id: 'trips', name: 'trips to the disk', v: String(trips), own: true },
          ],
        },
      ]
    }
    const act = s.write ? 'writes to' : 'reads'
    told += s.hit ? 1 : s.victim === undefined ? 3 : 4
    if (s.hit) {
      c.step(`The program ${act} page ${s.page}: it is there`, `V is 1, so the hardware finds frame ${s.slot} by itself. The operating system is not even asked.${s.write ? ' The write sets D to 1: from now on the copy on the disk is out of date.' : ''}`, show({ frames: s.frames, lit: 'row' }, TOUCH))
      return
    }
    missed++
    c.step(`The program ${act} page ${s.page}: a page fault`, `V is 0: the page is not in memory. The hardware cannot go on, so it traps. Now the operating system runs; it saves the state of the program and checks that page ${s.page} really belongs to it.`, show({ frames: before, lit: 'v', stop: true }, TOUCH))
    let spent = TOUCH
    const cleared = before.map((f, j) => (j === s.slot ? undefined! : f))
    if (s.victim !== undefined) {
      if (s.saved) { trips++; spent += TRIP }
      c.step(s.saved ? `Page ${s.victim} must leave, and is saved first` : `Page ${s.victim} must leave`, `No frame is free. Page ${s.victim} was not used for the longest time. ${s.saved ? 'Its D is 1: it was changed, so it is written to the disk before anybody takes its frame. A whole extra trip.' : 'Its D is 0: the disk still has the same page, so it is simply dropped.'} Its V becomes 0.`, show({ frames: cleared, out: true, sends: s.saved }, spent))
    }
    trips++
    spent += TRIP
    const clean = s.frames.map((f) => (f.page === s.page ? { ...f, dirty: false } : f))
    c.step(`Page ${s.page} is on its way from the disk`, `The program sleeps until the disk is ready, and the processor works for others. A touch of memory takes ${TOUCH} ns, this trip ${nice(TRIP)}: 80,000 times as long.`, show({ frames: cleared, comes: true }, spent))
    spent += TOUCH
    c.step(`The table is corrected, and the same instruction runs again`, `Page ${s.page} now lies in frame ${s.slot}, and V is 1. The program gets the processor back and repeats the instruction that failed. It never notices that anything happened${s.write ? '; its write sets D to 1' : ''}.`, show({ frames: s.write ? s.frames : clean, lit: 'row' }, spent))
  })
  const lesson = c.done()
  if (input.go) Object.assign(lesson, { at: last, on: true })
  return lesson
}
