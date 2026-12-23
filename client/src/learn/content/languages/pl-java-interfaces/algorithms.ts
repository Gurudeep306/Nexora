import { trace } from '../../../engine/tracer'
import type { Algorithm, Inputs } from '../../../engine/types'
import { rint } from '../../../algorithms/util'

/*
 * Interfaces and abstract classes: a promise with every slot filled, a new
 * method that arrives later, a plan with one gap, and functions put in a row.
 */

const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))

/* ───────────── The promise ───────────── */

export const promise: Algorithm = {
  id: 'pl-java-if-promise',
  title: 'Every promise has to be kept',
  blurb: 'An interface lists methods. A class that implements it needs a body for each.',
  legend: { found: 'there is one', removed: 'missing' },
  inputs: [{ name: 's', label: 'Lamp has', type: 'string', default: 'on off', hint: 'on, off, both or none' }],
  random: () => ({ s: ['on off', 'on', 'off', 'on off'][rint(0, 3)] }),
  code: {},
  run: (inp: Inputs) => {
    const s = String(inp.s ?? '').toLowerCase()
    const has = { on: /\bon\b|both/.test(s), off: /\boff\b|both/.test(s) }
    const ok = has.on && has.off
    return trace((t) => {
      const G = t.grid('g', [['on()', ''], ['off()', '']], { colLabels: ['promised', 'in Lamp'] })
      t.step('start', 'Switch promises two methods. It says what, but not how.')
      t.ask({ q: 'Will Lamp compile?', answer: ok ? 'Yes' : 'No', wrong: [ok ? 'No' : 'Yes'], why: ok ? 'Both methods have a body.' : 'A promise is not kept. All of them count.' })
      ;(['on', 'off'] as const).forEach((m, i) => {
        G.clear().set(i, 1, has[m] ? 'yes' : 'none')
        G.role(i, 1, has[m] ? 'found' : 'removed')
        t.step('check', has[m] ? `Is there an ${m}() in Lamp? Yes.` : `Is there an ${m}() in Lamp? No.`)
      })
      G.clear()
      t.step('after', ok ? 'Now a Lamp can go wherever a Switch is wanted.' : 'The compiler refuses: Lamp is not abstract and does not override everything.')
    })
  },
}

/* ───────────── default ───────────── */

export const later: Algorithm = {
  id: 'pl-java-if-default',
  title: 'One method more, years later',
  blurb: 'Three classes implement Switch. Now Switch gets a third method: toggle.',
  legend: { active: 'new', found: 'has it', removed: 'does not compile' },
  inputs: [{ name: 's', label: 'toggle is', type: 'string', default: 'abstract', hint: 'abstract or default' }],
  random: () => ({ s: ['abstract', 'default'][rint(0, 1)] }),
  code: {},
  run: (inp: Inputs) => {
    const def = /def/i.test(String(inp.s ?? ''))
    const rows = ['Lamp', 'Fan', 'Radio']
    return trace((t) => {
      const G = t.grid('g', rows.map(() => ['yes', 'yes', '']), { rowLabels: rows, colLabels: ['on', 'off', 'toggle'] })
      t.step('start', 'All three have on and off. Everything compiles.')
      t.ask({ q: `toggle comes in as ${def ? 'a default' : 'an abstract'} method. How many classes break?`, answer: def ? 'None' : 'All three', wrong: [def ? 'All three' : 'None', 'One'], why: def ? 'The interface brings a body for all.' : 'None of them has a toggle, and all of them promised.' })
      rows.forEach((c, i) => {
        G.clear().set(i, 2, def ? 'given' : 'none')
        G.role(i, 2, def ? 'found' : 'removed')
        t.step('add', def ? `${c} gets the toggle from the interface.` : `${c} has no toggle. It does not compile any more.`)
      })
      G.clear()
      t.step('after', def ? 'Old classes go on working. If one knows better, it overrides toggle.' : 'That is why Java 8 got default methods: List has millions of users.')
    })
  },
}

