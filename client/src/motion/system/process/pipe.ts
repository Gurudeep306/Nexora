/* A pipe at work: the size of the buffer, the speed of both sides, and what happens when an end is closed, or is not. */
import type { Control, Input } from '../../compiler/view.ts'
import type { LaneBar, LanesPanel } from '../../network/picture.ts'
import { system, type NetLesson, type SharedPanel } from '../picture.ts'
import { ITEMS, run, type End, type Happens } from '../rules/pipe.ts'

export interface Told { room: number; make: number; use: number }
export const controls = (d: Told): Control[] => [
  { kind: 'number', key: 'room', label: 'Room in the pipe', min: 1, max: 5, value: d.room },
  { kind: 'number', key: 'make', label: 'Writer needs', min: 1, max: 5, value: d.make },
  { kind: 'number', key: 'use', label: 'Reader needs', min: 1, max: 5, value: d.use },
  { kind: 'choice', key: 'end', label: 'At the end', options: [['close', 'all ends closed'], ['forget', 'one end forgotten'], ['leave', 'reader leaves early']] },
]

export function tell(d: Told, input: Input): NetLesson {
  void d
  const [room, make, use] = [Number(input.room), Number(input.make), Number(input.use)]
  const end = input.end as End
  const all = run(room, make, use, end)
  const over = all.at(-1)!
  const span = over.t + (over.what === 'hang' ? 3 : 1)
  // When each side works and when it sleeps.
  const life = (sleep: Happens['what'], wake: Happens['what'], gone: Happens['what'][]): LaneBar[] => {
    const row = sleep === 'full' ? 'w' : 'r'
    const out: LaneBar[] = []
    let from = 0
    const bar = (to: number, asleep: boolean) => { if (to > from) out.push({ id: `${row}${from}`, row, from, to, name: asleep ? 'sleeps' : 'works', short: '', tone: asleep ? 'gone' : 'done' }); from = to }
    let asleep = false
    for (const e of all) {
      if (e.what === sleep) { bar(e.t, false); asleep = true }
      if (e.what === wake && asleep) { bar(e.t, true); asleep = false }
      if (gone.includes(e.what)) { bar(e.t, asleep); return out }
    }
    bar(row === 'r' && over.what === 'hang' ? span : over.t, asleep || over.what === 'hang')
    return out
  }
  const bars = [...life('full', 'write', ['closed', 'broken']), ...life('empty', 'read', ['eof', 'left'])]
  // Without a close, the writer has ended with its last write.
  const last = all.filter((e) => e.what === 'write').at(-1)
  const cutW = end === 'forget' && last ? last.t : Infinity
  const lanes = bars.flatMap((b) => (b.row === 'w' && b.from >= cutW ? [] : b.row === 'w' && b.to > cutW ? [{ ...b, to: cutW }] : [b]))

  const c = system('A pipe between two processes')
  let items: number[] = []
  let [w, r] = ['works', 'waits']
  let ends = end === 'forget' ? 2 : 1
  const show = (e?: Happens): [SharedPanel, LanesPanel] => [
    {
      id: 'pipe', kind: 'shared',
      cells: [
        { id: 'w', name: 'writer', v: w, tone: w === 'sleeps' ? 'seen' : w === 'killed' ? 'bad' : e && ['write', 'closed', 'full'].includes(e.what) ? 'now' : undefined },
        { id: 'b', name: 'pipe', note: 'oldest first', v: '', room: { slots: room, items: items.map((x) => ({ id: `i${x}`, name: String(x), tone: e?.what === 'write' && e.item === x ? ('now' as const) : undefined })) } },
        { id: 'r', name: 'reader', v: r, tone: e?.what === 'hang' ? 'bad' : r === 'sleeps' ? 'seen' : e && ['read', 'eof', 'left'].includes(e.what) ? 'now' : undefined },
        { id: 'n', name: 'open write ends', v: String(ends), tone: e?.what === 'closed' ? 'now' : e?.what === 'hang' ? 'bad' : undefined, own: true },
      ],
    },
    { id: 'clock', kind: 'lanes', span, now: e?.what === 'hang' ? span : e?.t ?? 0, rows: [{ id: 'w', name: 'writer' }, { id: 'r', name: 'reader' }], bars: lanes },
  ]
  c.step('An empty pipe', `The writer makes ${ITEMS} pieces and needs ${make} for each. The reader needs ${use} for each. The kernel keeps up to ${room} between them.${end === 'forget' ? ' The reader has forgotten to close its own copy of the write end.' : ''}`, show())
  r = 'reads'
  all.forEach((e, i) => {
    const words: Record<Happens['what'], () => [string, string]> = {
      write: () => { items = [...items, e.item!]; const slept = w === 'sleeps'; w = e.item === ITEMS ? 'ended' : 'works'; return [`Piece ${e.item} goes into the pipe`, slept ? 'A place became free, so the kernel woke the writer. Its write() returns only now.' : r === 'sleeps' ? 'The reader sleeps at the other end. The kernel will wake it at once.' : `The writer does not wait for the reader. ${items.length} of ${room} ${items.length > 1 ? 'places are' : room > 1 ? 'places is' : 'place is'} taken.`] },
      read: () => { items = items.slice(1); const slept = r === 'sleeps'; r = 'works'; return [`The reader takes piece ${e.item}`, slept ? 'It was asleep in read(), and now there is something. It costs no processor time to wait like this.' : `The oldest one comes first. ${items.length ? `${items.length} more ${items.length > 1 ? 'are' : 'is'} waiting.` : 'The pipe is empty now.'}`] },
      full: () => { w = 'sleeps'; return ['The pipe is full: the writer sleeps', `Piece ${e.item} is made, but there is no place for it. write() does not come back until the reader has taken something. So the fast one is slowed down by itself.`] },
      empty: () => { r = 'sleeps'; return ['The pipe is empty: the reader sleeps', `read() does not come back until something is there, or until nobody can write any more. ${ends > 1 ? 'Two write ends are' : 'One write end is'} still open.`] },
      closed: () => { ends--; w = 'ended'; return ['The writer closes its end', items.length ? `The count of open write ends is 0. But ${items.length} ${items.length > 1 ? 'pieces are' : 'piece is'} still in the pipe, and nothing of it is lost.` : 'The count of open write ends is 0.'] },
      eof: () => { r = 'ended'; return ['read() returns 0: end of file', 'The pipe is empty and no write end is open. Only both together mean: nothing will ever come again.'] },
      hang: () => { ends = 1; r = 'sleeps'; return ['The reader sleeps for ever', 'The writer has ended, but one write end is still open: the copy the reader itself got from fork(). It waits for a piece that only it could write. close(fd[1]) right after fork() prevents this.'] },
      left: () => { r = 'gone'; return ['The reader ends early', w === 'ended' ? `The writer has ended already and believes that all is well. ${items.length} pieces are still in the pipe, and the kernel throws them away.` : 'Now nobody has the read end any more. The writer does not know it yet.'] },
      broken: () => { w = 'killed'; return ['SIGPIPE: the writer is ended', `It writes piece ${e.item}, and nobody can ever read it. The kernel sends the signal SIGPIPE, which ends the program if it does nothing about it.`] },
    }
    const [title, why] = words[e.what]()
    if (e.what === 'write' && e.item === ITEMS && end === 'forget') ends = 1
    const slept = (row: string) => lanes.filter((b) => b.row === row && b.name === 'sleeps').reduce((a, b) => a + b.to - b.from, 0)
    c.step(title, why, show(e), { result: i === all.length - 1 ? (e.what === 'eof' ? `Over at ${e.t}. The writer slept ${slept('w')}, the reader ${slept('r')}` : e.what === 'hang' ? 'No end of file, because a write end is open' : e.what === 'left' ? `${items.length} pieces were never read` : 'Written to nobody') : undefined })
  })
  return c.done()
}
