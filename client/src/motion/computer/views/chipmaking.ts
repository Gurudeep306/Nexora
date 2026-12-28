/* How a chip is made (docs/gate/coa/BEYOND.md, chapter 17). The rules are in ../beyond/rules/fab.ts. */
import { view, type Views } from '../../compiler/view.ts'
import type { Panel } from '../../network/picture.ts'
import { clustered, contacts, finest, finWidth, good, leak, SHAPES, sheetWidth, type Shape } from '../beyond/rules/fab.ts'
import { computer } from '../picture.ts'

const en = (n: number) => n.toLocaleString('en-US')
const pct = (v: number) => `${+(100 * v).toPrecision(v < 0.1 ? 2 : 3)}%`
const SHAPE: Shape[] = ['flat', 'fin', 'sheets']

export const views: Views = {
  /** How tight each shape is, the shorter the gate. */
  tight: view<{ from: number; to: number }>({
    controls: () => [{ kind: 'number', key: 'nm', label: 'Length of the gate in nm', min: 10, max: 40, value: 14, step: 2 }],
    make: ({ from, to }, input) => {
      const at = Number(input.nm)
      const zeros = (s: Shape, nm: number) => -Math.log10(leak(s, nm))
      const c = computer('A short gate leaks')
      const show = (n: number): Panel[] => [{ id: 'p', kind: 'plot', x: { label: 'length of the gate in nm', min: from, max: to, ticks: [10, 20, 30, 40] }, y: { label: 'zeros: closed against open', min: 0, max: 6, ticks: [0, 1, 2, 3, 4, 5, 6] },
        lines: SHAPE.slice(0, n).map((s, i) => ({ id: s, name: SHAPES[s].name.toLowerCase(), tone: (['bad', 'seen', 'done'] as const)[i], points: Array.from({ length: to - from + 1 }, (_, k): [number, number] => [from + k, zeros(s, from + k)]) })),
        points: [{ id: 'you', x: at, y: zeros(SHAPE[n - 1], at), label: zeros(SHAPE[n - 1], at).toFixed(1), tone: 'now', drag: 'nm' }] }]
      const says = (s: Shape) => `At ${at} nm, 1 electron in ${en(Number((1 / leak(s, at)).toPrecision(2)))} gets through the closed gate.`
      c.step('The flat transistor', `More zeros are better: 5 means that a hundred thousand times less flows when it is closed. ${says('flat')}`, show(1))
      c.step('The fin', `Three sides instead of one. ${says('fin')}`, show(2))
      c.step('The sheets', `All round, and thinner. ${says('sheets')}`, show(3), { result: `${SHAPE.map((s) => zeros(s, at).toFixed(1)).join(', ')} zeros` })
      return c.done()
    },
  }),

  /** What the current has to run along. */
  width: view<{ high: number; thick: number; sheet: number }>({
    controls: () => [{ kind: 'number', key: 'fins', label: 'Fins', min: 1, max: 4, value: 2 }, { kind: 'number', key: 'wide', label: 'Width of a sheet in nm', min: 10, max: 60, value: 30, step: 5 }],
    make: ({ high, thick, sheet }, input) => {
      const [fins, wide] = [Number(input.fins), Number(input.wide)]
      const [f, s] = [finWidth(fins, high, thick), sheetWidth(3, wide, sheet)]
      const c = computer('How wide is the way?')
      const show = (n: number): Panel[] => [{ id: 't', kind: 'table', cols: ['', 'the gate touches', 'together'], rows: [
        { id: 'f', cells: [`${fins} ${fins === 1 ? 'fin' : 'fins'}, ${high} nm high`, `${fins} × (2 × ${high} + ${thick})`, `${f} nm`], tone: n === 1 ? 'now' as const : undefined },
        { id: 's', cells: n > 1 ? [`3 sheets, ${wide} nm wide`, `3 × 2 × (${wide} + ${sheet})`, `${s} nm`] : ['3 sheets', '', ''], tone: n === 2 ? 'now' as const : undefined },
      ] }]
      c.step('Along the fin', 'The current runs along every side that the gate touches: left, right and top. The height counts twice.', show(1), { result: `${f} nm` })
      c.step('Along the sheets', 'All four sides count, three times. And the width is free: a wide sheet for much current, a narrow one to save power. Fins come only as whole ones.', show(2), { result: `${f} nm against ${s} nm` })
      return c.done()
    },
  }),

  /** What light can still print. */
  finest: view<{ k: number; lights: { name: string; nm: number; na: number }[] }>({
    make: ({ k, lights }) => {
      const c = computer('How fine can light print?')
      const show = (n: number): Panel[] => [
        { id: 't', kind: 'table', cols: ['light', 'wavelength', 'opening', 'finest line'], rows: lights.map((l, i) => ({ id: `l${i}`, cells: [l.name, `${l.nm} nm`, String(l.na), i < n ? `${+finest(l.nm, l.na, k).toPrecision(2)} nm` : ''], tone: i === n - 1 ? 'now' as const : undefined })) },
        { id: 'f', kind: 'formula', lines: n ? [{ id: `f${n}`, tex: String.raw`R = ${k} \cdot \frac{${lights[n - 1].nm}}{${lights[n - 1].na}} \approx ${+finest(lights[n - 1].nm, lights[n - 1].na, k).toPrecision(2)}\text{ nm}` }] : [{ id: 'f0', tex: String.raw`R = k \cdot \frac{\text{wavelength}}{\text{opening}}` }] },
      ]
      c.step('Two ways to finer lines', `A shorter wavelength, or optics that collect light from a wider angle. The factor k stands for all other tricks; the figure uses ${k}.`, show(0))
      const says = ['Water between lens and wafer opens the angle wider than air could. It is the end of the road for this light.', 'Fourteen times shorter. Even with a smaller opening the lines are much finer.', 'The newest machines have larger mirrors and a wider angle.']
      lights.forEach((l, i) => c.step(l.name, says[i], show(i + 1), { result: `${+finest(l.nm, l.na, k).toPrecision(2)} nm` }))
      return c.done()
    },
  }),

  /** A pen against a stamp. */
  print: view<{ field: [number, number]; point: number; perSecond: number; fields: number }>({
    controls: () => [{ kind: 'choice', key: 'layers', label: 'Layers', options: [['1', '1 layer'], ['10', '10 layers'], ['80', '80 layers']] }],
    make: ({ field: [w, h], point, perSecond, fields }, input) => {
      const layers = Number(input.layers)
      const n = (w * 1e6 * h * 1e6) / point ** 2
      const s = n / perSecond
      const [hours, all] = [s / 3600, (s * fields * layers) / 86400]
      const c = computer('Draw it, or print it?')
      const rows = [['Points on one field', `${w} × ${h} mm, ${point} nm each`, `${+(n / 1e12).toPrecision(2)} million million`], ['One field, drawn', `${en(perSecond / 1e9)} billion points a second`, `${+(hours * 60).toPrecision(2)} min`], ['One wafer, drawn', `× ${fields} fields × ${layers} ${layers === 1 ? 'layer' : 'layers'}`, `${en(+all.toPrecision(2))} days`], ['One field, printed', 'the whole picture at once', 'a moment']]
      const show = (k: number): Panel[] => [{ id: 't', kind: 'table', cols: ['', '', ''], rows: rows.map((r, i) => ({ id: `r${i}`, cells: i < k ? r : [r[0], '', ''], tone: i === k - 1 ? 'now' as const : undefined })) }]
      c.step('Count the points', 'So many small points fit on the field that the machine lights at a time.', show(1))
      c.step('A very fast pen', 'Suppose a beam draws a billion points every second, one after the other.', show(2))
      c.step('For the whole wafer', 'And every layer again.', show(3), { result: `${en(+all.toPrecision(2))} days for one wafer` })
      c.step('Light does not count', 'Through a mask all points come at the same time. It makes no difference whether there are a thousand or a million million. That is why a chip with billions of transistors can be cheap.', show(4))
      return c.done()
    },
  }),

  /** Hundreds of steps must all go well. */
  chain: view<{ steps: number[] }>({
    controls: () => [{ kind: 'choice', key: 'ok', label: 'Each step goes well', options: [['0.99', 'each 99%'], ['0.999', 'each 99.9%'], ['0.9999', 'each 99.99%']] }],
    make: ({ steps }, input) => {
      const ok = Number(input.ok)
      const c = computer('One after the other')
      const show = (n: number): Panel[] => [{ id: 't', kind: 'table', cols: ['steps', 'all went well'], rows: steps.map((s, i) => ({ id: `s${s}`, cells: [String(s), i < n ? pct(ok ** s) : ''], tone: i === n - 1 ? 'now' as const : undefined })) }, { id: 'f', kind: 'formula', lines: [{ id: `f${n}`, tex: `${ok}^{${steps[n - 1]}} \\approx ${+(ok ** steps[n - 1]).toPrecision(2)}` }] }]
      steps.forEach((s, i) => c.step(`${s} ${s === 1 ? 'step' : 'steps'}`, i === 0 ? 'Sounds excellent.' : i < steps.length - 1 ? 'A chip is good only if no step went wrong. The shares multiply.' : ok < 0.9999 ? 'Hardly anything, or far too little, is left. What sounds excellent is not good enough here.' : 'Only so does it work. Nobody can say “good enough” anywhere on the way.', show(i + 1), { result: pct(ok ** s) }))
      return c.done()
    },
  }),

  /** The larger the chip, the fewer are whole. */
  yield: view<{ areas: number[] }>({
    controls: () => [{ kind: 'number', key: 'mm', label: 'Chip in mm²', min: 50, max: 850, value: 200, step: 50 }, { kind: 'choice', key: 'd', label: 'Faults per cm²', options: [['0.1', '0.1 per cm²'], ['0.2', '0.2 per cm²'], ['0.5', '0.5 per cm²']] }],
    make: ({ areas }, input) => {
      const [a, d] = [Number(input.mm), Number(input.d)]
      const c = computer('Large chips are seldom whole')
      const line = (f: (a: number, d: number) => number) => areas.map((x): [number, number] => [x, 100 * f(x, d)])
      const show = (n: number): Panel[] => [{ id: 'p', kind: 'plot', x: { label: 'area of a chip in mm²', min: 0, max: 900, ticks: [0, 200, 400, 600, 800] }, y: { label: 'good chips in %', min: 0, max: 100, ticks: [0, 25, 50, 75, 100] },
        lines: [{ id: 'e', name: 'like rain', points: line(good), tone: 'now' }, ...(n > 1 ? [{ id: 'm', name: 'in clusters', points: line(clustered), tone: 'seen' as const, dash: true }] : [])],
        points: [{ id: 'you', x: a, y: 100 * good(a, d), label: pct(good(a, d)), tone: 'now', drag: 'mm' }] }, { id: 'f', kind: 'formula', lines: [{ id: 'f', tex: String.raw`e^{-A \cdot D} = e^{-${+(a / 100).toFixed(2)} \cdot ${d}} \approx ${good(a, d).toFixed(2)}` }] }]
      c.step(`${a} mm²`, 'Double the area, and the shares multiply: half of a half is a quarter. So the curve falls fast at first.', show(1), { result: `${pct(good(a, d))} good` })
      c.step('In truth a little better', 'Faults like to come together. Two on the same chip spoil only one, so makers count with rules like the dashed one.', show(2), { result: `${pct(good(a, d))} to ${pct(clustered(a, d))}` })
      return c.done()
    },
  }),

  /** One large chip against four small ones: the silicon for one good processor. */
  split: view<{ one: number; four: number }>({
    controls: () => [{ kind: 'choice', key: 'd', label: 'Faults per cm²', options: [['0.1', '0.1 faults per cm²'], ['0.05', '0.05'], ['0.2', '0.2']] }],
    make: ({ one, four }, input) => {
      const d = Number(input.d)
      const [y1, y4] = [good(one, d), good(four, d)]
      const [c1, c4] = [one / y1, (4 * four) / y4]
      const c = computer('What does one good processor cost?')
      const rows = [['Silicon', `${one} mm²`, `4 × ${four} = ${4 * four} mm²`], ['Good ones', pct(y1), pct(y4)], ['Silicon for one that works', `${Math.round(c1)} mm²`, `${Math.round(c4)} mm²`]]
      const show = (n: number): Panel[] => [{ id: 't', kind: 'table', cols: ['', 'one large', 'four small'], rows: rows.map((r, i) => ({ id: `r${i}`, cells: i < n ? r : [r[0], '', ''], tone: i === n - 1 ? 'now' as const : undefined })) }]
      c.step('Four pieces need more', 'Each piece needs its own edge and its own contacts to the others.', show(1), { result: `${Math.round(100 * ((4 * four) / one - 1))}% more silicon` })
      c.step('But they are good more often', 'A fault throws away a small piece, not everything.', show(2))
      c.step('What counts', 'All the silicon that was paid for, divided by what works. The pieces are tested first, so only good ones are put together.', show(3), { result: `${Math.round(100 * (1 - c4 / c1))}% less` })
      return c.done()
    },
  }),

  /** Test first, or be sorry. */
  tested: view<{ share: number }>({
    controls: () => [{ kind: 'number', key: 'n', label: 'Chips in the package', min: 1, max: 16, value: 8 }],
    make: ({ share }, input) => {
      const n = Number(input.n)
      const c = computer('One bad one spoils them all')
      const show = (k: number): Panel[] => [{ id: 't', kind: 'table', cols: ['', 'good packages'], rows: [{ id: 'a', cells: ['put together untested', pct(share ** n)], tone: k === 1 ? 'bad' as const : undefined }, { id: 'b', cells: ['only tested chips', k > 1 ? 'nearly all' : ''], tone: k === 2 ? 'done' as const : undefined }] }, { id: 'f', kind: 'formula', lines: [{ id: 'f', tex: `${share}^{${n}} \\approx ${+(share ** n).toPrecision(2)}` }] }]
      c.step('Straight from the saw', `${pct(share)} of the chips are good. The package works only if all ${n} are.`, show(1), { result: `${pct(share ** n)} work` })
      c.step('Test each one first', 'Bad ones are sorted out while they are still cheap. Makers speak of a known good die.', show(2))
      return c.done()
    },
  }),

  /** How many wires go from chip to chip. */
  contacts: view<{ ways: { name: string; pitch: number }[]; area: number }>({
    make: ({ ways, area }) => {
      const c = computer('Contacts on one square millimetre')
      const show = (n: number): Panel[] => [{ id: 't', kind: 'table', cols: ['', 'apart', 'on 1 mm²', `on ${area} mm²`], rows: ways.map((w, i) => ({ id: `w${i}`, cells: i < n ? [w.name, `${w.pitch} µm`, en(Math.round(contacts(w.pitch))), en(Math.round(contacts(w.pitch) * area))] : [w.name, '', '', ''], tone: i === n - 1 ? 'now' as const : undefined })) }]
      const says = ['Balls of solder, a tenth of a millimetre apart. A hundred lines are not much between two halves of one processor.', 'Tiny posts of copper with a cap of solder. Half the distance gives four times as many.', 'No solder at all: two polished chips are laid together, and glass grows onto glass, copper onto copper.']
      ways.forEach((w, i) => c.step(w.name, says[i], show(i + 1), { result: `${en(Math.round(contacts(w.pitch)))} on a square millimetre` }))
      return c.done()
    },
  }),
}
