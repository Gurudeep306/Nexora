import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { typed, whole } from '../own'
import { stories } from './stories'

/*
 * Enums and match: a value that is one of several and carries its own data, a
 * case that nobody handles, arms tried from the top, and a state that changes.
 */

const one = (all: string[]) => all[rint(0, all.length - 1)]

/* ───────────── One of several ───────────── */

export const data: Algorithm = {
  id: 'pl-rust-enm-data',
  title: 'One of several, each with its own data',
  blurb: 'A shape is a circle, a rectangle or a dot. Each carries only what it needs.',
  legend: { active: 'now', compare: 'its data' },
  inputs: [
    { name: 'r', label: 'r', type: 'number', default: '2', min: 1, max: 9 },
    { name: 'w', label: 'w', type: 'number', default: '3', min: 1, max: 9 },
    { name: 'h', label: 'h', type: 'number', default: '4', min: 1, max: 9 },
  ],
  random: () => ({ r: String(rint(1, 9)), w: String(rint(1, 9)), h: String(rint(1, 9)) }),
  code: {},
  run: (inp) => {
    const r = whole(inp.r, 1, 9)
    const w = whole(inp.w, 1, 9)
    const h = whole(inp.h, 1, 9)
    return trace((t) => {
      const G = t.grid('g', [['Circle', r, ' '], ['Rect', w, h], ['Dot', ' ', ' ']], { rowLabels: ['a', 'b', 'c'], colLabels: ['tag', '', ''] })
      const A = t.array('area', [' '], { label: 'area', index: false })
      t.step('make', 'Three shapes. The tag says which one it is, and what follows it.')
      t.ask({ q: 'c is a Dot, without data. How much room does it take?', answer: 'As much as b', wrong: ['Only the tag', 'None'], why: 'A Shape has to have room for its largest case, since it may become any of them.' })
      G.role(0, 0, 'active')
      t.step('match', 'match looks at the tag of a first: Circle.')
      G.clear()
      G.role(0, 1, 'compare')
      A.set(0, 3 * r * r)
      A.role(0, 'active')
      t.step('circle', `That arm runs, and names the data r: about 3 · ${r} · ${r} is ${3 * r * r}.`)
      A.clear()
      G.clear()
      G.role(1, 0, 'active')
      t.step('match', 'The tag of b is Rect.')
      G.clear()
      G.role(1, 1, 'compare')
      G.role(1, 2, 'compare')
      A.set(0, w * h)
      A.role(0, 'active')
      t.step('rect', `Here there are two numbers, w and h: ${w} · ${h} is ${w * h}.`)
      A.clear()
      G.clear()
      A.set(0, 0)
      A.role(0, 'active')
      t.step('dot', 'c is a Dot. There is nothing to name, and the area is 0.')
      A.clear()
      t.step('after', 'You can reach r only in the Circle arm. So nobody asks a Dot for its r.')
    }, { snug: true })
  },
}

/* ───────────── Nobody is left out ───────────── */

export const cases: Algorithm = {
  id: 'pl-rust-enm-cases',
  title: 'No case is left out',
  blurb: 'A lamp has three colours, and a match for them. Then a fourth one is added.',
  legend: { active: 'now', done: 'has an arm', removed: 'has none' },
  inputs: [{ name: 'c', label: 'New colour', type: 'string', default: 'Blue', hint: 'up to 6 letters' }],
  random: () => ({ c: one(['Blue', 'White', 'Off', 'Pink']) }),
  code: {},
  run: (inp) => {
    const c = typed(inp.c, /^[A-Z][a-z]{1,5}$/, 'Type a name of 2 to 6 letters, with a capital first.')
    if (['Red', 'Yellow', 'Green'].includes(c)) throw new Error('This colour is there already. Type another one.')
    return trace((t) => {
      const G = t.grid('g', [[' '], [' '], [' '], [' ']], { rowLabels: ['Red', 'Yellow', 'Green', ' '], colLabels: ['arm in match'], dense: true })
      const arm = (r: number, v: string, step: string, note: string) => {
        G.keep('done')
        G.set(r, 0, v)
        G.role(r, 0, 'active')
        t.step(step, note)
        G.role(r, 0, 'done')
      }
      arm(0, '"stop"', 'red', 'The compiler goes through all cases. Red has an arm.')
      arm(1, '"wait"', 'yellow', 'Yellow has one.')
      arm(2, '"go"', 'green', 'Green too. So the match is complete, and it compiles.')
      t.ask({ q: `Now ${c} is added to the enum. What happens to this old match?`, answer: 'It does not compile', wrong: [`It gives "go" for ${c}`, `It panics at ${c}`], why: 'A match has to have an answer for every case.' })
      const N = t.array('n', [c], { label: 'new case', index: false })
      N.role(0, 'removed')
      t.step('add', `${c} has no arm. The compiler names it, and shows every match where it is missing.`)
      N.clear()
      G.set(3, 0, `"${c.toLowerCase()}"`)
      G.role(3, 0, 'active')
      t.step('fix', 'With an arm for it, the program compiles again.')
      G.clear()
      t.step('after', 'With _ => … at the end it would have compiled at once, and nobody would have asked you.')
    }, { snug: true })
  },
}

