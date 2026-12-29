/* Who waits for the device? The same pieces fetched by asking, by being called, and by a DMA controller. */
import type { Control, Input } from '../../compiler/view.ts'
import type { LaneBar, LanesPanel } from '../../network/picture.ts'
import { system, type NetLesson, type PicksPanel, type SharedPanel } from '../picture.ts'
import { run, SETUP, type How, type Span } from '../rules/device.ts'

export interface Told { d: number; h: number; n: number }
export const controls = (d: Told): Control[] => [
  { kind: 'number', key: 'd', label: 'Device needs for a piece', min: 2, max: 12, value: d.d },
  { kind: 'number', key: 'h', label: 'Interruption costs', min: 1, max: 6, value: d.h },
  { kind: 'number', key: 'n', label: 'Pieces', min: 2, max: 8, value: d.n },
  { kind: 'tap', key: 'how', label: 'Who does it', options: ['poll', 'call', 'dma'], value: 'poll' },
]
const NAME: Record<How, [string, string]> = { poll: ['Polling', 'ask until it is ready'], call: ['Interrupts', 'be called for each piece'], dma: ['DMA', 'be called once, at the end'] }
const BAR: Record<Span['does'], [string, string, LaneBar['tone']]> = {
  ask: ['asks', '?', 'bad'], own: ['own work', '', 'done'], handle: ['interrupted', '!', 'bad'], copy: ['copy', '', 'now'], setup: ['orders', '', 'bad'], steal: ['waits', '', 'bad'], make: ['works', '', 'seen'],
}

export function tell(d: Told, input: Input): NetLesson {
  void d
  const [make, h, n] = [Number(input.d), Number(input.h), Number(input.n)]
  const how = input.how as How
  const all = (['poll', 'call', 'dma'] as const).map((x) => ({ id: x, ...run(x, n, make, h) }))
  const me = all.find((x) => x.id === how)!
  const span = Math.max(...all.map((x) => x.end))
  const pct = (x: { spent: number; end: number }) => Math.round((x.spent / x.end) * 1000) / 10
  const c = system('Who waits for the device?')
  const bars: LaneBar[] = me.spans.map((s, i) => { const [name, short, tone] = BAR[s.does]; return { id: `s${i}`, row: s.row, from: s.from, to: s.to, name, short, tone } })
  const show = (now: number): [LanesPanel, SharedPanel, PicksPanel] => {
    const spent = me.spans.filter((s) => s.row === 'cpu' && s.does !== 'own').reduce((a, s) => a + Math.max(0, Math.min(now, s.to) - s.from), 0)
    const got = me.spans.filter((s) => s.does === 'copy' && s.to <= now).length
    return [
      { id: 'time', kind: 'lanes', span, now, rows: [{ id: 'cpu', name: 'CPU' }, ...(how === 'dma' ? [{ id: 'bus', name: 'DMA' }] : []), { id: 'dev', name: 'Device' }], bars },
      { id: 'sum', kind: 'shared', cells: [
        { id: 'got', name: 'in memory', v: `${got} of ${n}`, tone: got === n ? 'done' : undefined }, { id: 'spent', name: 'CPU time for the device', v: String(spent), tone: spent ? 'bad' : undefined }, { id: 'own', name: 'for its own work', v: String(now - spent) },
      ] },
      { id: 'all', kind: 'picks', rows: all.map((x) => ({ id: x.id, name: NAME[x.id][0], say: NAME[x.id][1], v: `${x.spent} of ${x.end}: ${pct(x)} %`, share: x.spent / x.end, tone: x.id === how ? 'now' : undefined, set: { key: 'how', value: x.id } })) },
    ]
  }
  const dev = me.spans.filter((s) => s.row === 'dev')
  c.step(`${n} pieces are wanted from the device`, `It needs ${make} for each piece. ${how === 'poll' ? 'The CPU will stand beside it and ask again and again.' : how === 'call' ? `The CPU goes on with its own work and is called when a piece is ready. To be called costs ${h}.` : 'A second small processor, the DMA controller, will move the pieces. The CPU only gives the order.'}`, show(0))
  if (how === 'dma') c.step('The CPU gives the order once', `From where, to where, how many. This takes ${SETUP}. From now on the controller works alone.`, show(SETUP))
  dev.forEach((s, i) => {
    const one = `Piece ${i + 1}`
    const end = i === dev.length - 1
    const next = end ? me.end : dev[i + 1].from
    if (how === 'poll') {
      if (!i) c.step('“Are you ready?” “No.”', `The CPU reads the status again and again for ${make}, and nothing else can run.`, show(s.to))
      c.step(`${one} is there`, 'The CPU sees it at once and copies it into memory itself.', show(next), { result: end ? `The CPU was busy with the device all ${me.end}` : undefined })
    } else if (how === 'call') {
      if (!i) c.step('The CPU does its own work', `The device needs ${make}, and nobody waits for it.`, show(s.to))
      c.step(`${one}: the device calls`, `The CPU saves its registers, finds the right driver and comes back later: ${h}. Copying the piece is only 1.${make < h && !i ? ' The device is faster than that, so asking would have been cheaper.' : ''}`, show(next), { result: end ? `${me.spent} of ${me.end} for the device, ${me.end - me.spent} for its own work` : undefined })
    } else {
      c.step(`${one} goes into memory without the CPU`, 'The controller needs the way to memory for 1, and the CPU has to wait that long if it wants memory too. This is called cycle stealing.', show(s.to + 1))
      if (end) c.step('One interrupt at the end', `“All ${n} are there.” The CPU was interrupted once, not ${n} times.`, show(me.end), { result: `${me.spent} of ${me.end} for the device, ${me.end - me.spent} for its own work` })
    }
  })
  return c.done()
}
