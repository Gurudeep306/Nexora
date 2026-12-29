/* The power fails between two writes: the reader says when, and sees what the lists look like and who repairs them. */
import type { Control, Input } from '../../compiler/view.ts'
import { system, type BlocksPanel, type NetLesson, type PicksPanel, type Tone } from '../picture.ts'
import { after, judge, PLAN, restart, type Mode, type What } from '../rules/crash.ts'

export interface Told { at: number }
export const controls = (d: Told): Control[] => [
  { kind: 'choice', key: 'mode', label: 'The system keeps', options: [['none', 'no journal'], ['ordered', 'a journal for the lists'], ['data', 'a journal for everything']] },
  { kind: 'tap', key: 'at', label: 'The power fails', options: [`none:${d.at}`, 'none:0', 'none:2', 'none:3', 'ordered:3', 'ordered:5', 'ordered:7', 'data:5', 'data:6'], value: `none:${d.at}` },
]
const NAME: Record<What, string> = { inode: 'inode', bitmap: 'bitmap', data: 'data', begin: 'begin', commit: 'commit' }
const SAYS: Record<What, string> = { inode: 'The file has one block more: block 5.', bitmap: 'Block 5 is not free any more.', data: 'The new bytes go into block 5.', begin: 'A change begins here.', commit: 'The change is complete.' }

export function tell(d: Told, input: Input): NetLesson {
  const mode = input.mode as Mode
  const plan = PLAN[mode]
  const [m, k0] = input.at.split(':')
  const mine = m === mode && /^\d+$/.test(k0)
  const stop = Math.min(plan.length, mine ? Number(k0) : mode === 'none' ? d.at : 5)
  const c = system('The power fails')
  const journal = [...new Set(plan.filter((x) => x.to === 'journal').map((x) => x.what))]
  const show = (k: number, o: { tone?: (w: What) => Tone | undefined; home?: What[]; off?: boolean; jTone?: Tone } = {}): (BlocksPanel | PicksPanel)[] => {
    const disk = after(mode, k)
    const home = o.home ?? disk.home
    const now = o.home || o.off ? undefined : plan[k - 1]
    const grid = (id: string, title: string, all: What[], has: What[], to: 'home' | 'journal'): BlocksPanel => ({
      id, kind: 'blocks', title, look: 'plain', heads: all.map((w) => ({ id: w, name: NAME[w] })),
      cells: all.map((w) => ({ id: w, name: has.includes(w) ? 'new' : to === 'home' ? 'old' : undefined, tone: now?.to === to && now.what === w ? 'now' : to === 'home' ? o.tone?.(w) ?? (has.includes(w) ? undefined : 'gone') : has.includes(w) ? o.jTone : undefined })),
    })
    return [
      grid('home', 'In their places on the disk', ['inode', 'bitmap', 'data'], home, 'home'),
      ...(journal.length ? [grid('log', 'In the journal', journal, disk.journal, 'journal')] : []),
      {
        id: 'when', kind: 'picks', title: 'When does the power fail?',
        rows: [...plan.map((x, i) => ({ id: `w${i}`, name: `after ${i + 1}`, say: `${NAME[x.what]}${x.to === 'journal' ? ', into the journal' : mode === 'none' ? '' : ', in its place'}`, v: i < k ? 'written' : '', vTone: 'done' as const, tone: i + 1 === stop ? (stop === plan.length ? ('now' as const) : ('bad' as const)) : undefined, set: { key: 'at', value: `${mode}:${i + 1}` } }))],
      },
    ]
  }
  c.step('A file gets one more block', `Three things must change: the inode, the bitmap of free blocks, and block 5 itself.${mode === 'none' ? ' The disk can write only one after the other.' : ` Here that takes ${plan.length} writes, because of the journal.`}`, show(0))
  plan.slice(0, stop).forEach((x, i) => {
    const last = i + 1 === plan.length
    c.step(`Write ${i + 1}: ${NAME[x.what]}${x.to === 'journal' ? ', into the journal' : ''}`, x.what === 'commit' ? 'From this moment the change counts, although nothing of it need be in its place yet.' : x.what === 'begin' ? 'Nothing in the real places is touched yet. First the plan is written down.' : `${SAYS[x.what]}${x.to === 'journal' ? ' This is only a copy, a note of what is to be done.' : mode !== 'none' && x.what !== 'data' ? ' Now it goes to its real place.' : ''}`, show(i + 1), { result: last && stop === plan.length ? `All ${plan.length} writes are done` : undefined })
  })
  if (stop < plan.length) {
    const disk = after(mode, stop)
    const state = judge(disk.home)
    c.step('The power fails', state === 'clash' ? (disk.home.includes('inode') ? 'The inode says that block 5 belongs to this file. The bitmap says that it is free. It could be given to a second file as well.' : 'The bitmap says that block 5 is taken, but no file has it.') : state === 'garbage' ? 'The two lists agree, but the bytes were never written. Block 5 holds whatever was there before.' : state === 'new' ? 'All three are in their places. Only the journal has not been cleared.' : mode === 'ordered' && disk.home.includes('data') ? 'Block 5 has new bytes, but no list speaks of it. For the system it is still a free block.' : 'Nothing in the real places has changed yet.', show(stop, { off: true, tone: (w) => (state === 'clash' && w !== 'data' ? 'bad' : state === 'garbage' && w === 'data' ? 'bad' : undefined) }))
    const r = restart(mode, disk)
    const end = judge(r.home)
    const fixed = r.home.filter((w) => !disk.home.includes(w))
    const tone = (w: What): Tone | undefined => (end === 'garbage' && w === 'data' ? 'bad' : fixed.includes(w) ? 'now' : undefined)
    const good = end === 'new' ? 'The change is there, whole' : end === 'same' ? 'As if the change had never begun' : 'The lists agree, but the file holds old bytes'
    if (r.did === 'fsck') c.step('The machine starts: fsck goes through everything', fixed.length ? 'It reads the whole disk and compares. It believes the inode, so block 5 is marked as taken. But nobody can bring back bytes that were never written.' : end === 'garbage' ? 'It reads the whole disk, and the lists agree. fsck cannot see that the bytes in block 5 are old ones.' : 'It reads the whole disk, which can take hours, and finds nothing wrong.', show(stop, { home: r.home, tone }), { result: good })
    else if (r.did === 'drop') c.step('The machine starts: no “commit” in the journal', 'So the change was not complete, and the note is thrown away. The lists were never touched, and they agree. Only the last few entries had to be read.', show(stop, { home: r.home, tone, jTone: 'gone' }), { result: good })
    else c.step('The machine starts: “commit” is there', `So everything in the journal is written to its place${fixed.length < 1 ? ' once more. Doing it twice does no harm.' : disk.home.length > (mode === 'ordered' ? 1 : 0) ? ', also what was already there. Doing it twice does no harm.' : '. This is called replay.'}`, show(stop, { home: r.home, tone, jTone: 'seen' }), { result: good })
  }
  const out = c.done()
  if (mine && input.at !== `none:${d.at}`) out.at = Math.max(0, out.frames.length - (stop < plan.length ? 2 : 1))
  return out
}
