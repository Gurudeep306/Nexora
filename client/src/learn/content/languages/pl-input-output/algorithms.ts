import { trace } from '../../../engine/tracer'
import type { Algorithm, Inputs } from '../../../engine/types'
import { stories } from './stories'

/*
 * Reading input and printing output: five pictures. Typed characters wait in
 * a row, and each read takes its share. Where a language keeps the line end or
 * reads everything at once, the picture follows it. The code beside them is in
 * in/<language>.ts.
 */

const str = (inp: Inputs, k: string, d: string) => (typeof inp[k] === 'string' && (inp[k] as string).trim() ? (inp[k] as string).trim() : d)
const shown = (c: string) => (c === '\n' ? '⏎' : c === ' ' ? '␣' : c)
/** These hand you the line with its end still on it. */
const KEEPS = ['c', 'rust']

/* ── Page 1: in, through the program, out ── */

export const streams: Algorithm = {
  id: 'pl-io-streams',
  title: 'In, and out again',
  legend: { active: 'just arrived', done: 'done' },
  inputs: [{ name: 'name', label: 'Typed by the user', type: 'string', default: 'Asha' }],
  code: {},
  run: (inp) => {
    if (typeof inp.name === 'string' && !inp.name.trim()) throw new Error('Type a name first.')
    const name = str(inp, 'name', 'Asha')
    if ([...name].length > 12) throw new Error('Type a name of at most 12 characters.')
    return trace((t) => {
      const g = t.grid('flow', [[''], [''], ['']], { rowLabels: ['input', 'name', 'output'] })
      t.step('start', 'The program starts, gets to the read, and waits.')
      g.set(0, 0, `${name}⏎`)
      g.role(0, 0, 'active')
      t.step('start', 'Somebody types a name and presses Enter.')
      g.clear().set(1, 0, name)
      g.role(0, 0, 'done').role(1, 0, 'active').arrow([0, 0], [1, 0])
      t.step('read', 'Now the read is finished, and the line is in the variable.')
      const out = `Hello, ${name}!`
      t.ask({ q: 'What goes out now?', answer: out, wrong: [name] })
      g.clear().set(2, 0, out)
      g.role(0, 0, 'done').role(1, 0, 'done').role(2, 0, 'active').arrow([1, 0], [2, 0])
      t.print(out)
      t.step('write', 'The answer goes out. Another name would give another answer.')
    })
  },
}

/* ── Page 2: each read takes one line ── */

export const lines: Algorithm = {
  id: 'pl-io-lines',
  title: 'Each read takes one line',
  legend: { active: 'just read', dim: 'already taken' },
  inputs: [],
  code: {},
  run: (_, lang = 'python') =>
    trace((t) => {
      const keeps = KEEPS.includes(lang)
      const text = [...'Pune\nGoa\n']
      const a = t.array('input', text.map(shown), { label: 'input', inline: true })
      const v = t.grid('vars', [[''], ['']], { rowLabels: ['a', 'b'] })
      const taken = (n: number) => {
        a.clear()
        for (let k = 0; k < n; k++) a.role(k, 'dim')
      }
      t.step('start', lang === 'js' ? 'Two lines came in. ⏎ marks each line end, and split cuts there.' : 'Two lines are waiting. ⏎ marks the end of each.')
      taken(5)
      v.set(0, 0, keeps ? 'Pune⏎' : 'Pune')
      v.role(0, 0, 'active')
      t.step('first', keeps ? 'The first read takes everything up to the line end, and the line end too.' : lang === 'js' ? 'The first piece goes into a.' : 'The first read takes one line. The line end is dropped.')
      if (keeps) {
        v.set(0, 0, 'Pune')
        t.step('trim', 'So cut the line end off.')
      }
      t.ask({ q: 'What does b get?', answer: 'Goa', wrong: ['Pune', 'Both'] })
      taken(9)
      v.clear().set(1, 0, keeps ? 'Goa⏎' : 'Goa')
      v.role(1, 0, 'active')
      t.step('second', lang === 'js' ? 'The second piece goes into b.' : 'The next read carries on where the last one stopped.')
      if (keeps) {
        v.set(1, 0, 'Goa')
        t.step('trim2', 'And again.')
      }
      v.clear()
      t.print('Goa Pune')
      t.step('print', 'Both are in variables now, so you can print them in any order.')
    }),
}

/* ── Page 3: digits become a number ── */

