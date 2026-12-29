/* What a transfer costs the processor: one period, one byte, or a whole block. */
import { view, type Views } from '../../compiler/view.ts'
import { computer, type Tone } from '../picture.ts'

const tidy = (v: number, n = 2) => +v.toFixed(n)
const formula = (...tex: string[]) => ({ id: 'f', kind: 'formula' as const, lines: tex.map((t, i) => ({ id: `l${i}`, tex: t })) })

export const cost: Views = {
  /** An interrupt every `period`: what is left for the program. Parts of the overhead in order. */
  share: view<{ unit: string; period: number; parts: { name: string; takes: number }[] }>({
    controls: (d) => [{ kind: 'number', key: 'period', label: `One interrupt every (${d.unit})`, min: d.period / 2, max: d.period * 2, step: d.period / 4, value: d.period }],
    make: (d, input) => {
      const period = Number(input.period)
      const lost = d.parts.reduce((a, p) => a + p.takes, 0)
      const max = period * 2
      const c = computer('One period')
      const bars = (from: number, n: number, id: string) => {
        let t = from
        return d.parts.slice(0, n).map((p, i) => ({ id: `${id}${i}`, from: t, to: (t += p.takes), label: p.name, tag: '', tone: i === n - 1 ? ('now' as Tone) : undefined }))
      }
      const p = (n: number, rest: boolean, second = false) => ({ id: 'l', kind: 'line' as const, max, ticks: [0, period, max].map((at) => ({ at, label: `${at}` })), rows: [
        { id: 'h', name: 'Interrupt', bars: [...bars(0, n, 'a'), ...(second ? bars(period, d.parts.length, 'b').map((b) => ({ ...b, tone: undefined })) : [])] },
        { id: 'm', name: 'Program', bars: rest ? [{ id: 'm1', from: lost, to: period, label: 'works', tag: '', tone: 'done' as Tone }, ...(second ? [{ id: 'm2', from: period + lost, to: max, label: 'works', tag: '', tone: 'done' as Tone }] : [])] : [] },
      ] })
      let sum = 0
      d.parts.forEach((x, i) => {
        sum += x.takes
        c.step(x.name, `This takes ${x.takes} ${d.unit}, and in this time the program stands still.`, [p(i + 1, false)], { result: `${sum} ${d.unit} so far` })
      })
      c.step('The rest belongs to the program', `The next interrupt comes only after ${period} ${d.unit}. Until then the program has the processor for itself.`, [p(d.parts.length, true)], { result: `${period - lost} ${d.unit} of work` })
      c.step('It repeats', 'Every period looks the same, so one period is enough to know the share for all time.', [p(d.parts.length, true, true), formula(String.raw`\text{lost} = \frac{\text{overhead}}{\text{period}} = \frac{${lost}}{${period}} = \now{${tidy((lost / period) * 100)}\%}`, String.raw`\text{left} = \now{${tidy(100 - (lost / period) * 100)}\%}`)], { result: `${tidy(100 - (lost / period) * 100)}% for the program` })
      return c.done()
    },
  }),
  /** One byte: waiting for it, or being called. */
  gain: view<{ rate: number; overhead: number }>({
    controls: (d) => [
      { kind: 'number', key: 'rate', label: 'Device, KB/s', min: 5, max: 50, step: 5, value: d.rate },
      { kind: 'number', key: 'over', label: 'Interrupt, µs', min: 2, max: 12, value: d.overhead },
    ],
    make: (_, input) => {
      const [rate, over] = [Number(input.rate), Number(input.over)]
      const each = 1000 / rate
      const c = computer('Wait or be called')
      const p = (loop: number, call: boolean) => ({ id: 'l', kind: 'line' as const, max: 200, ticks: [0, 50, 100, 150, 200].map((at) => ({ at, label: String(at) })), rows: [
        { id: 'dev', name: 'Device makes a byte', bars: [{ id: 'd', from: 0, to: each, label: `${tidy(each)} µs`, tone: 'seen' as Tone }] },
        { id: 'loop', name: 'Processor, waiting loop', bars: loop ? [{ id: 'w', from: 0, to: each, label: 'busy', tone: 'now' as Tone }] : [] },
        { id: 'call', name: 'Processor, interrupt', bars: call ? [{ id: 'i', from: each - over, to: each, label: '', tag: '', tone: 'now' as Tone }] : [] },
      ] })
      c.step('How long does one byte take?', `The device makes ${rate} thousand bytes in a second. So one byte takes a thousandth of a second divided by ${rate}.`, [p(0, false), formula(String.raw`\frac{1}{${rate} \times 10^3\ \text{per s}} = \now{${tidy(each)}\ \mu\text{s}}`)])
      c.step('With a waiting loop', 'The program asks “ready?” until the byte is there. It is busy for the whole time, although it does nothing useful.', [p(1, false)], { result: `${tidy(each)} µs of the processor for one byte` })
      c.step('With an interrupt', 'The processor works on something else and is called once. Only the interrupt itself costs time.', [p(1, true), formula(String.raw`\text{gain} = \frac{${tidy(each)}}{${over}} = \now{${tidy(each / over)}}`)], { result: `${tidy(each / over)} times less` })
      return c.done()
    },
  }),
  /** n bytes, by a loop of instructions or by DMA. */
  move: view<{ before: number; loop: { line: string; takes: number }[]; setup: number; each: number }>({
    controls: () => [{ kind: 'number', key: 'n', label: 'Bytes', min: 100, max: 1000, step: 100, value: 500 }],
    make: (d, input) => {
      const n = Number(input.n)
      const one = d.loop.reduce((a, l) => a + l.takes, 0)
      const [soft, hard] = [d.before + n * one, d.setup + n * d.each]
      const c = computer('A loop or DMA')
      const t = (k: number) => ({ id: 't', kind: 'table' as const, cols: ['Once for each byte', 'Cycles'], rows: [...d.loop.map((l, i) => ({ id: `r${i}`, cells: [l.line, String(l.takes)], tone: i === k ? ('now' as Tone) : undefined })), { id: 'sum', cells: ['together', k >= d.loop.length ? String(one) : ''], tone: k === d.loop.length ? ('now' as Tone) : undefined }] })
      const p = (a: boolean, b: boolean) => ({ id: 'l', kind: 'line' as const, max: 7000, ticks: [0, 2000, 4000, 6000].map((at) => ({ at, label: String(at) })), rows: [{ id: 'a', name: 'Loop', bars: a ? [{ id: 'x', from: 0, to: soft, label: String(soft), tone: 'now' as Tone }] : [] }, { id: 'b', name: 'DMA', bars: b ? [{ id: 'y', from: 0, to: hard, label: String(hard), tone: 'done' as Tone }] : [] }] })
      c.step('One turn of the loop', 'Load and store go to memory or to the device, so they take longer than the others.', [t(0), p(false, false)])
      c.step(`${one} cycles for one byte`, `Only ${d.loop[0].takes + d.loop[1].takes} of them move the byte. The rest is counting and jumping.`, [t(d.loop.length), p(false, false)])
      c.step(`The loop for ${n} bytes`, `The ${d.before} lines before the loop run once.`, [t(d.loop.length), p(true, false)], { result: `${d.before} + ${n} × ${one} = ${soft} cycles` })
      c.step(`DMA for ${n} bytes`, `The controller counts by itself and needs no instructions. Each byte takes ${d.each} cycles, after ${d.setup} cycles of preparation.`, [t(d.loop.length), p(true, true)], { result: `${d.setup} + ${n} × ${d.each} = ${hard} cycles, ${tidy(soft / hard, 1)} times faster` })
      return c.done()
    },
  }),
}
