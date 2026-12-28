/* What an average instruction costs on the whole machine: one bar in ns for each cause, and what changes when one thing is improved. */
import { view, type Views } from '../../compiler/view.ts'
import { computer, type BoardPanel, type Drawing, type Hue, type Tone } from '../picture.ts'
import { cost, FIXES, improve, type Fix, type Machine } from '../rules/whole.ts'

interface Data { machine: Machine; /** One change that is shown right away; without it the reader chooses. */ fix?: Fix }
const NAME: Record<Fix, string> = { none: 'nothing', branches: 'no wrong branch', clock: 'clock twice as fast', misses: 'half the misses' }
const LABEL = { base: 'the work', branches: 'branches', loads: 'load, then use', code: 'code misses', data: 'data misses' }
const HUE: Record<keyof typeof LABEL, Hue> = { base: 'alu', branches: 'control', loads: 'control', code: 'memory', data: 'memory' }
const round = (v: number, n = 3) => String(+v.toFixed(n))

function drawing(bars: number[], names: string[], hues: (Hue | undefined)[], most: number, cols: number): Drawing {
  const [text, end] = [cols > 30 ? 11 : 8.6, 5]
  const wide = (v: number) => Math.max(0.35, (v / most) * (cols - text - end))
  const rows = [...bars, bars.reduce((a, b) => a + b, 0)]
  return {
    plain: true, cols, rows: rows.length * 2.9 + 0.4, wires: [],
    parts: rows.flatMap((v, i) => {
      const [y, w] = [0.3 + i * 2.9 + (i === bars.length ? 0.4 : 0), wide(v)]
      return [
        { id: `n${i}`, shape: 'text' as const, name: names[i], at: [0, y, text - 0.6, 2] as [number, number, number, number] },
        { id: `b${i}`, shape: 'box' as const, hue: hues[i], at: [text, y, w, 2] as [number, number, number, number] },
        { id: `v${i}`, shape: 'text' as const, name: `${round(v)} ns`, at: [text + w + 0.3, y, end - 0.5, 2] as [number, number, number, number] },
      ]
    }),
  }
}

export const views: Views = {
  cost: view<Data>({
    problems: ({ machine: m }) => (m.clock > 0 && m.ns > 0 ? [] : ['the clock and the time of memory are above 0']),
    controls: (d) => (d.fix ? [] : [{ kind: 'choice', key: 'fix', label: 'Make one thing better', options: FIXES.map((f) => [f, NAME[f]]) }]),
    make: (d, input) => {
      const fix = d.fix ?? (input.fix as Fix)
      const m = improve(d.machine, fix)
      const [before, now] = [cost(d.machine), cost(m)]
      const kept = now.parts.filter((p) => cost(d.machine).parts.some((q) => q.id === p.id && q.cycles > 0))
      const most = Math.max(before.ns, now.ns)
      const bars = kept.map((p) => p.cycles / m.clock)
      const [wide, narrow] = [50, 24].map((cols) => drawing(bars, [...kept.map((p) => LABEL[p.id]), 'together'], kept.map((p) => HUE[p.id]), most, cols))
      const c = computer('What one instruction costs')
      const show = (upTo: number, tone?: Tone): BoardPanel => ({
        id: 'cost', kind: 'board', wide, narrow,
        tones: { [`b${upTo}`]: tone ?? 'now' },
        hide: Array.from({ length: bars.length + 1 }, (_, i) => i).filter((i) => i > upTo).flatMap((i) => [`n${i}`, `b${i}`, `v${i}`]),
      })
      let sum = 0
      kept.forEach((p, i) => {
        sum += p.cycles
        c.step(p.title, p.why, [show(i)], { result: `CPI so far: ${round(sum)}` })
      })
      const gain = before.ns / now.ns
      c.step(`CPI ${round(now.cpi)}, so ${round(now.ns)} ns for one instruction`, fix === 'none'
        ? `The clock alone promised ${round(1 / m.clock)} ns. Look for the longest bar: only there is much to be won.`
        : `Before it was ${round(before.ns)} ns, so the machine is ${round(gain)} times as fast. ${fix === 'clock' ? 'Memory did not get faster: a trip still takes the same ns, and so it now costs twice as many cycles.' : fix === 'branches' ? 'A short bar has been removed, so little is won.' : 'The longest bars have become half as long.'}`,
      [show(bars.length, 'done')], { result: `CPI = ${kept.map((p) => round(p.cycles)).join(' + ')} = ${round(now.cpi)}` })
      return c.done()
    },
  }),
}
