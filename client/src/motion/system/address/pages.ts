/* A page table at work: the reader flips the bits of an address, and sees what is exchanged and what is only copied. */
import type { Control, Input } from '../../compiler/view.ts'
import type { BitsPanel, Tone } from '../../network/picture.ts'
import { system, type FramesPanel, type NetLesson } from '../picture.ts'

export interface Paged { bits: number; offset: number; frames: number[]; address: number }
export const controls = (d: Paged): Control[] => [
  { kind: 'number', key: 'p', label: 'Offset bits', min: 8, max: 12, value: d.offset },
  { kind: 'tap', key: 'va', label: 'Address', options: [''], value: String(d.address) },
]
const size = (p: number) => (p < 10 ? `${2 ** p} bytes` : `${2 ** (p - 10)} KB`)
export function pages(d: Paged, input: Input): NetLesson {
  const p = Number(input.p)
  const top = 2 ** d.bits
  const va = Math.max(0, Math.min(top - 1, Number(input.va) || 0))
  const [page, off] = [Math.floor(va / 2 ** p), va % 2 ** p]
  const ok = page < d.frames.length
  const frame = ok ? d.frames[page] : 0
  const pa = frame * 2 ** p + off
  const high = d.bits - p
  const bin = (v: number) => v.toString(2).padStart(d.bits, '0').split('')
  const view = (k: number): [BitsPanel, BitsPanel, FramesPanel] => {
    const row = (id: string, name: string, v: number, front: Tone | undefined, back: Tone | undefined, tap: boolean) => ({
      id, name, cells: bin(v).map((b, i) => ({ v: b, tone: i < high ? front : back, tap: tap ? { label: `Flip bit ${d.bits - 1 - i}, now ${b}`, set: { key: 'va', value: String(va ^ (1 << (d.bits - 1 - i))) } } : undefined })),
    })
    const blank = { id: 'pa', name: 'Physical', cells: Array.from({ length: d.bits }, (_, i) => ({ v: k >= 2 && ok && i < high ? bin(pa)[i] : '', tone: (k === 2 && ok && i < high ? 'now' : 'gone') as Tone })) }
    return [
      {
        id: 'addr', kind: 'bits', title: 'Tap a bit to flip it', wrap: 8, group: 4,
        rows: [row('va', 'Virtual', va, k <= 1 ? (k === 1 && !ok ? 'bad' : 'now') : 'seen', k === 3 ? 'done' : undefined, true), k === 3 ? row('pa', 'Physical', pa, 'now', 'done', false) : blank],
        ranges: [{ id: 'pg', row: 'va', from: 0, to: high - 1, label: `page ${page}`, tone: 'now' }, { id: 'of', row: 'va', from: high, to: d.bits - 1, label: `offset ${off}` }, ...(k >= 2 && ok ? [{ id: 'fr', row: 'pa', from: 0, to: high - 1, label: `frame ${frame}`, tone: 'now' as const, side: 'under' as const }] : [])],
      },
      {
        id: 'table', kind: 'bits', title: 'Page table',
        rows: [
          { id: 'p', name: 'Page', cells: d.frames.map((_, i) => ({ v: String(i), tone: i === page && k >= 1 ? ('seen' as const) : undefined, tap: { label: `Go to page ${i}`, set: { key: 'va', value: String(i * 2 ** p + off) } } })) },
          { id: 'f', name: 'Frame', cells: d.frames.map((f, i) => ({ v: String(f), tone: i === page && k >= 1 ? ('now' as const) : undefined })) },
        ],
      },
      {
        id: 'mem', kind: 'frames',
        frames: d.frames.map((_, f) => ({ id: String(f), name: String(f), tone: ok && k >= 2 && f === frame ? ('now' as const) : undefined })),
        pages: d.frames.map((f, i) => ({ id: String(i), name: `p${i}`, at: f, tone: ok && k >= 2 && i === page ? ('now' as const) : undefined })),
      },
    ]
  }
  const c = system('What happens to an address')
  c.step(`${va} is cut into page ${page} and offset ${off}`, `A page holds ${size(p)}, so the last ${p} bits say where in the page. The ${high} bits before them are the page number. No division is needed, only a cut.`, view(0))
  if (!ok) {
    c.step(`There is no line ${page}: trap`, `This process has ${d.frames.length} pages, 0 to ${d.frames.length - 1}. The hardware stops and calls the operating system. Turn off some of the front bits.`, view(1), { result: 'A trap: no such page' })
    return c.done()
  }
  c.step(`Line ${page} of the table says frame ${frame}`, `Nothing is searched: the page number itself is the number of the line. The table lies in memory, so this is one extra read.`, view(1))
  c.step(`The front part becomes ${frame}`, `Only the page number is exchanged for the frame number. Page ${page} really lies in frame ${frame} of memory.`, view(2))
  c.step(`The offset ${off} is copied`, `Inside a frame the bytes stand in the same order as in the page. So ${frame} × ${2 ** p} + ${off} = ${pa}.`, view(3), { result: `${va} lies at ${pa}` })
  return c.done()
}
