/* After fork, parent and child share every page; a page is copied only when one of them writes. */
import type { Control, Input } from '../../compiler/view.ts'
import type { BitsPanel } from '../../network/picture.ts'
import { system, type FramesPanel, type NetLesson, type SharedPanel } from '../picture.ts'
import { fork, write, start, type Both } from '../rules/cow.ts'

export interface Told { pages: number }
export const controls = (): Control[] => [{ kind: 'tap', key: 'go', label: 'Who writes to which page', options: ['', 'c1'], value: '' }]
const WHO = { p: 'The parent', c: 'The child' }

export function share(d: Told, input: Input): NetLesson {
  const n = d.pages
  const c = system('Copy on write')
  const name = (p: number) => 'ABCDEF'[p]
  const moves = [...input.go.matchAll(/([pc])(\d)/g)].map((m) => ({ who: m[1] as 'p' | 'c', page: Number(m[2]) })).filter((m) => m.page < n).slice(-12)
  const show = (s: Both, lit?: { who: 'p' | 'c'; page: number }, tap = true): [BitsPanel, FramesPanel, SharedPanel] => {
    const table = (who: 'p' | 'c') => {
      const t = s[who]
      return [
        { id: `${who}.w`, name: `${WHO[who]} writes`, cells: Array.from({ length: n }, (_, p) => ({ v: name(p), tone: lit?.who === who && lit.page === p ? ('now' as const) : t ? undefined : ('gone' as const), ...(t && tap ? { tap: { label: `${WHO[who]} writes to page ${name(p)}`, set: { key: 'go', value: `${input.go}${who}${p}`.slice(-24) } } } : {}) })) },
        { id: `${who}.f`, name: 'is in frame', cells: Array.from({ length: n }, (_, p) => ({ v: t ? String(t[p].frame) : '', tone: !t ? ('gone' as const) : lit?.who === who && lit.page === p ? ('now' as const) : undefined })) },
        { id: `${who}.r`, name: 'may write?', cells: Array.from({ length: n }, (_, p) => ({ v: t ? (t[p].free ? 'yes' : 'no') : '', tone: !t ? ('gone' as const) : lit?.who === who && lit.page === p ? ('now' as const) : undefined })) },
      ]
    }
    const used = s.frames.length
    return [
      { id: 'tables', kind: 'bits', title: 'Two page tables. Tap a page and its owner writes to it', rows: [...table('p'), ...table('c')] },
      {
        id: 'mem', kind: 'frames', frames: Array.from({ length: n * 2 }, (_, f) => ({ id: String(f), name: String(f), tone: lit && s[lit.who]?.[lit.page].frame === f ? ('now' as const) : undefined })),
        pages: s.frames.map((f, k) => ({ id: `f${k}`, name: `${name(f.page)}${"'".repeat(f.version)}`, at: k, sub: f.users === 2 ? 'both' : s.p.some((x) => x.frame === k) ? 'parent' : 'child', tone: lit && s[lit.who]?.[lit.page].frame === k ? ('now' as const) : f.users === 2 ? ('seen' as const) : undefined })),
      },
      { id: 'sum', kind: 'shared', cells: [{ id: 'used', name: 'frames in use', v: String(used), tone: 'done' }, { id: 'eager', name: 'if fork copied all', v: String(s.c ? n * 2 : n), own: true }, { id: 'copies', name: 'pages copied', v: String(used - n), own: true }] },
    ]
  }
  let s = start(n)
  c.step('One process with its pages', `${n} pages in ${n} frames. Nobody else uses them, so the parent may write as it likes.`, show(s, undefined, false))
  s = fork(s)
  c.step('fork: only the page table is copied', 'The child gets a table with the same frame numbers. No page has moved. Both may only read now, so that the hardware reports the first write.', show(s))
  for (const m of moves) {
    const r = write(s, m.who, m.page)
    s = r.now
    const who = WHO[m.who]
    if (r.what === 'copy') c.step(`${who} writes to ${name(m.page)}: this one page is copied`, `The table says “no”, so the write traps. The system sees that two use this frame, copies it into frame ${s[m.who]![m.page].frame} and lets the writer go on there. The other one keeps the old page and never notices.`, show(s, m))
    else if (r.what === 'last') c.step(`${who} writes to ${name(m.page)}: nobody shares it any more`, 'The write still traps, because the table says “no”. But the system counts only one user of this frame. Nothing is copied; the entry is simply set to “yes”.', show(s, m))
    else c.step(`${who} writes to ${name(m.page)}: its own page`, 'The table says “yes”. The hardware writes at once, without any trap.', show(s, m))
  }
  const lesson = c.done()
  if (moves.length) lesson.at = lesson.panels.length - 1
  return lesson
}
