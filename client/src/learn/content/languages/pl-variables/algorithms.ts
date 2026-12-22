import { trace } from '../../../engine/tracer'
import type { Algorithm, Inputs } from '../../../engine/types'
import type { PlLang } from '../langs'
import { rint } from '../../../algorithms/util'

/*
 * Variables, values and types: five pictures. In Python and JavaScript a
 * variable is a name on a value, elsewhere it is a box, so the steps follow
 * the reader's language. The code beside them is in in/<language>.ts.
 */

const num = (inp: Inputs, k: string, d: number) => (typeof inp[k] === 'number' && Number.isFinite(inp[k]) ? Math.trunc(inp[k]) : d)
/** Names point at values here; elsewhere a variable is a box of its own. */
const NAMES: PlLang[] = ['python', 'js']

/* ── Page 1: a copy does not follow ── */

export const copy: Algorithm = {
  id: 'pl-var-copy',
  title: 'Copy a value, then change the first one',
  legend: { new: 'just made', write: 'just changed', done: 'not touched' },
  inputs: [],
  code: {},
  run: (_, lang = 'python') =>
    trace((t) => {
      const next = { q: 'age becomes 30 now. What does copy say then?', answer: '19', wrong: ['30', '49'] }
      if (NAMES.includes(lang)) {
        const v = t.array('values', [19], { label: 'Values', capacity: 2, index: false })
        v.ptr('age', 0).role(0, 'new')
        t.step('make', 'The value 19 is made, and the name age is tied to it.')
        v.clear().ptr('copy', 0)
        t.step('copy', 'copy is tied to the same value. Nothing is duplicated.')
        t.ask(next)
        v.push(30)
        v.clear().ptr('age', 1).role(1, 'new').role(0, 'done')
        t.step('change', 'A new value, 30. Only the name age moves to it.')
      } else {
        const m = t.grid('memory', [[19, '']], { label: 'Memory', colLabels: ['age', ''] })
        m.role(0, 0, 'new')
        t.step('make', 'A box is set aside, named age, and 19 goes in.')
        m.set(0, 1, 19)
        m.opts.colLabels = ['age', 'copy']
        m.clear().role(0, 1, 'new')
        t.step('copy', 'A second box, copy. The value 19 is copied into it.')
        t.ask(next)
        m.set(0, 0, 30)
        m.clear().role(0, 0, 'write').role(0, 1, 'done')
        t.step('change', '30 replaces 19 in the box age. The other box is not touched.')
      }
      t.print('30 19')
      t.step('print', 'copy still says 19. It never followed age.')
    }),
}

/* ── Page 2: the swap ── */

export const swap: Algorithm = {
  id: 'pl-var-swap',
  title: 'Swapping two values',
  legend: { active: 'being read', write: 'just written', found: 'swapped' },
  inputs: [
    { name: 'a', label: 'a', type: 'number', default: '5', min: -99, max: 99 },
    { name: 'b', label: 'b', type: 'number', default: '9', min: -99, max: 99 },
  ],
  random: () => ({ a: String(rint(1, 20)), b: String(rint(21, 40)) }),
  code: {},
  run: (inp) => {
    const a = num(inp, 'a', 5)
    const b = num(inp, 'b', 9)
    return trace((t) => {
      const m = t.grid('memory', [[a, b, '']], { colLabels: ['a', 'b', 'temp'] })
      t.step('start', `a is ${a} and b is ${b}. They should change places.`)
      m.set(0, 2, a)
      m.role(0, 2, 'write').arrow([0, 0], [0, 2])
      t.step('save', `First keep a's value safe in temp.`)
      m.set(0, 0, b)
      m.clear().role(0, 0, 'write').arrow([0, 1], [0, 0])
      t.step('move', `a takes b's value. The old ${a} is gone from a, but temp has it.`)
      t.ask({ q: 'b should get the first value of a. Where is it?', answer: 'In temp', wrong: a === b ? ['Nowhere'] : ['In a', 'Nowhere'] })
      m.set(0, 1, a)
      m.clear().role(0, 1, 'write').arrow([0, 2], [0, 1])
      t.step('back', `b takes the saved ${a} from temp.`)
      m.clear().role(0, 0, 'found').role(0, 1, 'found')
      t.print(`${b} ${a}`)
      t.step('print', 'Swapped. Without temp, one value would have been lost.')
    })
  },
}

/* ── Page 3: four kinds of value ── */

const KINDS: Partial<Record<PlLang, string[]>> = {
  c: ['int', 'double', 'text', 'bool'],
  cpp: ['int', 'double', 'string', 'bool'],
  java: ['int', 'double', 'String', 'boolean'],
  python: ['int', 'float', 'str', 'bool'],
  js: ['number', 'number', 'string', 'boolean'],
  go: ['int', 'float64', 'string', 'bool'],
  rust: ['i32', 'f64', '&str', 'bool'],
}

