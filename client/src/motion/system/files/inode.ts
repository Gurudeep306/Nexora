/* The way from an inode to one block, and how far each kind of pointer reaches. */
import type { Control, Input } from '../../compiler/view.ts'
import type { TablePanel } from '../../network/picture.ts'
import { system, type ChainPanel, type NetLesson, type SharedPanel } from '../picture.ts'
import { most, per, reach, way, type Shape } from '../rules/inode.ts'

export interface Told { tries: string[]; direct: number }
export const controls = (d: Told): Control[] => [
  { kind: 'text', key: 'k', label: 'Block of the file, from 0', tries: d.tries, max: 11 },
  { kind: 'choice', key: 'block', label: 'Block', options: [['512', '512 B'], ['1024', '1 KB'], ['2048', '2 KB'], ['4096', '4 KB']], value: '1024' },
  { kind: 'choice', key: 'address', label: 'Number of a block', options: [['4', '4 bytes'], ['8', '8 bytes']] },
  { kind: 'number', key: 'direct', label: 'Direct pointers', min: 1, max: 15, value: d.direct },
]
const KIND = ['direct', 'single', 'double', 'triple']
const num = (v: number) => v.toLocaleString('en-US')
/** 16.06 GB, with the exact bytes beside it elsewhere. */
export const size = (b: number) => { const u = ['B', 'KB', 'MB', 'GB', 'TB']; let i = 0; while (b >= 1024 && i < 4) { b /= 1024; i++ } return `${Math.round(b * 100) / 100} ${u[i]}` }

export function tell(d: Told, input: Input): NetLesson {
  void d
  const s: Shape = { block: Number(input.block), address: Number(input.address), direct: Number(input.direct) }
  const text = input.k.replace(/[\s,]/g, '')
  if (!/^\d{1,11}$/.test(text)) throw new Error('Write the number of a block, like 5 or 2000.')
  const k = Number(text)
  const r = reach(s)
  const total = r.reduce((a, b) => a + b, 0)
  const w = way(s, k)
  if (!w) throw new Error(`The last block this inode can reach is ${num(total - 1)}, so a file cannot have a block ${num(k)}.`)
  const from = r.slice(0, w.level).reduce((a, b) => a + b, 0)
  const c = system('From the inode to a block')
  const trips = w.level + 1
  const show = (at: number): [ChainPanel, TablePanel, SharedPanel] => {
    const cards = KIND.map((x, i) => ({ id: x, slot: i, name: x, lines: i ? undefined : [`× ${s.direct}`], tone: at > 0 && i === w.level ? ('now' as const) : undefined }))
    const lists = w.lines.slice(0, w.level).map((line, i) => ({ id: `l${i}`, name: `list ${i + 1}`, slots: 1, cards: at > i + 1 ? [{ id: `b${i}`, slot: 0, name: 'list', lines: [num(line)], tone: at === i + 2 ? ('now' as const) : ('done' as const) }] : [] }))
    const got = at > w.level + 1
    return [
      {
        id: 'way', kind: 'chain',
        cols: [{ id: 'ino', name: 'Inode', slots: 4, cards }, ...lists.map((l, i) => ({ ...l, name: `trip ${i + 1}` })), { id: 'data', name: `trip ${trips}`, slots: 1, cards: got ? [{ id: 'd', slot: 0, name: 'data', lines: [num(k)], tone: 'now' as const }] : [] }],
        links: [
          ...(w.level && at > 1 ? [{ a: KIND[w.level], b: 'b0', tone: at === 2 ? ('now' as const) : undefined }] : []),
          ...lists.slice(1).flatMap((_, i) => (at > i + 2 ? [{ a: `b${i}`, b: `b${i + 1}`, tone: at === i + 3 ? ('now' as const) : undefined }] : [])),
          ...(got ? [{ a: w.level ? `b${w.level - 1}` : KIND[0], b: 'd', tone: 'now' as const }] : []),
        ],
      },
      {
        id: 'far', kind: 'table', cols: ['pointer', 'blocks it reaches', 'up to block', 'trips'],
        rows: KIND.map((x, i) => ({ id: x, cells: [x, num(r[i]), num(r.slice(0, i + 1).reduce((a, b) => a + b, 0) - 1), String(i + 1)], tone: at > 0 && i === w.level ? ('now' as const) : undefined })),
      },
      { id: 'sum', kind: 'shared', cells: [
        { id: 'p', name: 'numbers in one block', note: `${s.block} / ${s.address}`, v: num(per(s)) },
        { id: 'm', name: 'largest file', v: size(most(s)) },
        { id: 't', name: 'trips', v: String(Math.max(0, Math.min(trips, at - 1))), tone: at > 1 ? 'now' : undefined },
      ] },
    ]
  }
  c.step('An inode is a small record', `It has ${s.direct} direct pointers and three more. One block of ${s.block} bytes has room for ${num(per(s))} block numbers of ${s.address} bytes.`, show(0))
  c.step(`Block ${num(k)} belongs to ${w.level ? `the ${KIND[w.level]} indirect pointer` : 'a direct pointer'}`, w.level ? `The pointers before it reach up to block ${num(from - 1)}. So ${num(k)} − ${num(from)} = ${num(k - from)} is the place inside this part.` : `${num(k)} is smaller than ${s.direct}. The inode itself holds the number, and the inode is in memory.`, show(1))
  w.lines.slice(0, w.level).forEach((line, i) => {
    const step = per(s) ** (w.level - 1 - i)
    c.step(`Trip ${i + 1}: ${i ? 'the next list' : 'a list of numbers'}, line ${num(line)}`, step > 1 ? `Each line of this list stands for ${num(step)} data blocks. ${num(k - from)}${i ? ', without what the lists before have settled,' : ''} lies behind line ${num(line)}.` : 'Each line of this list leads to one data block.', show(i + 2))
  })
  c.step(`Trip ${trips}: the data`, w.level ? `${w.level} trip${w.level > 1 ? 's' : ''} for lists, and one for the data. It is never more than 4, however large the file is.` : 'One trip. That is why small files are fast, and most files are small.', show(w.level + 2), { result: `${trips} trip${trips > 1 ? 's' : ''}; the largest file has ${num(most(s))} bytes` })
  return c.done()
}
