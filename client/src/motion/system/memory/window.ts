/* The working set: a window slides over the pages that were touched, and whatever is in it is needed now. */
import type { Control, Input } from '../../compiler/view.ts'
import type { BitsPanel, PlotPanel } from '../../network/picture.ts'
import { system, type NetLesson, type SharedPanel } from '../picture.ts'
import { readRefs } from '../rules/pages.ts'
import { sets } from '../rules/window.ts'

export interface Slid { strings: string[]; size: number }
export const slideControls = (d: Slid): Control[] => [
  { kind: 'text', key: 'refs', label: 'Pages in order', tries: d.strings, max: 60 },
  { kind: 'number', key: 'd', label: 'Window Δ', min: 1, max: 8, value: d.size },
]
export function slide(_: Slid, input: Input): NetLesson {
  const refs = readRefs(input.refs).map((r) => r.page)
  const size = Number(input.d)
  const got = sets(refs, size)
  const kinds = [...new Set(refs)].sort((a, b) => a - b)
  const c = system('The working set')
  const sum = got.reduce((a, g) => a + g.set.length, 0)
  got.forEach((g, i) => {
    const p = refs[i]
    const from = Math.max(0, i - size + 1)
    const before = got[i - 1]?.set ?? []
    const left = before.filter((x) => !g.set.includes(x))
    const line: BitsPanel = {
      id: 'refs', kind: 'bits', wrap: 10,
      rows: [
        { id: 'ref', name: 'Page', cells: refs.map((x, k) => ({ v: String(x), tone: k === i ? 'now' : k > i ? 'gone' : k >= from ? 'seen' : undefined })) },
        { id: 'fault', name: 'Fault', cells: refs.map((_, k) => ({ v: k <= i ? (got[k].fault ? 'F' : '·') : '', tone: k === i ? (g.fault ? ('bad' as const) : ('done' as const)) : undefined })) },
        { id: 'size', name: 'Frames', cells: refs.map((_, k) => ({ v: k <= i ? String(got[k].set.length) : '', tone: k === i ? ('now' as const) : undefined })) },
      ],
      ranges: [{ id: 'win', row: 'ref', from, to: i, label: size === 1 ? 'the last one' : `the last ${size}`, tone: 'now' }],
    }
    const set: SharedPanel = { id: 'set', kind: 'shared', title: 'Working set now', cells: kinds.map((x) => ({ id: `p${x}`, name: `page ${x}`, v: g.set.includes(x) ? String(x) : '–', own: !g.set.includes(x), tone: x === p ? ('now' as const) : g.set.includes(x) ? ('seen' as const) : left.includes(x) ? ('bad' as const) : undefined })) }
    const plot: PlotPanel = { id: 'curve', kind: 'plot', x: { label: 'Touch', min: 1, max: refs.length, ticks: refs.map((_, k) => k + 1).filter((k) => refs.length < 13 || k % 2) }, y: { label: 'Frames needed', min: 0, max: kinds.length, ticks: Array.from({ length: kinds.length + 1 }, (_, k) => k) }, lines: [{ id: 'n', points: (i ? got.slice(0, i + 1) : [g, g]).map((x, k): [number, number] => [Math.min(k, i) + 1, x.set.length]), tone: 'seen' }], points: [{ id: 'at', x: i + 1, y: g.set.length, label: String(g.set.length), tone: 'now' }] }
    const why = g.fault ? `Page ${p} was not in the working set before this touch, so it is a fault.` : `Page ${p} was in the working set already: no fault.`
    const out = left.length ? ` Page ${left.join(' and ')} was not touched in the last ${size}, so it drops out and its frame is free.` : g.set.length < size && i >= size - 1 ? ' A page counts once, however often it was touched.' : ''
    c.step(`Touch ${i + 1}, page ${p}: ${g.set.length} frame${g.set.length > 1 ? 's' : ''} needed`, why + out, [line, set, plot], { result: i === refs.length - 1 ? `${got.filter((x) => x.fault).length} faults; ${Math.round((sum / refs.length) * 100) / 100} frames on average` : undefined })
  })
  return c.done()
}
