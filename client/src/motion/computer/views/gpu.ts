/* Inside a GPU (docs/gate/coa/BEYOND.md, chapter 15). What the hardware does is in ../beyond/rules/gpu.ts. */
import { view, type Views } from '../../compiler/view.ts'
import type { Cell, Panel, Tone } from '../../network/picture.ts'
import { DOERS, lockstep, share, systolic, takeTurns, timeOn, type Lane, type Stmt } from '../beyond/rules/gpu.ts'
import { computer } from '../picture.ts'

const big = (n: number) => (n >= 1e9 ? `${+(n / 1e9).toPrecision(3)} billion` : n >= 1e6 ? `${+(n / 1e6).toPrecision(3)} million` : n.toLocaleString('en-US'))
const step = (text: string): Stmt => ({ text, run: () => {} })

export const views: Views = {
  /** How many sums a screen asks for. */
  screen: view<{ sums: number }>({
    controls: () => [
      { kind: 'choice', key: 'size', label: 'Screen', options: [['1920x1080', 'full HD'], ['3840x2160', '4K']] },
      { kind: 'choice', key: 'hz', label: 'Pictures a second', options: [['60', '60'], ['120', '120'], ['240', '240']] },
    ],
    make: ({ sums }, input) => {
      const [w, h] = input.size.split('x').map(Number)
      const hz = Number(input.hz)
      const c = computer('What a screen asks for')
      const rows = [['Pixels', `${w.toLocaleString('en-US')} × ${h.toLocaleString('en-US')}`, (w * h).toLocaleString('en-US')], ['Pixels in a second', `× ${hz}`, big(w * h * hz)], ['Sums in a second', `× ${sums}`, big(w * h * hz * sums)], ['Time for one pixel', `1 s / ${big(w * h * hz)}`, `${+(1e9 / (w * h * hz)).toPrecision(2)} ns`]]
      const show = (n: number): Panel[] => [{ id: 't', kind: 'table', cols: ['', '', ''], rows: rows.map((r, i) => ({ id: `r${i}`, cells: i < n ? r : [r[0], '', ''], tone: i === n - 1 ? ('now' as const) : undefined })) }]
      c.step('Count the pixels', 'Each has a colour of its own.', show(1))
      c.step('And again for the next picture', `${hz} times a second everything is worked out anew, also where nothing moved.`, show(2))
      c.step('A colour is not one sum', `Light, shadow and material take some hundred sums for each pixel. The figure counts with ${sums}.`, show(3), { result: `${big(w * h * hz * sums)} sums a second` })
      c.step('One after the other?', 'So little time one worker would have for each pixel. A core at 4 GHz has about four cycles in a nanosecond.', show(4), { result: `${rows[3][2]} for each pixel` })
      return c.done()
    },
  }),

  /** The nearest one stays, whatever the order. */
  nearer: view<{ red: [number, number, number]; blue: [number, number, number] }>({
    controls: () => [{ kind: 'choice', key: 'order', label: 'Drawn first', options: [['red', 'the far one'], ['blue', 'the near one']] }],
    make: ({ red, blue }, input) => {
      const N = 12
      const things: Record<string, { at: [number, number, number]; name: string; tone: Tone }> = { red: { at: red, name: 'F', tone: 'bad' }, blue: { at: blue, name: 'N', tone: 'now' } }
      const far = Array<number>(N).fill(Infinity)
      const colour = Array<string>(N).fill('')
      const c = computer('Whoever is nearer stays')
      const show = (): Panel[] => [{ id: 'b', kind: 'bits', heads: Array.from({ length: N }, (_, i) => String(i + 1)), rows: [
        { id: 'c', name: 'Colour', cells: colour.map((v, i): Cell => ({ id: `c${i}`, v, tone: v === 'F' ? 'bad' : v === 'N' ? 'now' : undefined })) },
        { id: 'd', name: 'Distance', cells: far.map((v, i): Cell => ({ id: `d${i}`, v: v === Infinity ? '∞' : String(v), tone: v === Infinity ? 'gone' : undefined })) },
      ] }]
      c.step('One row of the screen', 'For each pixel there are two notes: its colour, and how far away that colour is. At first everything is endlessly far.', show())
      for (const id of input.order === 'red' ? ['red', 'blue'] : ['blue', 'red']) {
        const { at: [from, to, dist], name } = things[id]
        let lost = 0
        for (let i = from - 1; i < to; i++) if (dist < far[i]) { far[i] = dist; colour[i] = name } else lost++
        c.step(`The ${id === 'red' ? 'far' : 'near'} triangle, distance ${dist}`, lost ? `It asks for pixels ${from} to ${to}. In ${lost} of them something nearer stands already, so they stay as they are.` : `It asks for pixels ${from} to ${to}. Everywhere it is nearer than what is noted, so it gets them all.`, show())
      }
      c.step('The order does not matter', 'Draw them the other way round: the row is the same. So the triangles need not be sorted.', show(), { result: `${colour.filter((v) => v === 'N').length} pixels near, ${colour.filter((v) => v === 'F').length} far` })
      return c.done()
    },
  }),

  /** Fixed places are good for one mixture of work only. */
  split: view<{ units: number; corners: number; work: number }>({
    make: ({ units, corners, work }) => {
      const mixes = [4, 8, 16, 28, 32, 48, 64, 80, 96]
      const run = (n: number, split?: number) => share({ corner: n, pixel: work - n }, units, split).length
      const c = computer('The same work, mixed differently')
      const show = (pool: boolean, mark?: number): Panel[] => [{ id: 'p', kind: 'plot', x: { label: `corner jobs out of ${work}`, min: 0, max: 100, ticks: [0, 20, 40, 60, 80, 100] }, y: { label: 'steps for one picture', min: 0, max: 28, ticks: [0, 5, 10, 15, 20, 25] },
        lines: [{ id: 'f', points: mixes.map((n): [number, number] => [n, run(n, corners)]), tone: 'bad', name: 'two kinds' }, ...(pool ? [{ id: 's', points: mixes.map((n): [number, number] => [n, run(n)]), tone: 'done' as const, name: 'one kind' }] : [])],
        points: mark ? [{ id: 'm', x: mark, y: run(mark, corners), label: String(run(mark, corners)), tone: 'now' }] : [] }]
      // Both kinds have the same to do for each place.
      const best = (work * corners) / units
      c.step(`${corners} places for corners, ${units - corners} for pixels`, `Best when one job in ${work / best} is a corner job. That is the mixture somebody had in mind when the chip was drawn.`, show(false, best), { result: `${run(best, corners)} steps at best` })
      c.step('Many small triangles', `With ${mixes.at(-1)} corner jobs the pixel places have hardly anything to do, and everybody waits for the ${corners}.`, show(false, mixes.at(-1)), { result: `${run(mixes.at(-1)!, corners)} steps` })
      c.step('One kind of place for all', 'Now it hardly matters what the work is. Only the first few steps differ: pixels cannot begin before their corners.', show(true), { result: `${Math.min(...mixes.map((n) => run(n)))} to ${Math.max(...mixes.map((n) => run(n)))} steps for every mixture` })
      return c.done()
    },
  }),

  /** Who runs and who waits, warp by warp. */
  turns: view<{ wait: number }>({
    controls: () => [{ kind: 'number', key: 'n', label: 'Warps', min: 1, max: 8, value: 4 }],
    make: ({ wait }, input) => {
      const n = Number(input.n)
      const code = [{ text: 'load', load: true }, { text: '×' }, { text: '+' }, { text: 'load', load: true }, { text: '+' }, { text: 'store' }]
      const beats = takeTurns(code, n, wait)
      const c = computer('One row of lanes, several warps')
      const work = beats.flatMap((b, i) => (b.warp === null ? [] : [{ id: `x${i}`, row: `w${b.warp}`, from: i, to: i + 1, tone: 'now' as const }]))
      const waits = beats.flatMap((b, i) => (b.warp !== null && code[b.op!].load ? [{ id: `m${i}`, row: `w${b.warp}`, from: i + 1, to: i + 1 + wait, tone: 'gone' as const }] : []))
      const used = work.length
      const show = (all: boolean): Panel[] => [{ id: 'l', kind: 'lanes', span: 64, unit: 'cycle', ticks: [0, 16, 32, 48, 64], rows: Array.from({ length: n }, (_, w) => ({ id: `w${w}`, name: `Warp ${w + 1}` })), bars: all ? [...waits, ...work] : work }]
      c.step('When each warp has the lanes', 'A blue piece is one instruction for 32 lanes. In each cycle only one warp can have them.', show(false))
      c.step('And when it waits for memory', `Dashed: the ${wait} cycles after a load. ${n > 1 ? 'Somebody else uses the lanes in the meantime.' : 'Nobody else is there, so the lanes stand still.'}`, show(true), { result: `The lanes work in ${used} of ${beats.length} cycles: ${Math.round((used / beats.length) * 100)}%` })
      return c.done()
    },
  }),

  /** Sixteen values in two warps, as they come or sorted first. */
  sorted: view<{ values: number[]; width: number }>({
    controls: () => [{ kind: 'choice', key: 'how', label: 'The values', options: [['asis', 'as they come'], ['sorted', 'sorted first']] }],
    make: ({ values, width }, input) => {
      const list = input.how === 'sorted' ? [...values].sort((a, b) => a - b) : values
      const code: Stmt[] = [step('load v'), { text: 'v > 50?', when: (l) => l.v > 50, then: ['a', 'b', 'c'].map(step), other: ['p', 'q', 'r'].map(step) }, step('store')]
      const warps = Array.from({ length: values.length / width }, (_, w) => list.slice(w * width, (w + 1) * width))
      const runs = warps.map((v) => lockstep(code, v.map((x): Lane => ({ v: x }))))
      const c = computer(`Two warps of ${width} lanes`)
      const show = (upto: number): Panel[] => warps.map((v, w): Panel => {
        const { beats } = runs[w]
        return { id: `w${w}`, kind: 'bits', title: `Warp ${w + 1}`, beside: w > 0, rows: [{ id: 'v', name: 'v', cells: v.map((x, i): Cell => ({ id: `v${i}`, v: String(x), tone: x > 50 ? 'now' : 'seen' })) }, ...Array.from({ length: 9 }, (_, b) => ({ id: `b${b}`, name: String(b + 1), cells: v.map((_, i): Cell => { const on = b < upto && beats[b]?.mask[i]; return { id: `c${b}-${i}`, v: on ? '•' : '', tone: b >= beats.length ? 'gone' : on ? 'done' : undefined } }) }))] }
      })
      const most = Math.max(...runs.map((r) => r.beats.length))
      const total = runs.reduce((a, r) => a + r.beats.length, 0)
      c.step('Two groups of values', input.how === 'sorted' ? 'Small ones went to the first warp, large ones to the second. Each warp is of one mind.' : 'In both warps some values are above 50 and some below.', show(0))
      c.step('Load and compare', 'So far all lanes do the same. Each row below is one instruction, a point is a lane that works.', show(2))
      c.step('The two ways', input.how === 'sorted' ? 'Each warp walks one way only. The other one is skipped for all.' : 'Each warp walks both ways, one after the other. In each half of the time a part of the lanes holds still.', show(most), { result: `${runs.map((r) => r.beats.length).join(' + ')} = ${total} instructions` })
      return c.done()
    },
  }),

  /** Loops that end at different times: the slowest lane decides. */
  loops: view<{ rounds: number[] }>({
    controls: () => [{ kind: 'number', key: 'long', label: 'Rounds of the last lane', min: 1, max: 12, value: 10 }],
    make: ({ rounds }, input) => {
      const all = [...rounds, Number(input.long)]
      const most = Math.max(...all)
      const c = computer('Eight lanes in one loop')
      const show = (upto: number): Panel[] => [{ id: 'g', kind: 'bits', rows: Array.from({ length: 12 }, (_, r) => ({ id: `r${r}`, name: String(r + 1), cells: all.map((n, i): Cell => ({ id: `c${r}-${i}`, v: r < upto && r < n ? '•' : '', tone: r >= most ? 'gone' : r < upto && r < n ? (i === all.length - 1 && r >= Math.max(...rounds) ? 'bad' : 'done') : undefined })) })) }]
      const useful = all.reduce((a, b) => a + b, 0)
      c.step('Round 1', 'Each column is a lane, each row a round. Everybody works.', show(1))
      if (most > 3) c.step('Round 3', `${all.filter((n) => n < 3).length} of 8 lanes have finished and hold still. They cannot leave: the warp goes on together.`, show(3))
      c.step('Until the last one is done', `The warp needs as many rounds as its slowest lane: ${most}.`, show(most), { result: `${useful} useful rounds in ${most} × 8 = ${most * 8} places: ${Math.round((useful / (most * 8)) * 100)}%` })
      return c.done()
    },
  }),

  /** One neuron: nine products and their sum. */
  neuron: view<{ shapes: Record<string, string>; knows: string }>({
    controls: ({ shapes }) => [{ kind: 'choice', key: 'see', label: 'It sees', options: Object.keys(shapes).map((k): [string, string] => [k, k]) }],
    make: ({ shapes, knows }, input) => {
      const x = [...shapes[input.see]].map(Number)
      const w = [...shapes[knows]].map((v) => (v === '1' ? 1 : -1))
      const c = computer(`The neuron that knows the ${knows}`)
      const sum = (n: number) => x.slice(0, n).reduce((a, v, i) => a + v * w[i], 0)
      const sign = (v: number) => (v < 0 ? `−${-v}` : String(v))
      const show = (n: number): Panel[] => [{ id: 'b', kind: 'bits', heads: x.map((_, i) => String(i + 1)), rows: [
        { id: 'x', name: 'Point', cells: x.map((v, i): Cell => ({ id: `x${i}`, v: String(v), tone: v ? 'now' : undefined })) },
        { id: 'w', name: 'Weight', cells: w.map((v, i): Cell => ({ id: `w${i}`, v: v > 0 ? '1' : '−1' })) },
        { id: 'p', name: 'Product', cells: x.map((v, i): Cell => ({ id: `p${i}`, v: i < n ? sign(v * w[i]) : '', tone: i < n && v ? (w[i] > 0 ? 'done' : 'bad') : undefined })) },
      ] }, { id: 'f', kind: 'formula', lines: [{ id: 's', tex: n ? `\\text{sum} = ${sum(n)}` : '\\text{sum} = 0' }] }]
      c.step('Nine points, nine weights', `The points are what it sees, row by row. The weights are what it knows: 1 where the ${knows} has a point, −1 where it has none.`, show(0))
      c.step('Multiply each pair', 'A point where it should be counts for, a point in the wrong place counts against.', show(4))
      c.step('Add everything up', input.see === knows ? 'All points fit. No other shape gets as much from this neuron.' : 'Some points fit, some do not. Another neuron will have a larger sum.', show(9), { result: `Sum ${sign(sum(9))}` })
      return c.done()
    },
  }),

  /** Matrices grow, and with them the lead of the grid. */
  grow: view<{ sizes: number[] }>({
    make: ({ sizes }) => {
      const c = computer('Two square matrices, multiplied')
      const ticks = (n: number) => (n <= 8 ? systolic(Array.from({ length: n }, () => Array(n).fill(1)), Array.from({ length: n }, () => Array(n).fill(1))).ticks.length : 3 * n - 2)
      const show = (cols: number, row?: number): Panel[] => [{ id: 't', kind: 'table', cols: ['Size', 'Sums', 'One multiplier', 'Grid'], rows: sizes.map((n, i) => ({ id: `n${n}`, cells: [`${n} × ${n}`, big(n ** 3), cols > 0 ? `${big(n ** 3)} ticks` : '', cols > 1 ? `${ticks(n)} ticks` : ''], tone: i === row ? ('now' as const) : undefined })) }]
      c.step('How many sums?', 'Each of the n × n results needs n products. So twice the size means eight times the work.', show(0))
      c.step('One multiplier', 'It does one sum in a tick, so it needs as many ticks as there are sums.', show(1))
      c.step('A grid of n × n multipliers', 'The first numbers need some ticks to run in and the last ones to run out. In between everybody works: 3n − 2 ticks.', show(2, sizes.length - 1), { result: `About ${Number((sizes.at(-1)! ** 3 / ticks(sizes.at(-1)!)).toPrecision(3)).toLocaleString('en-US')} times fewer ticks at size ${sizes.at(-1)}` })
      return c.done()
    },
  }),

  /** Four steps of work on the card, with the data going home each time or staying there. */
  way: view<{ n: number; sums: number; rounds: number }>({
    controls: () => [{ kind: 'choice', key: 'how', label: 'The data', options: [['home', 'go home after each step'], ['stay', 'stay on the card']] }],
    make: ({ n, sums, rounds }, input) => {
      const t = timeOn(DOERS.card, n, sums)
      const ms = (s: number) => s * 1e3
      const one = ms(t.copy / 2)
      const work = ms(t.work)
      const bars: { id: string; row: string; from: number; to: number; tone: Tone }[] = []
      let at = 0
      const add = (row: string, len: number, tone: Tone) => { bars.push({ id: `${row}${bars.length}`, row, from: at, to: at + len, tone }); at += len }
      for (let r = 0; r < rounds; r++) {
        if (r === 0 || input.how === 'home') add('way', one, 'bad')
        add('card', work, 'now')
        if (r === rounds - 1 || input.how === 'home') add('way', one, 'bad')
      }
      const c = computer(`${rounds} steps on ${big(n)} numbers`)
      const span = Math.ceil(rounds * (2 * one + work))
      const show = (k: number): Panel[] => [{ id: 'l', kind: 'lanes', span, unit: 'ms', rows: [{ id: 'way', name: 'On the way' }, { id: 'card', name: 'Card works' }], bars: bars.slice(0, k) }]
      const first = input.how === 'home' ? 3 : 2
      const copies = bars.filter((b) => b.row === 'way').length
      c.step('The first step', `The way to the card takes ${one.toFixed(1)} ms, the work ${work.toFixed(1)} ms.${input.how === 'home' ? ' Then the result travels back.' : ' The result stays where it is.'}`, show(first))
      c.step(`All ${rounds} steps`, input.how === 'home' ? 'Again and again the same numbers travel both ways. The card waits more than half of the time.' : 'The numbers travel once in each direction. In between the card works without a break.', show(bars.length), { result: `${at.toFixed(0)} ms, ${copies} journeys` })
      return c.done()
    },
  }),
}