/* ───────────── A plan with a gap ───────────── */

export const plan: Algorithm = {
  id: 'pl-java-if-plan',
  title: 'The plan is fixed, one step is open',
  blurb: 'print() stands in the abstract class. It calls three steps, and leaves one of them to the class below.',
  legend: { found: 'runs now' },
  inputs: [{ name: 's', label: 'Which class?', type: 'string', default: 'Bill', hint: 'Bill or Letter' }],
  random: () => ({ s: ['Bill', 'Letter'][rint(0, 1)] }),
  code: {},
  run: (inp: Inputs) => {
    const s = /let/i.test(String(inp.s ?? '')) ? 'Letter' : 'Bill'
    const says = s === 'Bill' ? 'Total: 90' : 'Dear Asha'
    return trace((t) => {
      const G = t.grid('g', [['yes', ''], ['gap', 'yes'], ['yes', '']], { rowLabels: ['head', 'body', 'foot'], colLabels: ['Page', s] })
      t.step('start', `print() of Page runs on a ${s}. It will call head, body and foot.`)
      G.role(0, 0, 'found')
      t.print('=====')
      t.step('head', 'head: Page has it, and nobody replaced it.')
      t.ask({ q: 'Page has no body(). What now?', answer: `The one of ${s} runs`, wrong: ['It is skipped', 'An exception'], why: `body is abstract, so ${s} had to write it.` })
      G.clear().role(1, 1, 'found')
      t.print(says)
      t.step('body', `body: the call goes down to ${s}.`)
      G.clear().role(2, 0, 'found')
      t.print('=====')
      t.step('foot', 'foot: back in Page.')
      G.clear()
      t.step('after', 'The order stands in one place only. Each kind of page writes just its own part.')
    })
  },
}

/* ───────────── Functions in a row ───────────── */

export const row: Algorithm = {
  id: 'pl-java-if-row',
  title: 'Two functions, two orders',
  blurb: 'f doubles, g adds 3. andThen puts g behind f, compose puts it before.',
  legend: { active: 'worked out now' },
  inputs: [{ name: 'x', label: 'x', type: 'number', default: '5', min: -99, max: 99 }],
  random: () => ({ x: String(rint(1, 20)) }),
  code: {},
  run: (inp: Inputs) => {
    const x = num(inp.x, 5, -99, 99)
    return trace((t) => {
      const G = t.grid('g', [[x, '', ''], [x, '', '']], { rowLabels: ['andThen', 'compose'], colLabels: ['x', 'first', 'then'] })
      t.step('start', `f and g are objects, each with one method. x is ${x}.`)
      G.set(0, 1, 2 * x)
      G.role(0, 1, 'active')
      t.step('one', `f.andThen(g): first f. ${x} · 2 = ${2 * x}.`)
      G.clear().set(0, 2, 2 * x + 3)
      G.role(0, 2, 'active')
      t.print(String(2 * x + 3))
      t.step('one', `Then g. ${2 * x} + 3 = ${2 * x + 3}.`)
      t.ask({ q: `And f.compose(g), again with ${x}?`, answer: String(2 * (x + 3)), wrong: [String(2 * x + 3), String(x + 3)].filter((w) => w !== String(2 * (x + 3))), why: 'g runs before f here.' })
      G.clear().set(1, 1, x + 3)
      G.role(1, 1, 'active')
      t.step('two', `f.compose(g): first g. ${x} + 3 = ${x + 3}.`)
      G.clear().set(1, 2, 2 * (x + 3))
      G.role(1, 2, 'active')
      t.print(String(2 * (x + 3)))
      t.step('two', `Then f. ${x + 3} · 2 = ${2 * (x + 3)}.`)
      G.clear()
      t.step('after', 'andThen reads from left to right. That is the one you will use.')
    })
  },
}

export const algorithms: Algorithm[] = [promise, later, plan, row]