/* ───────────── From the top ───────────── */

export const patterns: Algorithm = {
  id: 'pl-rust-enm-patterns',
  title: 'From the top, and the first one wins',
  blurb: 'Five patterns for one number.',
  legend: { active: 'fits', compare: 'tried', dim: 'does not fit' },
  inputs: [{ name: 'n', label: 'n', type: 'number', default: '12', min: -99, max: 99 }],
  random: () => ({ n: one(['12', '0', '7', '-4', '31', '1']) }),
  code: {},
  run: (inp) => {
    const n = whole(inp.n, -99, 99)
    const all: { p: string; ok: boolean; say: string; id: string }[] = [
      { id: 'zero', p: '0', ok: n === 0, say: 'one value' },
      { id: 'two', p: '1 | 2', ok: n === 1 || n === 2, say: 'either of two' },
      { id: 'range', p: '3..=9', ok: n >= 3 && n <= 9, say: 'a range, with both ends' },
      { id: 'guard', p: 'x if x % 2 == 0', ok: n % 2 === 0, say: 'any number, but only if it is even' },
      { id: 'rest', p: '_', ok: true, say: 'everything that is left' },
    ]
    const hit = all.findIndex((a) => a.ok)
    const words = ['none', 'few', 'some', 'even', 'other']
    return trace((t) => {
      const G = t.grid('g', all.map((a) => [a.p]), { rowLabels: ['1', '2', '3', '4', '5'], colLabels: ['pattern'], dense: true })
      t.step('start', `n is ${n}. The arms are tried from top to bottom.`)
      t.ask({ q: `Which arm runs for ${n}?`, answer: `Arm ${hit + 1}`, wrong: [`Arm ${hit === 4 ? 4 : hit + 2}`, `Arm ${hit === 0 ? 3 : hit}`], why: 'The first one that fits. Later ones are not even looked at.' })
      for (let i = 0; i <= hit; i++) {
        G.keep('dim')
        G.role(i, 0, i === hit ? 'active' : 'compare')
        t.step(all[i].id, i === hit ? `${all[i].p}: ${all[i].say}. It fits, and gives "${words[i]}".` : `${all[i].p}: ${all[i].say}. ${n} does not fit.`)
        if (i < hit) G.role(i, 0, 'dim')
      }
      G.clear()
      t.print(words[hit])
      t.step('after', hit < 4 ? 'The arms below it never had a chance. So the order matters.' : 'Without the _ at the end it would not compile: some numbers would have no arm.')
    }, { snug: true })
  },
}

/* ───────────── One state at a time ───────────── */

type St = 'New' | 'Paid' | 'Sent' | 'Off'
const move = (s: St, e: string): St | null => (s === 'New' && e === 'pay' ? 'Paid' : s === 'Paid' && e === 'send' ? 'Sent' : (s === 'New' || s === 'Paid') && e === 'cancel' ? 'Off' : null)

export const state: Algorithm = {
  id: 'pl-rust-enm-state',
  title: 'One state at a time',
  blurb: 'An order is new, paid, sent or off. Each event may move it on.',
  legend: { active: 'the state now', compare: 'looked up' },
  inputs: [{ name: 'e', label: 'Events', type: 'string', default: 'send pay send cancel', hint: 'pay, send, cancel' }],
  random: () => ({ e: one(['send pay send cancel', 'pay cancel send', 'pay send pay', 'cancel pay']) }),
  code: {},
  run: (inp) => {
    const events = typed(inp.e, /^(pay|send|cancel)( (pay|send|cancel)){1,3}$/, 'Type 2 to 4 events: pay, send or cancel.').split(' ')
    return trace((t) => {
      const all: St[] = ['New', 'Paid', 'Sent', 'Off']
      const kinds = ['pay', 'send', 'cancel']
      const N = t.array('s', ['New'], { label: 's', index: false })
      const G = t.grid('g', all.map((r) => kinds.map((e) => move(r, e) ?? '–')), { rowLabels: all, colLabels: kinds, dense: true })
      let s: St = 'New'
      N.role(0, 'active')
      t.step('start', 'The order is New. The table says where each event leads. A – means: nowhere.')
      events.forEach((e, i) => {
        const to = move(s, e)
        if (i === events.length - 1) t.ask({ q: `s is ${s}, and ${e} comes. What is s then?`, answer: to ?? `Still ${s}`, wrong: all.filter((x) => x !== to && x !== s).slice(0, to ? 1 : 2).map(String).concat(to ? [`Still ${s}`] : []), why: to ? `Look in the row of ${s}, under ${e}: ${to}.` : `In the row of ${s}, there is nothing under ${e}.` })
        const from = s
        G.clear()
        G.role(all.indexOf(from), kinds.indexOf(e), 'compare')
        if (to) s = to
        N.set(0, s)
        N.role(0, to ? 'active' : null)
        t.step(to ? e : 'other', to ? `${e}: from ${from} to ${to}.` : `${e} leads nowhere from ${s}. It stays as it is.`)
      })
      G.clear()
      N.clear()
      t.step('after', 'It cannot be paid and off at once. With three bools it could.')
    }, { snug: true })
  },
}

export const algorithms: Algorithm[] = [...stories, data, cases, patterns, state]
