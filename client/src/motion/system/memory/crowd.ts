/* Thrashing: one program more, and the processor has less to do. */
import type { Control, Input } from '../../compiler/view.ts'
import type { LinePanel, PlotPanel } from '../../network/picture.ts'
import { system, type NetLesson, type SharedPanel } from '../picture.ts'
import { simulate } from '../rules/crowd.ts'

export interface Crowded { frames: number; most: number; start: number }
export const crowdControls = (d: Crowded): Control[] => [
  { kind: 'number', key: 'n', label: 'Programs', min: 1, max: d.most, value: d.start },
  { kind: 'number', key: 'w', label: 'Pages each one works with', min: 4, max: 12, value: 8 },
  { kind: 'choice', key: 'let', label: 'Let in', options: [['all', 'everybody'], ['fit', 'only as many as fit']] },
]
const pc = (v: number) => Math.round(v * 100)

export function crowd(d: Crowded, input: Input): NetLesson {
  const n = Number(input.n)
  const w = Number(input.w)
  const fit = Math.max(1, Math.floor(d.frames / w))
  const cap = (k: number) => (input.let === 'fit' ? Math.min(k, fit) : k)
  const all = Array.from({ length: d.most }, (_, k) => simulate(k + 1, d.frames, w))
  const at = (k: number) => all[cap(k) - 1]
  const inside = cap(n)
  const me = at(n)
  const rate = Math.round((me.faults / Math.max(1, me.touches)) * 1000) / 10
  const crowded = me.share < w
  const c = system('How many programs at once')
  const max = Math.max(d.frames, d.most * w)
  const memory = (need: boolean): LinePanel => ({
    id: 'mem', kind: 'line', max, ticks: [{ at: 0, label: '0' }, { at: d.frames, label: `${d.frames} frames` }],
    rows: [
      { id: 'has', name: 'Each gets', bars: Array.from({ length: inside }, (_, k) => ({ id: `h${k}`, from: k * me.share, to: (k + 1) * me.share, label: `P${k + 1}: ${me.share}`, tag: String(me.share), tone: crowded && need ? ('bad' as const) : ('done' as const) })) },
      { id: 'wants', name: 'Each needs', bars: need ? Array.from({ length: inside }, (_, k) => ({ id: `w${k}`, from: k * w, to: (k + 1) * w, label: `P${k + 1}: ${w}`, tag: String(w), tone: 'seen' as const })) : [] },
    ],
    pointer: { at: d.frames, label: '' },
  })
  const plot = (lit: boolean): PlotPanel => ({
    id: 'curve', kind: 'plot', x: { label: 'Programs', min: 1, max: d.most, ticks: Array.from({ length: d.most }, (_, k) => k + 1) }, y: { label: 'Processor busy, %', min: 0, max: 100, ticks: [0, 25, 50, 75, 100] },
    lines: [
      ...(input.let === 'fit' ? [{ id: 'free', name: 'everybody', points: all.map((x, k): [number, number] => [k + 1, pc(x.busy)]), tone: 'gone' as const, dash: true }] : []),
      { id: 'use', name: input.let === 'fit' ? 'only who fits' : 'busy', points: all.map((_, k): [number, number] => [k + 1, pc(at(k + 1).busy)]), tone: 'seen' },
    ],
    points: [{ id: 'n', x: n, y: pc(me.busy), label: `${pc(me.busy)} %`, tone: lit ? (crowded ? 'bad' : 'now') : 'seen', drag: 'n' }],
  })
  const cells = (k: number): SharedPanel => ({ id: 'cells', kind: 'shared', cells: [
    { id: 'f', name: 'faults in 100 touches', v: k > 0 ? String(rate) : '?', tone: k === 1 ? (crowded ? 'bad' : 'now') : undefined },
    { id: 'd', name: 'disk busy', v: k > 0 ? `${pc(me.disk)} %` : '?', tone: k === 1 ? (crowded ? 'bad' : 'now') : undefined },
    { id: 'c', name: 'processor busy', v: k > 1 ? `${pc(me.busy)} %` : '?', tone: k > 1 ? (crowded ? 'bad' : 'done') : undefined },
  ] })
  const who = `${inside} program${inside > 1 ? 's' : ''}`
  c.step(`${who} share${inside > 1 ? '' : 's'} ${d.frames} frames`, `${inside < n ? `${n} want to run, but only ${fit} fit with all they need. The others wait outside. ` : ''}Every one inside gets ${me.share} frames.`, [memory(false), cells(0), plot(false)])
  c.step(crowded ? `Each needs ${w} pages and has ${me.share} frames` : `Each needs ${w} pages, and they fit`, crowded ? `A page that is needed soon is always missing. ${rate} of 100 touches are faults, and all of them stand in one line at the disk.` : `The pages it works with stay in memory. Only when a program moves on to other work does it fault: ${rate} times in 100 touches.`, [memory(true), cells(1), plot(false)])
  c.step(`The processor is busy ${pc(me.busy)} % of the time`, crowded ? 'Nearly everybody waits for the disk, so the processor has nothing to do. A system that sees this and lets in one more makes it worse. This is thrashing.' : n < fit ? 'Programs also wait for their own devices. One more would use that time. Pull the point to the right.' : inside < n ? 'Those who wait outside lose a little. Those inside can work, and that is better for all.' : 'Memory is full, and everybody still has the pages it works with. Now let in one more.', [memory(true), cells(2), plot(true)], { result: `${pc(me.busy)} % busy with ${inside} inside` })
  return c.done()
}
