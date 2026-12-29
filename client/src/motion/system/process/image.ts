/* The reader is the program: calls and returns, takes memory and gives it back, and sees where all this lies. */
import type { Control, Input } from '../../compiler/view.ts'
import { system, type NetLesson, type PicksPanel, type Piece, type SharedPanel, type StripsPanel } from '../picture.ts'
import { back, call, FIXED, FRAME, free, malloc, PIECE, start, TOP, type Did, type Image } from '../rules/image.ts'

/** c: call, r: return, m: malloc, 1 to 9: free that block. */
export interface Told { runs: { id: string; name: string; does: string }[] }
const MOST = 30
export const controls = (d: Told): Control[] => [
  { kind: 'choice', key: 'run', label: 'What runs', options: d.runs.map((r): [string, string] => [r.id, r.name]) },
  { kind: 'tap', key: 'go', label: 'Your next move', options: ['', ...d.runs.map((r) => `${r.id}:${r.does}`)], value: '' },
]
const names = ['main', 'f', 'g', 'h', 'i', 'j', 'k', 'l']

export function tell(d: Told, input: Input): NetLesson {
  const run = d.runs.find((r) => r.id === input.run)!
  const [id, way = ''] = input.go.split(':')
  const mine = id === run.id && /^[crm1-9]*$/.test(way) && way ? way : null
  const does = (mine ?? run.does).slice(0, MOST)
  const c = system('The memory of a process')
  let m = start()
  const show = (k: number, lit: { stack?: boolean; block?: number; did?: Did } = {}): [StripsPanel, PicksPanel, SharedPanel] => {
    const set = (x: string) => (k < MOST ? { key: 'go', value: `${run.id}:${does.slice(0, k)}${x}` } : undefined)
    const last = m.frames.length - 1
    const wrong = lit.did === 'overflow' || lit.did === 'null'
    const frames: Piece[] = m.frames.map((top, i) => ({ id: `f${i}`, name: `${names[i]}()`, note: 'frame', from: top - FRAME, to: top, tone: i === last ? (lit.did === 'overflow' ? 'bad' : lit.stack ? 'now' : undefined) : undefined, tap: i === last && i > 0 && set('r') ? { label: `Return from ${names[i]}()`, set: set('r')! } : undefined }))
    const free = m.top - m.heap
    return [
      {
        id: 'mem', kind: 'strips',
        cols: [{
          id: 'p', name: 'One process', max: TOP, up: true,
          blocks: [
            { id: 'text', name: 'code', note: 'text', from: 0, to: FIXED.text, tone: 'done' }, { id: 'data', name: 'int g = 5;', note: 'data', from: FIXED.text, to: FIXED.data, tone: 'done' }, { id: 'bss', name: 'int a[9];', note: 'BSS', from: FIXED.data, to: FIXED.bss, tone: 'done' },
            ...m.blocks.filter((b) => !b.free).map((b): Piece => ({ id: `b${b.id}`, name: `p${b.id}`, note: 'heap', from: b.from, to: b.to, tone: lit.block === b.id ? 'now' : undefined, tap: b.id < 10 && set(String(b.id)) ? { label: `free(p${b.id})`, set: set(String(b.id))! } : undefined })),
            ...frames,
          ],
          holes: [...m.blocks.filter((b) => b.free).map((b) => ({ id: `h${b.from}`, from: b.from, to: b.to, note: 'free again' })), ...(free > 0 ? [{ id: 'gap', from: m.heap, to: m.top, note: free >= 60 ? 'free' : undefined, tone: wrong ? ('bad' as const) : undefined }] : [])],
          pointer: { at: m.top, label: 'sp', tone: lit.stack ? 'now' : undefined },
        }],
      },
      {
        id: 'do', kind: 'picks', beside: true, title: 'You are the program',
        rows: [
          { id: 'c', name: `${names[last]}() calls ${names[last + 1] ?? 'another'}()`, say: `a new frame, ${FRAME} bytes`, set: last + 1 < names.length ? set('c') : undefined },
          { id: 'r', name: `return from ${names[last]}()`, say: 'its frame goes', tone: last ? undefined : ('gone' as const), set: last ? set('r') : undefined },
          { id: 'm', name: `p${m.made + 1} = malloc(${PIECE})`, say: 'a block of the heap', set: m.made < 9 ? set('m') : undefined },
          { id: 'x', name: 'free(…)', say: 'tap a block in the picture' },
        ],
      },
      { id: 'num', kind: 'shared', cells: [
        { id: 'sp', name: 'sp', note: 'end of the stack', v: String(m.top), tone: lit.stack ? 'now' : undefined }, { id: 'brk', name: 'heap ends at', v: String(m.heap), tone: lit.did === 'more' || lit.did === 'shrink' ? 'now' : undefined },
        { id: 'gap', name: 'between them', v: String(free), tone: wrong ? 'bad' : undefined },
      ] },
    ]
  }
  c.step('main() has begun', 'Code and global variables lie at the bottom; their size was known before the start. The stack begins at the top and has one frame, that of main(). Between them all is free.', show(0))
  let result: string | undefined
  ;[...does].forEach((x, i) => {
    const was: Image = m
    const f = was.frames.length - 1
    const r = x === 'c' ? call(m) : x === 'r' ? back(m) : x === 'm' ? malloc(m) : free(m, Number(x))
    m = r.m
    const say: Record<Did, [string, string]> = {
      call: [`${names[f]}() calls ${names[f + 1]}()`, `A new frame for its variables and the way back. The stack grows downwards: sp goes from ${was.top} to ${m.top}.`],
      overflow: ['Stack overflow', `The next frame needs ${FRAME} bytes, and only ${was.top - was.heap} are left. The system ends the program. Nearly always it is a function that calls itself without an end.`],
      return: [`${names[f]}() returns`, `Only sp moves back, from ${was.top} to ${m.top}. Nothing is wiped. ${was.blocks.some((b) => !b.free) ? 'The heap stays as it is: what malloc gave does not go with the frame.' : 'The variables of that call are gone.'}`],
      last: ['main() cannot return yet', 'When main() returns, the process ends.'],
      more: [`malloc(${PIECE}) gives p${m.made}`, `The heap grows upwards, from ${was.heap} to ${m.heap}. The variable p${m.made} lies in the frame of ${names[f]}(); the ${PIECE} bytes it points to lie here.`],
      again: [`malloc(${PIECE}) gives p${m.made}`, 'It gets the place that was given back before. The heap does not have to grow, and nobody had to ask the kernel.'],
      null: ['malloc returns NULL', `${PIECE} bytes are asked for, and only ${was.top - was.heap} are left between heap and stack. The program goes on, so it has to look at the answer.`],
      free: [`free(p${x})`, 'The block lies in the middle, so the heap keeps its size. The place is kept in a list for the next malloc.'],
      shrink: [`free(p${x})`, `It was the last block, so the heap can end at ${m.heap} again.`],
      twice: [`p${x} is free already`, 'To free the same block twice is an error.'],
    }
    const lit = { did: r.did, stack: r.did === 'call' || r.did === 'return' || r.did === 'overflow', block: r.did === 'more' || r.did === 'again' ? m.made : undefined }
    const end = i === does.length - 1
    const left = m.blocks.filter((b) => !b.free).length
    if (end) result = r.did === 'overflow' || r.did === 'null' ? `${was.top - was.heap} bytes were left` : `${m.frames.length} ${m.frames.length > 1 ? 'frames' : 'frame'}, ${left} ${left === 1 ? 'block' : 'blocks'} on the heap, ${m.top - m.heap} bytes between`
    c.step(...say[r.did], show(i + 1, lit), { result: end ? result : undefined })
  })
  const out = c.done()
  if (mine) out.at = out.frames.length - 1
  return out
}
