/* One line for each frame, for all programs together: small, but now it has to be searched. */
import type { Control, Input } from '../../compiler/view.ts'
import type { BitsPanel, Tone } from '../../network/picture.ts'
import { system, type NetLesson, type SharedPanel } from '../picture.ts'
import { search } from '../rules/tables.ts'

export interface Turned { /** Who lies in frame 0, 1, …: "A5". */ frames: string[]; ask: string; buckets: number }
export const controls = (d: Turned): Control[] => [
  { kind: 'choice', key: 'how', label: 'How it is searched', options: [['line', 'line by line'], ['hash', 'with a hash']] },
  { kind: 'tap', key: 'ask', label: 'Page to find', options: [''], value: d.ask },
]
const read = (t: string) => ({ who: t[0], page: Number(t.slice(1)) })
export function reverse(d: Turned, input: Input): NetLesson {
  const owners = d.frames.map(read)
  const hash = input.how === 'hash'
  const { who, page } = read(input.ask)
  const { reads, found } = search(owners, who, page, hash ? d.buckets : undefined)
  const plain = search(owners, who, page)
  const names = [...new Set([...d.frames, d.ask])].sort()
  const bucket = page % d.buckets
  const view = (k: number): [BitsPanel, BitsPanel, SharedPanel] => {
    const tone = (f: number): Tone | undefined => { const i = reads.indexOf(f); return i < 0 || i >= k ? undefined : i === k - 1 ? (f === found ? 'now' : 'bad') : 'seen' }
    const cell = (f: number) => ({ v: d.frames[f], tone: tone(f) })
    const chains = Array.from({ length: d.buckets }, (_, b) => owners.flatMap((o, f) => (o.page % d.buckets === b ? [f] : [])))
    return [
      { id: 'ask', kind: 'bits', title: 'Tap the page you are looking for', wrap: 5, rows: [{ id: 'w', name: 'Pages in use', cells: names.map((n) => ({ v: n, tone: n === input.ask ? ('now' as const) : undefined, tap: { label: `Look for page ${n.slice(1)} of ${n[0]}`, set: { key: 'ask', value: n } } })) }] },
      hash
        ? { id: 'chains', kind: 'bits', title: `The lines, sorted into ${d.buckets} buckets by the rest of page ÷ ${d.buckets}`, rows: chains.map((fs, b) => ({ id: `b${b}`, name: `rest ${b}`, cells: fs.flatMap((f) => [{ ...cell(f), id: `c${f}` }, { v: `f${f}`, tone: 'gone' as const, id: `n${f}` }]) })) }
        : { id: 'lines', kind: 'bits', title: 'One line for each frame: who lies there?', wrap: 4, rows: [{ id: 'f', name: 'Frame', cells: owners.map((_, f) => ({ v: `f${f}`, tone: 'gone' as const })) }, { id: 'o', name: 'Owner', cells: owners.map((_, f) => cell(f)) }] },
      { id: 'sum', kind: 'shared', cells: [{ id: 'r', name: 'lines read', v: String(Math.min(k, reads.length)), tone: k ? 'now' : undefined }, { id: 'o', name: hash ? 'line by line' : 'with own tables', v: hash ? String(plain.reads.length) : '1', own: true }, { id: 'f', name: 'frame', v: k >= reads.length && found !== undefined && k > 0 ? String(found) : '?', tone: k >= reads.length && found !== undefined && k > 0 ? 'done' : undefined }] },
    ]
  }
  const c = system('Ask the frames, not the pages')
  c.step(hash ? `${page} ÷ ${d.buckets} leaves ${bucket}: only bucket ${bucket}` : `Where is page ${page} of ${who}?`, hash ? `The bucket is worked out, not searched. Page ${page} of ${who} can only be in this one, and the others are not touched.` : `The table has ${owners.length} lines, one for each frame, and no more, however many programs there are. But the page number is no longer the number of the line.`, view(0))
  reads.forEach((f, i) => {
    const o = owners[f]
    const hit = f === found
    c.step(hit ? `Frame ${f} holds ${input.ask}: found` : `Frame ${f} holds ${d.frames[f]}: no`, hit ? `The place of the line is the answer: frame ${f}. ${reads.length === 1 ? 'One read this time' : `${reads.length} reads this time`}, and another number for another page.` : o.page === page ? `The page number is right, but it belongs to ${o.who}. Both must be the same, so the line names the process, too.` : 'Go on to the next line.', view(i + 1), { result: hit ? `Found after ${reads.length} ${reads.length === 1 ? 'read' : 'reads'}` : i === reads.length - 1 ? 'Not in memory: a page fault' : undefined })
  })
  return c.done()
}