export const numbers: Algorithm = {
  id: 'pl-io-numbers',
  title: 'From typed digits to numbers',
  legend: { active: 'just read', dim: 'already taken' },
  inputs: [],
  code: {},
  run: (_, lang = 'python') =>
    trace((t) => {
      const splits = lang === 'python' || lang === 'js' || lang === 'rust'
      const a = t.array('input', [...'12 30\n'].map(shown), { label: 'The input, waiting', index: false, dense: true })
      const v = t.grid('vars', [[''], ['']], { rowLabels: ['a', 'b'] })
      const taken = (n: number) => {
        a.clear()
        for (let k = 0; k < n; k++) a.role(k, 'dim')
      }
      t.step('start', splits ? 'One line, as text: digits, a space, digits. It is cut at the space.' : 'What was typed is text: digits, a space, digits.')
      taken(2)
      v.set(0, 0, 12)
      v.role(0, 0, 'active')
      t.step('a', splits ? 'The first piece, 1 and 2, becomes the number 12.' : 'The first read takes digits until the space, and makes the number 12.')
      taken(5)
      v.clear().set(1, 0, 30)
      v.role(1, 0, 'active')
      t.step('b', splits ? 'The second piece becomes the number 30.' : 'The next one skips the space, and makes 30. The line end stays behind.')
      t.ask({ q: 'What does a + b give now?', answer: '42', wrong: ['1230', '12 30'] })
      v.clear()
      t.print('42')
      t.step('print', 'Now + adds. With two texts it would have glued 12 and 30 together.')
    }),
}

/* ── Page 4: four places for every number ── */

export const width: Algorithm = {
  id: 'pl-io-width',
  title: 'Four places for every number',
  legend: { active: 'digits', dim: 'added spaces', done: 'printed' },
  inputs: [],
  code: {},
  run: () =>
    trace((t) => {
      const g = t.grid('screen', [0, 1, 2].map(() => ['', '', '', '']), { rowLabels: ['line 1', 'line 2', 'line 3'] })
      t.step('start', 'Each number gets four places on the screen.')
      const put = (r: number, n: string, step: string, note: string) => {
        g.clear()
        for (let y = 0; y < r; y++) for (let c = 0; c < 4; c++) if (g.rows[y][c] !== '␣') g.role(y, c, 'done')
        const text = n.padStart(4)
        ;[...text].forEach((ch, c) => {
          g.set(r, c, shown(ch))
          if (ch === ' ') g.role(r, c, 'dim')
        })
        g.role(r, 4 - n.length, 'active')
        t.print(text)
        t.step(step, note)
      }
      put(0, '7', 'one', 'One digit, so three spaces are put in front.')
      t.ask({ q: 'How many spaces does 42 get?', answer: '2', wrong: ['3', '4'] })
      put(1, '42', 'two', 'Two digits, two spaces.')
      put(2, '365', 'three', 'Three digits, one space.')
      g.clear()
      t.step('done', 'The ones stand under the ones, the tens under the tens.')
    }),
}

/* ── Page 5: one trip or three ── */

export const buffer: Algorithm = {
  id: 'pl-io-buffer',
  title: 'Three trips, or one',
  legend: { active: 'on its way', done: 'on the screen', dim: 'waiting in the box' },
  inputs: [],
  code: {},
  run: () =>
    trace((t) => {
      const g = t.grid('trips', [['', '', '', 0], ['', '', '', 0]], { rowLabels: ['one by one', 'collected'], colLabels: ['line', 'line', 'line', 'trips'] })
      for (let i = 0; i < 3; i++) {
        g.clear()
        for (let k = 0; k < i; k++) g.role(0, k, 'done')
        g.set(0, i, i + 1)
        g.set(0, 3, i + 1)
        g.role(0, i, 'active')
        t.step(`slow${i + 1}`, i === 0 ? 'Every line is handed over at once. Each time is a trip to the operating system.' : i === 1 ? 'A second line, a second trip.' : 'Three lines, three trips. With a million lines you would wait.')
      }
      for (let i = 0; i < 3; i++) {
        g.clear()
        for (let k = 0; k < 3; k++) g.role(0, k, 'done')
        for (let k = 0; k <= i; k++) g.role(1, k, 'dim')
        g.set(1, i, i + 1)
        t.step(`fill${i + 1}`, i === 0 ? 'Now the lines are collected in a box in memory first.' : i === 1 ? 'Still no trip.' : 'The box fills up. Writing to memory costs almost nothing.')
      }
      t.ask({ q: 'The box goes out. How many trips is that?', answer: '1', wrong: ['3', '6'] })
      g.clear()
      for (let r = 0; r < 2; r++) for (let k = 0; k < 3; k++) g.role(r, k, 'done')
      g.set(1, 3, 1)
      g.role(1, 3, 'active')
      t.step('flush', 'Then everything goes out together: one trip.')
    }),
}

export const algorithms: Algorithm[] = [...stories, streams, lines, numbers, width, buffer]
