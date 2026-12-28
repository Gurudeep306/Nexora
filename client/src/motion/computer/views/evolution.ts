/* How computers evolved (docs/gate/coa/BEYOND.md, chapter 13). The machines are in ../beyond/rules/. */
import { view, type Views } from '../../compiler/view.ts'
import type { Panel, Tone } from '../../network/picture.ts'
import { baby, HIGHEST_FACTOR, highestFactor, step } from '../beyond/rules/baby.ts'
import { CHIPS, doubling, ERAS, human, timeFor } from '../beyond/rules/eras.ts'
import { shrink } from '../beyond/rules/scaling.ts'
import { computer, type BoardPanel, type Drawing } from '../picture.ts'

const ENIAC = ERAS.find((e) => e.id === 'eniac')!

/* -------------------------------------------- a program made of cables */

const PLUGS: Drawing = {
  cols: 60, rows: 21,
  parts: [
    { id: 'in', shape: 'box', at: [1, 8, 12, 5], name: 'Card reader', short: 'Cards', hue: 'io' },
    { id: 'mul', shape: 'box', at: [23, 1, 14, 5], name: 'Multiplier', hue: 'alu' },
    { id: 'acc', shape: 'box', at: [23, 14, 14, 5], name: 'Accumulator', hue: 'register' },
    { id: 'out', shape: 'box', at: [47, 8, 12, 5], name: 'Card punch', short: 'Punch', hue: 'io' },
  ],
  wires: [
    { id: 'in-acc', pts: [[7, 13], [7, 17], [23, 17]], arrow: 'end' },
    { id: 'in-mul', pts: [[7, 8], [7, 3], [23, 3]], arrow: 'end' },
    { id: 'mul-acc', pts: [[30, 6], [30, 14]], arrow: 'end' },
    { id: 'acc-out', pts: [[37, 17], [53, 17], [53, 13]], arrow: 'end' },
  ],
}
const PLUGS_NARROW: Drawing = {
  cols: 23, rows: 33,
  parts: [
    { id: 'in', shape: 'box', at: [6, 0, 11, 5], name: 'Card reader', short: 'Cards', hue: 'io' },
    { id: 'mul', shape: 'box', at: [11, 9, 12, 5], name: 'Multiplier', hue: 'alu' },
    { id: 'acc', shape: 'box', at: [0, 18, 12, 5], name: 'Accumulator', hue: 'register' },
    { id: 'out', shape: 'box', at: [6, 27, 11, 5], name: 'Card punch', short: 'Punch', hue: 'io' },
  ],
  wires: [
    { id: 'in-acc', pts: [[6, 2.5], [2.5, 2.5], [2.5, 18]], arrow: 'end' },
    { id: 'in-mul', pts: [[17, 2.5], [20, 2.5], [20, 9]], arrow: 'end' },
    { id: 'mul-acc', pts: [[17, 14], [17, 20.5], [12, 20.5]], arrow: 'end' },
    { id: 'acc-out', pts: [[2.5, 23], [2.5, 29.5], [6, 29.5]], arrow: 'end' },
  ],
}
const CABLES = ['in-acc', 'in-mul', 'mul-acc', 'acc-out']

