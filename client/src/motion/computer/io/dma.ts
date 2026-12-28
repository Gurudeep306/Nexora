/* DMA: who has the bus, what the processor still pays, and how often the controller must be started. */
import { view, type Views } from '../../compiler/view.ts'
import { computer, type Tone } from '../picture.ts'
import { busCycles, refills, type Mode } from '../rules/io.ts'

const tidy = (v: number, n = 2) => +v.toFixed(n)
const formula = (...tex: string[]) => ({ id: 'f', kind: 'formula' as const, lines: tex.map((t, i) => ({ id: `l${i}`, tex: t })) })
const [WORDS, GAP, CYCLES] = [4, 5, 24]
const SAY: Record<Mode, [string, string]> = {
  burst: ['The whole block at once', 'The controller waits until the block is complete and then keeps the bus until the last word is over. It is the fastest way to move a block, but the processor stands still all the time.'],
  steal: ['One cycle, then give it back', 'As soon as one word is ready, the controller takes the bus for one cycle. The processor loses only this one and goes on.'],
  hidden: ['Only when nobody needs the bus', 'The controller waits for a cycle in which the processor is busy inside itself. The processor loses nothing, but words may have to wait.'],
}

export const dma: Views = {
  /** The bus, cycle by cycle, in the three modes. */
  bus: view<{ mode?: Mode }>({
    controls: (d) => [{ kind: 'choice', key: 'mode', label: 'Mode', options: [['burst', 'burst'], ['steal', 'cycle stealing'], ['hidden', 'transparent']], value: d?.mode ?? 'burst' }],
    make: (_, input) => {
      const mode = input.mode as Mode
      const cs = busCycles(mode, WORDS, GAP, CYCLES)
      const moves = cs.flatMap((x, t) => (x.owner === 'dma' ? [t] : []))
      const c = computer('Who has the bus?')
      const rows = (to: number) => [{ id: 'l', kind: 'line' as const, max: CYCLES, ticks: [0, 4, 8, 12, 16, 20, 24].map((at) => ({ at, label: String(at) })), rows: [
        { id: 'dev', name: 'Word ready', bars: Array.from({ length: WORDS }, (_, i) => (i + 1) * GAP).filter((t) => t <= to).map((t, i) => ({ id: `w${i}`, from: t - 1, to: t, label: '', tag: '', tone: 'seen' as Tone })) },
        { id: 'dma', name: 'Controller', bars: moves.filter((t) => t < to).map((t) => ({ id: `m${t}`, from: t, to: t + 1, label: '', tag: '', tone: 'now' as Tone })) },
        { id: 'cpu', name: 'Processor', bars: cs.flatMap((x, t) => (t < to && x.owner === 'cpu' ? [{ id: `c${t}`, from: t, to: t + 1, label: '', tag: '' }] : [])) },
        { id: 'wait', name: 'It has to wait', bars: cs.flatMap((x, t) => (t < to && x.waits ? [{ id: `x${t}`, from: t, to: t + 1, label: '', tag: '', tone: 'bad' as Tone }] : [])) },
      ] }]
      const lost = (to: number) => cs.slice(0, to).filter((x) => x.waits).length
      c.step('The processor uses the bus', 'It fetches and loads in three cycles out of four. In the fourth it works inside. Meanwhile the device collects its first word.', rows(4))
      c.step(...SAY[mode], rows(moves[0] + 1), { result: `Word 1 moves in cycle ${moves[0] + 1}` })
      for (let i = 1; i < WORDS; i++) c.step(`Word ${i + 1}`, mode === 'burst' ? 'The bus is not given back in between. No time is lost by handing it over.' : mode === 'steal' ? 'Between two words the processor could work. It is slowed down, not stopped.' : 'Again a cycle in which the bus was free.', rows(moves[i] + 1), { result: `${lost(moves[i] + 1)} cycle${lost(moves[i] + 1) === 1 ? '' : 's'} lost for the processor` })
      c.step(`All ${WORDS} words are in memory`, 'The controller sends one interrupt for the whole block. No instruction of the processor has touched the words.', rows(CYCLES), { result: `${lost(CYCLES)} cycles lost in ${CYCLES}` })
      return c.done()
    },
  }),
  /** Start, transfer, end: the share of the processor's time. */
  'dma-share': view<{ mhz: number; start: number; end: number; kbs: number; block: number }>({
    controls: (d) => [{ kind: 'number', key: 'block', label: 'Block, KB', min: 1, max: 64, step: 1, value: d.block }],
    make: (d, input) => {
      const block = Number(input.block)
      const cycles = d.start + d.end
      const pays = cycles / d.mhz
      const takes = (block / d.kbs) * 1e6
      const c = computer('What DMA costs')
      // To scale the two marks would be too thin to see, so the picture gives them a width of their own.
      const p = (n: number) => ({ id: 'l', kind: 'line' as const, max: 100, rows: [
        { id: 'cpu', name: 'Processor for the disk', bars: [...(n > 0 ? [{ id: 's', from: 0, to: 6, label: '', tag: '', tone: (n === 1 ? 'now' : undefined) as Tone | undefined }] : []), ...(n > 2 ? [{ id: 'e', from: 94, to: 100, label: '', tag: '', tone: (n === 3 ? 'now' : undefined) as Tone | undefined }] : [])] },
        { id: 'dma', name: 'Controller and disk', bars: n > 1 ? [{ id: 'd', from: 0, to: 100, label: `${block} KB`, tone: (n === 2 ? 'now' : 'done') as Tone }] : [] },
      ] })
      c.step(`Start: ${d.start} cycles`, 'The processor tells the controller where in memory, how much, and in which direction. Then it is free.', [p(1)])
      c.step('The transfer runs by itself', `The disk gives ${d.kbs} KB a second. This decides how long the block takes, not the processor.`, [p(2), formula(String.raw`T = \frac{${block}\ \text{KB}}{${d.kbs}\ \text{KB/s}} = \now{${tidy(takes)}\ \mu\text{s}}`)])
      c.step(`End: ${d.end} cycles`, 'One interrupt says that the block is there. In a strict drawing both marks would be too thin to see.', [p(3), formula(String.raw`\frac{${d.start} + ${d.end}}{${d.mhz}\ \text{MHz}} = \now{${tidy(pays)}\ \mu\text{s}}`)])
      c.step('Share of the processor', 'The disk is busy all the time, so the next block follows at once. In each stretch of this length the processor pays once.', [p(4), formula(String.raw`\frac{${tidy(pays)}}{${tidy(takes)}} = \now{${tidy((pays / takes) * 100, 3)}\%}`)], { result: `${tidy((pays / takes) * 100, 3)}% of its time` })
      return c.done()
    },
  }),
  /** From stolen cycles to bits a second. */
  steal: view<{ mhz: number; percent: number; bytes: number }>({
    controls: (d) => [
      { kind: 'number', key: 'mhz', label: 'Processor, MHz', min: 1, max: 8, value: d.mhz },
      { kind: 'choice', key: 'percent', label: 'Stolen', options: [['0.5', '0.5%'], ['1', '1%'], ['2', '2%']], value: String(d.percent) },
      { kind: 'choice', key: 'bytes', label: 'In one cycle', options: [['1', '1 byte'], ['4', '4 bytes'], ['8', '8 bytes']], value: String(d.bytes) },
    ],
    make: (_, input) => {
      const [mhz, percent, bytes] = [Number(input.mhz), Number(input.percent), Number(input.bytes)]
      const gap = 100 / percent
      const [all, stolen] = [mhz * 1e6, Math.round(mhz * 1e4 * percent)]
      const c = computer('Stolen cycles')
      const p = (n: number) => ({ id: 'l', kind: 'line' as const, max: 1000, ticks: [0, 200, 400, 600, 800, 1000].map((at) => ({ at, label: String(at) })), rows: [{ id: 's', name: '1,000 cycles, the stolen ones', bars: Array.from({ length: n }, (_, i) => ({ id: `s${i}`, from: (i + 1) * gap - 8, to: (i + 1) * gap, label: '', tag: '', tone: 'now' as Tone })) }] })
      c.step('Every now and then one cycle', `${percent}% means one cycle out of ${gap}. The marks are drawn wider than they are.`, [p(1000 / gap)])
      c.step('How many in a second?', `The processor has ${all.toLocaleString('en-IN')} cycles in a second.`, [p(1000 / gap), formula(String.raw`${all} \times ${percent / 100} = \now{${stolen}}\ \text{stolen cycles/s}`)])
      c.step('Each one carries bits', `One stolen cycle moves ${bytes} byte${bytes > 1 ? 's' : ''}. The question usually wants bits.`, [p(1000 / gap), formula(String.raw`${all} \times ${percent / 100} = ${stolen}\ \text{cycles/s}`, String.raw`${stolen} \times ${bytes} \times 8 = \now{${stolen * bytes * 8}}\ \text{bits/s}`)], { result: `${(stolen * bytes * 8).toLocaleString('en-IN')} bits a second` })
      return c.done()
    },
  }),
  /** A count register that is too small for the file. */
  count: view<{ kb: number; bits: number }>({
    controls: (d) => [
      { kind: 'number', key: 'kb', label: 'File, KB', min: 40, max: 300, step: 10, value: d.kb },
      { kind: 'choice', key: 'bits', label: 'Count register', options: [['15', '15 bits'], ['16', '16 bits'], ['17', '17 bits']], value: String(d.bits) },
    ],
    make: (_, input) => {
      const [kb, bits] = [Number(input.kb), Number(input.bits)]
      const [bytes, most] = [kb * 1024, 2 ** bits - 1]
      const n = refills(bytes, bits)
      const c = computer('The count register runs down')
      const p = (k: number) => ({ id: 'l', kind: 'line' as const, max: bytes, rows: [{ id: 'f', name: `${kb} KB`, bars: Array.from({ length: k }, (_, i) => ({ id: `t${i}`, from: i * most, to: Math.min(bytes, (i + 1) * most), label: String(i + 1), tag: '', tone: (i === k - 1 ? 'now' : 'done') as Tone })) }] })
      c.step(`The largest count is ${most}`, `The register has ${bits} bits, and the largest number in them is all ones. Zero means that nothing is left.`, [p(0), formula(String.raw`2^{${bits}} - 1 = \now{${most}}`)])
      c.step('One start, one piece', 'The controller moves this many bytes, reaches 0 and gives the bus back. The processor has to load the register again.', [p(1)], { result: `${most} bytes done` })
      if (n > 1) c.step('Again, until the file is over', bytes % most ? 'The last piece is smaller than the others, but it needs a start of its own as well.' : 'The last piece fits exactly.', [p(n), formula(String.raw`\left\lceil \frac{${kb} \times 1024}{${most}} \right\rceil = \now{${n}}`)], { result: `${n} times` })
      else c.step('That was all', 'The file is smaller than the largest count.', [p(1), formula(String.raw`\left\lceil \frac{${bytes}}{${most}} \right\rceil = \now{1}`)], { result: 'Once' })
      return c.done()
    },
  }),
}
