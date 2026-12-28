/* How computers evolved (docs/gate/coa/BEYOND.md, chapter 13). The machines are in ../beyond/rules/. */
import { view, type Views } from '../../compiler/view.ts'
import type { Panel, Tone } from '../../network/picture.ts'
import { baby, HIGHEST_FACTOR, highestFactor, step } from '../beyond/rules/baby.ts'
import { ERAS, human, timeFor } from '../beyond/rules/eras.ts'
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
}