export const views: Views = {
  /** ENIAC: another problem means other cables. */
  cables: view<{ a: number; b: number }>({
    make: ({ a, b }) => {
      const c = computer('A program made of cables')
      const show = (there: string[], o: Partial<BoardPanel>): Panel[] => [{ id: 'plugs', kind: 'board', wide: PLUGS, narrow: PLUGS_NARROW, hide: CABLES.filter((x) => !there.includes(x)), ...o }]
      const add = ['in-acc', 'acc-out']
      const mul = ['in-mul', 'mul-acc', 'acc-out']
      c.step('The first problem: add', 'Thick cables lead from unit to unit. They say where each number goes, so the cables are the program.', show(add, { tones: { 'in-acc': 'seen', 'acc-out': 'seen' } }))
      c.step(`${a} and ${b} go in`, `The accumulator keeps a number and adds the next one to it. One addition takes ${human(ENIAC.add)}.`, show(add, { tones: { acc: 'now' }, values: { acc: String(a + b) }, tokens: [{ id: 'n', name: `${a}, ${b}`, via: ['in-acc'] }] }), { result: `${human(timeFor(1000, ENIAC))} for a thousand additions` })
      c.step('The sum comes out', 'So far this machine is wonderful: nothing in the world was faster.', show(add, { tones: { out: 'now', acc: 'seen' }, values: { acc: String(a + b), out: String(a + b) }, tokens: [{ id: 'r', name: String(a + b), via: ['acc-out'] }] }))
      c.step('Now a new problem: multiply', 'The way of the numbers must change. Somebody stops the machine and pulls the cables out.', show([], { tones: { acc: 'gone', mul: 'gone', in: 'gone', out: 'gone' } }))
      c.step('People plug, the machine waits', 'New cables are set and thousands of switches are turned, following a plan on paper. This could take days, and then the errors had to be found.', show(mul, { tones: { 'in-mul': 'now', 'mul-acc': 'now', 'acc-out': 'seen' } }), { result: 'Days of work for the next program' })
      c.step('It runs again', `The answer is there in an instant. The machine was never the slow part: changing its program was.`, show(mul, { tones: { mul: 'seen', acc: 'seen', out: 'now' }, values: { mul: String(a * b), acc: String(a * b), out: String(a * b) }, tokens: [{ id: 'm', name: String(a * b), via: ['acc-out'] }] }))
      return c.done()
    },
  }),

  /** The same change when the program stands in memory: one word is written. */
  words: view<{ a: number; b: number }>({
    controls: (d) => [
      { kind: 'number', key: 'a', label: 'First number', min: 1, max: 99, value: d.a },
      { kind: 'number', key: 'b', label: 'Second number', min: 1, max: 99, value: d.b },
      { kind: 'choice', key: 'to', label: 'Change “add” into', options: [['subtract', 'subtract'], ['multiply', 'multiply']] },
    ],
    make: (_, input) => {
      const [a, b] = [Number(input.a), Number(input.b)]
      const after = input.to === 'multiply' ? a * b : a - b
      const c = computer('The same change, made in memory')
      const show = (at: string, op: string, answer: string, tones: Record<string, Tone>): Panel[] => [{
        id: 'mem', kind: 'memory',
        cells: [['1', 'fetch word 5'], ['2', `${op} word 6`], ['3', 'store in word 7'], ['4', 'stop'], ['5', String(a)], ['6', String(b)], ['7', answer]].map(([addr, v]) => ({ addr, v, tone: tones[addr] })),
        pointers: [{ id: 'ci', name: 'next', at }],
      }]
      c.step('The program is a list of words', 'Words 1 to 4 are instructions, words 5 to 7 are numbers. They stand in the same memory, and nothing in the wiring says what the program is.', show('1', 'add', '', { 1: 'now' }))
      c.step('The machine follows the list', 'It fetches word 1, does it, fetches word 2, and so on. The result goes into word 7.', show('4', 'add', String(a + b), { 5: 'seen', 6: 'seen', 7: 'now' }), { result: `${a} + ${b} = ${a + b}` })
      c.step('A new problem: change one word', `“add” becomes “${input.to}”. That is a write to memory, like any other: thousandths of a second instead of days.`, show('1', input.to, '', { 2: 'now' }))
      c.step('Run it again', 'No cable was touched. The hardware is the same, and it is a different machine now.', show('4', input.to, String(after), { 2: 'seen', 7: 'now' }), { result: `${a} ${input.to === 'multiply' ? '×' : '−'} ${b} = ${after}` })
      return c.done()
    },
  }),

  /** How the first program tests one divisor: subtract until it goes below zero. The real lines, run by the real rules. */
  divide: view<{ tries: string[] }>({
    controls: (d) => [{ kind: 'choice', key: 'pair', label: 'Number and divisor', options: d.tries.map((t) => [t, t.replace('/', ' by ')]) }],
    problems: (d) => (d.tries.some((t) => { const [a, b] = t.split('/').map(Number); return !(b >= 1 && a / b < 4) }) ? ['a number may hold its divisor three times at most'] : []),
    make: (_, input) => {
      const [a, by] = input.pair.split('/').map(Number)
      const m = baby(highestFactor(a, by))
      while (m.ci !== 4) step(m)
      const c = computer(`Does ${by} divide ${a}?`)
      const lines = HIGHEST_FACTOR.filter(([l]) => l >= 5 && l <= 9)
      const plain: Record<number, string> = { 5: `fetch the number ${a}`, 6: `take ${by} away`, 7: 'below zero? skip a line', 8: 'go back to line 6', 9: `put ${by} back` }
      const show = (at: number, tone: Tone): Panel[] => [
        { id: 'mem', kind: 'memory', cells: lines.map(([l]) => ({ addr: String(l), v: plain[l], tone: l === at ? tone : undefined })), pointers: [{ id: 'ci', name: 'line', at: String(at) }] },
        { id: 'acc', kind: 'table', beside: true, cols: ['Accumulator'], rows: [{ id: 'v', cells: [String(m.acc).replace('-', '−')], tone: tone === 'bad' ? 'seen' : m.acc < 0 ? 'bad' : 'now' }] },
      ]
      for (;;) {
        const did = step(m)
        const { at, acc } = did
        if (at === 5) c.step(`The accumulator holds ${acc}`, 'This machine can only subtract, so it tests a divisor the way a child would: take it away again and again.', show(5, 'now'))
        else if (at === 6) c.step(acc < 0 ? `One too many: −${-acc}` : `${acc} is left`, acc < 0 ? 'Now the accumulator is negative. That is the sign that the divisor no longer fits.' : `The machine has taken ${by} away.`, show(6, 'now'))
        else if (at === 7 && did.jumped) c.step('Below zero, so skip', 'This is the only question the machine can ask. The answer is yes, so it leaves out line 8.', show(7, 'now'))
        else if (at === 8) c.step('Not below zero, so go back', 'Line 7 did not skip, so line 8 sends the machine back to line 6. This is a loop: the same words used again.', show(8, 'now'))
        else if (at === 9) {
          c.step(`The remainder is ${acc}`, acc ? `Something is left, so ${by} is not a factor. The program makes the divisor one smaller and begins again.` : `Nothing is left, so ${by} divides ${a}. It started from the largest divisor, so the first hit is the highest factor.`, show(9, 'now'), { result: acc ? `${by} does not divide ${a}` : `${by} divides ${a}` })
          return c.done()
        }
      }
    },
  }),

  /** The same switch, opened by iron that moves or by nothing that moves. */
  switch: view<Record<string, never>>({
    controls: () => [{ kind: 'choice', key: 'kind', label: 'Made as', options: [['relay', 'a relay'], ['valve', 'a valve']] }],
    make: (_, { kind }) => {
      const relay = kind === 'relay'
      const inner = relay ? 'Coil' : 'Grid'
      const way = relay ? 'Contact' : 'Vacuum'
      const wide: Drawing = {
        cols: 58, rows: 16,
        parts: [
          { id: 'in', shape: 'switch', at: [1, 1, 8, 4], name: 'Input', hue: 'control' },
          { id: 'pull', shape: 'box', at: [23, 1, 14, 4], name: inner, hue: 'control' },
          { id: 'power', shape: 'box', at: [1, 11, 10, 4], name: 'Power', hue: 'io' },
          { id: 'way', shape: 'box', at: [23, 11, 14, 4], name: way, hue: 'alu' },
          { id: 'out', shape: 'box', at: [47, 11, 10, 4], name: 'Output', hue: 'io' },
        ],
        wires: [
          { id: 'in-pull', pts: [[9, 3], [23, 3]], arrow: 'end' },
          { id: 'pull-way', pts: [[30, 5], [30, 11]], arrow: 'end' },
          { id: 'power-way', pts: [[11, 13], [23, 13]] },
          { id: 'way-out', pts: [[37, 13], [47, 13]], arrow: 'end' },
        ],
      }
      const narrow: Drawing = {
        cols: 30, rows: 24,
        parts: [
          { id: 'in', shape: 'switch', at: [0, 1, 8, 4], name: 'Input', hue: 'control' },
          { id: 'pull', shape: 'box', at: [16, 1, 13, 4], name: inner, hue: 'control' },
          { id: 'power', shape: 'box', at: [0, 10, 9, 4], name: 'Power', hue: 'io' },
          { id: 'way', shape: 'box', at: [16, 10, 13, 4], name: way, hue: 'alu' },
          { id: 'out', shape: 'box', at: [16, 19, 13, 4], name: 'Output', hue: 'io' },
        ],
        wires: [
          { id: 'in-pull', pts: [[8, 3], [16, 3]], arrow: 'end' },
          { id: 'pull-way', pts: [[22.5, 5], [22.5, 10]], arrow: 'end' },
          { id: 'power-way', pts: [[9, 12], [16, 12]] },
          { id: 'way-out', pts: [[22.5, 14], [22.5, 19]], arrow: 'end' },
        ],
      }
      const c = computer(relay ? 'A relay' : 'A valve')
      const show = (o: Partial<BoardPanel>): Panel[] => [{ id: 'sw', kind: 'board', wide, narrow, ...o }]
      const open = relay ? 'open' : 'blocked'
      const shut = relay ? 'closed' : 'free'
      c.step('Input 0: nothing passes', relay ? 'A spring holds the two metal ends apart. There is a gap, so no current reaches the output.' : 'The wire at the left is hot and sends out electrons. The grid in their way pushes them back.', show({ values: { in: '0', pull: 'off', way: open, out: '0' }, bits: { 'in-pull': 0, 'pull-way': 0, 'power-way': 1, 'way-out': 0 } }))
      c.step(relay ? 'Input 1: the coil is a magnet now' : 'Input 1: the grid stops pushing', relay ? 'A little current runs round the coil. That makes a magnet, and it pulls a piece of iron.' : 'Only the voltage of the grid changes. No part of the valve has to move.', show({ values: { in: '1', pull: relay ? 'pulls' : 'lets go', way: open, out: '0' }, tones: { pull: 'now' }, bits: { 'in-pull': 1, 'pull-way': 1, 'power-way': 1, 'way-out': 0 } }))
      c.step(relay ? 'The iron moves, the gap closes' : 'The electrons fly across', relay ? 'Iron has weight. It takes time to get going and to come back, and every click wears it a little.' : 'Electrons weigh almost nothing. That is why a valve is thousands of times faster than a relay.', show({ values: { in: '1', pull: relay ? 'pulls' : 'lets go', way: shut, out: '1' }, tones: { way: 'now', out: 'seen' }, bits: { 'in-pull': 1, 'pull-way': 1, 'power-way': 1, 'way-out': 1 } }), { result: 'A small input switches a new, full-strength output' })
      return c.done()
    },
  }),

  /** One job for every machine. Each mark on the line is a thousand times the one before. */
  race: view<Record<string, never>>({
    controls: () => [{ kind: 'choice', key: 'n', label: 'Additions', options: [['1000', 'a thousand'], ['1000000', 'a million'], ['1000000000', 'a billion']], value: '1000000' }],
    make: (_, input) => {
      const n = Number(input.n)
      const runs = [{ id: 'you', name: 'You, 10 s each', add: 10 }, ...ERAS.map((e) => ({ id: e.id, name: e.name, add: e.add })), { id: 'now', name: 'Today', add: 1 / 3e9 }]
      return scale({
        title: 'One job, every machine', low: -7, ticks: [[1e-6, '1 µs'], [1e-3, '1 ms'], [1, '1 s'], [1e3, '17 min'], [1e6, '12 days'], [1e9, '32 years']],
        rows: runs.map((r) => ({ id: r.id, name: r.name, v: n * r.add, label: long(n * r.add) })),
        say: {
          you: ['You, with pencil and paper', 'Say one addition takes you ten seconds, with no food and no sleep.'],
          z3: ['Relays: the Z3 of 1941', `One addition takes ${human(ERAS[0].add)}. The iron in the relays has to move.`],
          mark1: ['Shafts and relays: the Mark I of 1944', 'Three additions a second, on wheels that a long shaft keeps in step.'],
          eniac: ['Valves: ENIAC of 1945', `One addition takes ${human(ENIAC.add)}. Nothing moves but electrons, and the bar jumps.`],
          now: ['Today, one core of a laptop', 'Say it has three billion ticks a second and does just one addition in each. It really does several.'],
        },
      })
    },
  }),

  /** The size of one switch, on the same kind of line. */
  size: view<Record<string, never>>({
    make: () => {
      const m1 = Math.sqrt((120e-6 / 16e9))
      return scale({
        title: 'One switch, four sizes', low: -8.5, ticks: [[1e-7, '100 nm'], [1e-5, '10 µm'], [1e-3, '1 mm'], [1e-1, '10 cm']],
        rows: [
          { id: 'valve', name: 'Valve', v: 0.05, label: '5 cm' },
          { id: 'single', name: 'Transistor', v: 0.005, label: '5 mm' },
          { id: 'line', name: 'On the 4004', v: 10e-6, label: '10 µm' },
          { id: 'm1', name: 'On the M1', v: m1, label: `${Math.round(m1 * 1e9)} nm` },
        ],
        say: {
          valve: ['A valve, about as long as your thumb', 'It has a heater inside, a glass bulb round it and a socket below.'],
          single: ['One transistor in its own case, 1950s', 'No heater and no glass. The part that switches is much smaller still: most of what you see is the case.'],
          line: ['A line on the 4004 chip, 1971', 'Now the transistors are drawn on the silicon itself. The finest lines are a tenth of a hair wide.'],
          m1: ['The room for one transistor on the M1, 2020', 'Divide the area of the chip by its 16 billion transistors. Each has a square of this side, with its share of the wires.'],
        },
      })
    },
  }),

  /** Many parts, each of them good, make a machine that hardly runs. */
  faults: view<Record<string, never>>({
    controls: () => [
      { kind: 'choice', key: 'n', label: 'Parts', options: [['1800', '1,800'], ['18000', '18,000'], ['180000', '180,000']], value: '1800' },
      { kind: 'choice', key: 'life', label: 'One part lasts', options: [['100000', '100,000 h'], ['1000000', '1,000,000 h']] },
    ],
    make: (_, input) => {
      const [n, life] = [Number(input.n), Number(input.life)]
      const gap = life / n
      const span = 168
      const c = computer('How long does it run?')
      const shown = Math.min(Math.ceil(span / gap), 24)
      const cut = shown * gap < span
      const show = (upto: number): Panel[] => [
        { id: 'week', kind: 'lanes', span, unit: 'h', ticks: [0, 24, 48, 72, 96, 120, 144, 168], rows: [{ id: 'm', name: 'Machine' }],
          bars: Array.from({ length: upto }, (_, i) => ({ id: `r${i}`, row: 'm', from: i * gap, to: Math.max(i * gap + 0.2, Math.min(span, (i + 1) * gap) - 1), name: '', tone: 'done' as const })) },
        { id: 'sum', kind: 'formula', lines: [{ id: 'f', tex: String.raw`\frac{${life.toLocaleString('en').replaceAll(',', '{,}')}\text{ h}}{${n.toLocaleString('en').replaceAll(',', '{,}')}} = ${Number(gap.toPrecision(2))}\text{ h}` }] },
      ]
      c.step('It starts, and then one part fails', `Each part is good: it lasts ${life.toLocaleString('en')} hours on average. But there are ${n.toLocaleString('en')} of them, and any one can stop the work.`, show(1), { result: `About ${human(gap * 3600)} from one fault to the next` })
      if (shown > 1) c.step('One week', `Find the part, change it, start again. ${cut ? `After ${shown} faults the week has hardly begun.` : 'Each gap is a fault.'}`, show(shown), { result: `About ${Math.round(span / gap).toLocaleString('en')} faults in a week` })
      else c.step('One week', 'A whole week can pass without a fault.', show(1))
      return c.done()
    },
  }),

  /** Transistors on a chip, year by year; each step up is ten times as many. */
  growth: view<Record<string, never>>({
    controls: () => [
      { kind: 'choice', key: 'a', label: 'From', options: [0, 2, 4].map((i) => [String(i), CHIPS[i].name]) },
      { kind: 'choice', key: 'b', label: 'To', options: [5, 7, 9].map((i) => [String(i), CHIPS[i].name]), value: '9' },
    ],
    make: (_, input) => {
      const [a, b] = [CHIPS[Number(input.a)], CHIPS[Number(input.b)]]
      const years = doubling(a, b)
      const c = computer('Transistors on one chip')
      const y = (t: number) => Math.log10(t)
      const show = (upto: number, line: boolean): Panel[] => [{
        id: 'p', kind: 'plot', x: { label: 'year', min: 1968, max: 2028, ticks: [1970, 1980, 1990, 2000, 2010, 2020] }, y: { label: 'zeros behind the 1', min: 3, max: 11, ticks: [3, 5, 7, 9, 11] },
        lines: line ? [{ id: 'l', points: [[a.year, y(a.transistors)], [b.year, y(b.transistors)]], tone: 'seen', dash: true }] : [],
        points: CHIPS.slice(0, upto).map((k) => ({ id: k.name, x: k.year, y: y(k.transistors), label: k === a || k === b ? k.name : undefined, tone: k === a || k === b ? 'now' : 'done' })),
      }]
      c.step('1971: the first dot', `The 4004 has ${CHIPS[0].transistors.toLocaleString('en')} transistors. Read the scale at the left with care: 3 means a thousand, 6 a million, 9 a billion.`, show(1, false))
      c.step('Each chip has far more than the last', 'On this scale a steady doubling is a straight line. The dots of fifty years lie close to one.', show(CHIPS.length, false))
      c.step(`${a.name} to ${b.name}`, `${b.year - a.year} years, and ${Math.round(b.transistors / a.transistors).toLocaleString('en')} times as many. That is ${Math.log2(b.transistors / a.transistors).toFixed(1)} doublings.`, show(CHIPS.length, true), { result: `Doubled about every ${years.toFixed(1)} years` })
      return c.done()
    },
  }),

  /** One bit of today's main memory: a switch and a tiny store of charge. */
  cell: view<Record<string, never>>({
    controls: () => [{ kind: 'choice', key: 'v', label: 'Store', options: [['1', '1'], ['0', '0']] }, { kind: 'choice', key: 'fresh', label: 'Refresh in time', options: [['yes', 'yes'], ['no', 'no']] }],
    make: (_, input) => {
      const one = input.v === '1'
      const wide: Drawing = {
        cols: 50, rows: 19,
        parts: [
          { id: 'row', shape: 'box', at: [18, 0, 14, 4], name: 'Row wire', hue: 'control' },
          { id: 'col', shape: 'box', at: [0, 10, 11, 4.5], name: 'Bit wire', hue: 'io' },
          { id: 'sw', shape: 'box', at: [18, 10, 14, 4.5], name: 'Transistor', hue: 'alu' },
          { id: 'cap', shape: 'box', at: [38, 10, 12, 4.5], name: 'Capacitor', hue: 'memory' },
        ],
        wires: [
          { id: 'row-sw', pts: [[25, 4], [25, 10]], arrow: 'end' },
          { id: 'col-sw', pts: [[11, 12.2], [18, 12.2]] },
          { id: 'sw-cap', pts: [[32, 12.2], [38, 12.2]] },
        ],
      }
      const narrow: Drawing = {
        cols: 30, rows: 27,
        parts: [
          { id: 'row', shape: 'box', at: [0, 9.5, 11, 4], name: 'Row wire', hue: 'control' },
          { id: 'col', shape: 'box', at: [16, 0, 13, 4.5], name: 'Bit wire', hue: 'io' },
          { id: 'sw', shape: 'box', at: [16, 9.5, 13, 4.5], name: 'Transistor', hue: 'alu' },
          { id: 'cap', shape: 'box', at: [16, 19, 13, 4.5], name: 'Capacitor', hue: 'memory' },
        ],
        wires: [
          { id: 'row-sw', pts: [[11, 11.5], [16, 11.5]], arrow: 'end' },
          { id: 'col-sw', pts: [[22.5, 4.5], [22.5, 9.5]] },
          { id: 'sw-cap', pts: [[22.5, 14], [22.5, 19]] },
        ],
      }
      const c = computer('One bit in one transistor')
      const full = one ? 'full' : 'empty'
      const show = (cap: string, on: boolean, o: Partial<BoardPanel> = {}): Panel[] => [{ id: 'cell', kind: 'board', wide, narrow, values: { row: on ? '1' : '0', sw: on ? 'closed' : 'open', col: on ? (o.values?.col ?? input.v) : 'free', cap }, bits: { 'row-sw': on ? 1 : 0 }, tones: o.tones, tokens: o.tokens }]
      c.step(`Write a ${input.v}`, `The row wire closes the switch. The bit wire ${one ? 'fills the capacitor with charge' : 'lets the charge of the capacitor flow out'}.`, show(full, true, { tones: { cap: 'now' }, tokens: [{ id: 'q', name: input.v, via: ['sw-cap'] }] }))
      c.step('Open the switch: it is kept', `Nothing holds the ${input.v} but the charge itself, closed in behind an open switch.`, show(full, false, { tones: { cap: 'seen' } }))
      c.step('But the switch leaks', one ? 'Charge slips away, a little all the time. Soon full and empty look the same.' : 'An empty capacitor has nothing to lose, but the machine cannot know which cells are empty. It treats all alike.', show(one ? 'half full' : 'empty', false, { tones: { cap: one ? 'bad' : 'seen' } }))
      if (input.fresh === 'yes') c.step('Refresh: read it and write it back', 'Before it is too late, each row is read and written again. This goes on many times a second, all day, in every computer.', show(full, true, { tones: { cap: 'done' }, tokens: [{ id: 'q', name: input.v, via: ['sw-cap'] }] }), { result: `Still ${input.v}` })
      else c.step('No refresh', one ? 'Now the capacitor is empty. A read finds 0, and nobody notices the mistake.' : 'Here nothing is lost, by luck: the value was 0. Try it with a 1.', show('empty', true, { values: { col: '0' }, tones: { cap: one ? 'bad' : 'done' } }), { result: one ? 'The 1 has become a 0' : 'Still 0' })
      return c.done()
    },
  }),

  /** One instruction set, small and large machines: the same addition of 32 bits, 1, 2 or 4 bytes at a time. */
  widths: view<{ a: number; b: number }>({
    controls: (d) => [
      { kind: 'number', key: 'a', label: 'A', min: 0, max: 99_999_999, value: d.a, step: 1_111_111 },
      { kind: 'number', key: 'b', label: 'B', min: 0, max: 99_999_999, value: d.b, step: 1_111_111 },
      { kind: 'choice', key: 'w', label: 'Adder', options: [['1', '1 byte wide'], ['2', '2 bytes'], ['4', '4 bytes']] },
    ],
    make: (_, input) => {
      const [a, b, w] = [Number(input.a), Number(input.b), Number(input.w)]
      const hex = (v: number, i: number) => Math.floor(v / 256 ** i % 256).toString(16).toUpperCase().padStart(2, '0')
      const passes = 4 / w
      const c = computer(`Add 32 bits, ${w} byte${w > 1 ? 's' : ''} at a time`)
      const size = 256 ** w
      const sum = a + b
      const show = (done: number): Panel[] => {
        const now = (i: number) => Math.floor(i / w) === done - 1
        const row = (id: string, name: string, v: number, blank: boolean) => ({ id, name, rule: id === 's', cells: [3, 2, 1, 0].map((i) => ({ id: `${id}${i}`, v: blank && i >= done * w ? '' : hex(v, i), tone: now(i) ? ('now' as const) : i < done * w ? ('done' as const) : undefined })) })
        return [{ id: 'sum', kind: 'bits', rows: [row('a', 'A', a, false), row('b', 'B', b, false), row('s', 'A + B', sum, true)] }]
      }
      c.step('Two numbers of 32 bits', `They stand in memory as four bytes each, written here in base 16. The adder of this model takes ${w === 4 ? 'all four at once' : `${w} byte${w > 1 ? 's' : ''} at a time`}.`, show(0))
      for (let p = 1; p <= passes; p++) {
        const carry = Math.floor(((a % size ** p) + (b % size ** p)) / size ** p)
        c.step(passes === 1 ? 'One pass, all four bytes' : `Pass ${p}`, passes === 1 ? 'A wide adder costs more money. It is done in one go.' : carry ? 'The sum is too large for this piece, so a 1 is carried into the next pass.' : p < passes ? 'It fits, so nothing is carried. The next piece follows.' : 'The last piece. The program never notices that it was done in pieces.', show(p), p === passes ? { result: `${sum.toLocaleString('en')}, after ${passes} pass${passes > 1 ? 'es' : ''}` } : {})
      }
      return c.done()
    },
  }),

  /** Smaller, faster and no hotter, until the voltage cannot fall. */
  wall: view<{ steps: number }>({
    controls: () => [
      { kind: 'choice', key: 'stuck', label: 'Voltage stops falling', options: [['never', 'never'], ['3', 'after step 3'], ['5', 'after step 5']], value: '3' },
      { kind: 'choice', key: 'hold', label: 'The clock then', options: [['run', 'keeps rising'], ['hold', 'stays']] },
    ],
    make: (d, input) => {
      const g = shrink(d.steps, { stuck: input.stuck === 'never' ? undefined : Number(input.stuck), hold: input.hold === 'hold' })
      const c = computer('Smaller and smaller')
      const x = (v: number) => (v >= 10 ? Math.round(v).toLocaleString('en') : Number(v.toFixed(2)).toString())
      g.forEach((now, i) => {
        const free = input.stuck === 'never' || i <= Number(input.stuck)
        const seen = g.slice(0, i + 1)
        c.step(
          i === 0 ? 'The chip we start from' : `Step ${i}: every side × 0.7`,
          i === 0 ? 'Everything is counted against this chip: one unit of area, one unit of clock, one unit of heat.' : free ? `Twice the transistors fit. The voltage falls too, so each needs only half the power. The heat of the chip stays.` : input.hold === 'hold' ? 'Twice the transistors, but the voltage is stuck. Even with a clock that stands still, the heat grows.' : 'The voltage is stuck and the clock still rises. Now the heat of the chip doubles at each step.',
          [
            { id: 'p', kind: 'plot', x: { label: 'step', min: 0, max: d.steps, ticks: g.map((k) => k.step) }, y: { label: 'against the first chip', min: 0, max: 18, ticks: [0, 4, 8, 12, 16] },
              lines: [
                { id: 'clock', name: 'clock', points: seen.map((k) => [k.step, k.clock]), tone: 'seen' },
                { id: 'power', name: 'heat', points: seen.map((k) => [k.step, k.power]), tone: now.power > 1.01 ? 'bad' : 'done' },
              ] },
            { id: 't', kind: 'table', cols: ['Transistors', 'Voltage', 'Clock', 'Heat'], rows: [{ id: 'r', cells: [now.count, now.voltage, now.clock, now.power].map((v) => `× ${x(v)}`), tones: [undefined, free ? undefined : 'bad', undefined, now.power > 1.01 ? 'bad' : 'done'] }] },
          ],
          { result: i ? `Heat × ${x(now.power)}` : undefined },
        )
      })
      return c.done()
    },
  }),

  /** Two slow cores against one fast one. */
  pair: view<Record<string, never>>({
    controls: () => [{ kind: 'number', key: 'f', label: 'Clock and voltage, %', min: 50, max: 100, value: 80, step: 5 }, { kind: 'number', key: 'n', label: 'Cores', min: 1, max: 4, value: 2 }],
    make: (_, input) => {
      const [f, n] = [Number(input.f) / 100, Number(input.n)]
      const c = computer('One fast core, or more slow ones')
      const pct = (v: number) => `${Math.round(v * 100)}%`
      const show = (k: number): Panel[] => [{ id: 'l', kind: 'line', max: 4, ticks: [0, 1, 2, 3, 4].map((v) => ({ at: v, label: pct(v) })), rows: [
        { id: 'w1', name: 'Work, 1 fast', bars: [{ id: 'a', from: 0, to: 1, label: '100%', tone: 'seen' }] },
        { id: 'p1', name: 'Heat, 1 fast', bars: [{ id: 'b', from: 0, to: 1, label: '100%', tone: 'seen' }] },
        { id: 'w2', name: `Work, ${n} slower`, bars: k > 0 ? [{ id: 'c', from: 0, to: n * f, label: pct(n * f), tone: 'now' }] : [] },
        { id: 'p2', name: `Heat, ${n} slower`, bars: k > 1 ? [{ id: 'd', from: 0, to: n * f ** 3, label: pct(n * f ** 3), tone: n * f ** 3 > 1.05 ? 'bad' : 'done' }] : [] },
      ] }]
      c.step('One core at full speed', 'Its work and its heat are our measure: 100% each.', show(0))
      c.step(`${n} core${n > 1 ? 's' : ''} at ${pct(f)}`, `Each does ${pct(f)} of the work. If the job can be shared, that makes ${n} × ${pct(f)}.`, show(1), { result: `${pct(n * f)} of the work` })
      c.step('And the heat?', `Heat goes with the clock and with the square of the voltage. Both are at ${pct(f)}, so each core makes only ${pct(f ** 3)}.`, show(2), { result: `${pct(n * f)} of the work for ${pct(n * f ** 3)} of the heat` })
      return c.done()
    },
  }),
}