export const types: Algorithm = {
  id: 'pl-var-types',
  title: 'Every value has a type',
  legend: { new: 'just made', done: 'stored' },
  inputs: [],
  code: {},
  run: (_, lang = 'python') =>
    trace((t) => {
      const kinds = KINDS[lang] ?? KINDS.python!
      const yes = lang === 'python' ? 'True' : 'true'
      const rows = [
        ['age', '19', kinds[0], 'No point and no quotes: a whole number.'],
        ['price', '99.5', kinds[1], lang === 'js' ? 'A decimal number. Here it has the same type as 19.' : 'A decimal point: a different type, stored differently.'],
        ['name', '"Asha"', kinds[2], 'Quotes: text, called a string.'],
        ['passed', yes, kinds[3], `Only two values exist for this type: yes or no.`],
      ]
      const g = t.grid('table', rows.map((r) => [r[0], '', '']), { colLabels: ['name', 'value', 'type'] })
      rows.forEach((r, i) => {
        g.clear()
        for (let k = 0; k < i; k++) g.role(k, 1, 'done').role(k, 2, 'done')
        g.set(i, 1, r[1])
        g.set(i, 2, r[2])
        g.role(i, 2, 'new')
        if (i === 2) t.ask({ q: '"Asha" stands in quotes. What kind of value is it?', answer: 'Text', wrong: ['A whole number', 'Yes or no'] })
        t.step(r[0], r[3])
      })
    }),
}

/* ── Page 4: a value that is locked ── */

export const locked: Algorithm = {
  id: 'pl-var-locked',
  title: 'Trying to change a constant',
  legend: { new: 'just made', active: 'being read', removed: 'refused', write: 'changed' },
  inputs: [],
  code: {},
  run: (_, lang = 'python') =>
    trace((t) => {
      const name = lang === 'go' ? 'seats' : 'SEATS'
      const m = t.grid('memory', [[72]], { label: 'Memory', colLabels: [name] })
      if (lang !== 'python' && lang !== 'js') {
        // Refused by the check, so the program never runs: the picture is the compiler reading it.
        m.role(0, 0, 'new')
        t.step('make', `The compiler reads your file: ${name} is a constant, 72.`)
        m.clear().role(0, 0, 'active')
        t.step('read', 'Reading it is fine, as often as you like.')
        t.ask({ q: 'The next line stores 80 in it. What happens?', answer: 'The compiler refuses', wrong: ['It becomes 80', 'It keeps both numbers'] })
        m.clear().role(0, 0, 'removed')
        t.step('change', 'This line tries to change it. The compiler refuses the program.')
        return
      }
      m.role(0, 0, 'new')
      t.step('make', lang === 'js' ? `const ties ${name} to 72 for good.` : `${name} is 72. The capitals say: please leave it alone.`)
      m.clear().role(0, 0, 'active')
      t.print('72')
      t.step('read', 'Reading it is fine, as often as you like.')
      m.clear()
      if (lang === 'js') {
        t.ask({ q: 'The next line stores 80 in it. What happens?', answer: 'The program stops', wrong: ['It becomes 80', 'It keeps both numbers'] })
        m.role(0, 0, 'removed')
        t.step('change', 'This line tries to change it. The program stops here with a TypeError.')
        return
      }
      t.ask({ q: 'The next line stores 80 in it. What happens?', answer: 'It becomes 80', wrong: ['The program stops', 'It keeps both numbers'] })
      m.set(0, 0, 80)
      m.role(0, 0, 'write')
      t.step('change', 'Python lets the change happen. Capitals are only a promise.')
      m.clear()
      t.print('80')
      t.step('end', 'Nothing warned you. That is why the promise matters.')
    }),
}

/* ── Page 5: is this name allowed? ── */

export const names: Algorithm = {
  id: 'pl-var-names',
  title: 'Is this name allowed?',
  legend: { found: 'allowed', removed: 'not allowed here', done: 'fine' },
  inputs: [],
  code: {},
  run: (_, lang = 'python') =>
    trace((t) => {
      const good = ['java', 'js', 'go'].includes(lang) ? 'bestScore' : 'best_score'
      const show = (step: string, text: string, bad: number, note: string) => {
        const a = t.array(step, [...text].map((c) => (c === ' ' ? '␣' : c)), { label: 'The name, letter by letter', dense: true, index: false })
        ;[...text].forEach((_c, i) => (bad === -1 ? a.role(i, 'found') : i < bad ? a.role(i, 'done') : null))
        if (bad >= 0) a.role(bad, 'removed')
        if (bad === -2) a.opts.label = 'A word the language keeps for itself'
        t.step(step, note)
        t.drop(a)
      }
      show('good', good, -1, 'Letters, digits and _ are allowed. This one is fine.')
      t.ask({ q: 'Can a name be 2nd_score?', answer: 'No', wrong: ['Yes', 'Only in capitals'] })
      show('digit', '2nd_score', 0, 'A name can\'t start with a digit: it looks like a number.')
      show('space', 'best score', 4, 'A space ends the name. The computer sees two words.')
      show('kept', 'return', -2, 'Some words belong to the language, such as return, if and for.')
    }),
}

export const algorithms: Algorithm[] = [copy, swap, types, locked, names]