/** Seconds as a person says them, years too. */
const long = (s: number) => (s >= 2 * 365.25 * 86400 ? `${Math.round(s / (365.25 * 86400))} years` : human(s))

/** Values so far apart that each mark on the line is many times the one before. One row a step. */
function scale(o: { title: string; low: number; ticks: [number, string][]; rows: { id: string; name: string; v: number; label: string }[]; say: Record<string, [title: string, why: string]> }) {
  const at = (v: number) => Math.log10(v) - o.low
  const max = Math.max(...o.rows.map((r) => at(r.v)), at(o.ticks.at(-1)![0])) + 0.6
  const c = computer(o.title)
  o.rows.forEach((now, i) => {
    const before = o.rows[i - 1]
    const less = before && before.v / now.v
    c.step(o.say[now.id][0], o.say[now.id][1], [{
      id: 'l', kind: 'line', max, ticks: o.ticks.map(([v, label]) => ({ at: at(v), label })),
      rows: o.rows.map((r, k) => ({ id: r.id, name: r.name, bars: k <= i ? [{ id: `${r.id}b`, from: 0, to: Math.max(at(r.v), 0.1), label: r.label, tone: k === i ? 'now' as const : 'seen' as const }] : [] })),
    }], { result: less ? `${now.label}: ${less >= 100 ? Math.round(less).toLocaleString('en') : Number(less.toPrecision(2))} times less than the one before` : now.label })
  })
  return c.done()
}
