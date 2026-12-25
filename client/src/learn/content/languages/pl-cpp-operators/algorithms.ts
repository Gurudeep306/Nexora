import { trace } from '../../../engine/tracer'
import type { Algorithm, Scalar } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { stories } from './stories'

/*
 * Operators: a plus sign turns into a call, a chain of << hands the stream
 * along, one three-way comparison answers six questions, and a grid finds its
 * place in one row of memory.
 */

const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))

/* ───────────── a + b is a call ───────────── */

export const plus: Algorithm = {
  id: 'pl-cpp-ope-plus',
  title: 'a + b is a function call',
  blurb: 'The compiler sees two Money objects and a plus sign, and calls the function named operator+.',
  legend: { active: 'on its way', compare: 'read', write: 'worked out' },
  inputs: [
    { name: 'x', label: 'a, in paise', type: 'number', default: '270', min: 0, max: 9999 },
    { name: 'y', label: 'b, in paise', type: 'number', default: '180', min: 0, max: 9999 },
  ],
  random: () => ({ x: String(rint(100, 900)), y: String(rint(100, 900)) }),
  code: {},
  run: (inp) => {
    const x = num(inp.x, 270, 0, 9999)
    const y = num(inp.y, 180, 0, 9999)
    const m = (v: number) => ({ rs: Math.floor(v / 100), ps: v % 100 })
    return trace((t) => {
      const S = t.calls('s')
      S.push('main')
      S.object('a', 'a', m(x)).object('b', 'b', m(y)).far('b')
      t.step('start', 'Two amounts of money, each in rupees and paise.')
      S.push('operator+').ref('l', 'a').ref('r', 'b').role('l', 'active')
      t.step('call', 'a + b becomes operator+(a, b). The left side is the first argument.')
      const p = (x % 100) + (y % 100)
      S.clear().put('a', 'ps', x % 100, 'compare').put('b', 'ps', y % 100, 'compare')
      S.set('sum', p).role('sum', 'write')
      t.step('sum', `Your code decides what plus means. First the paise: ${x % 100} + ${y % 100} = ${p}.`)
      const c = m(x + y)
      t.ask({ q: 'Rupees and paise of a + b?', answer: `${c.rs} and ${c.ps}`, wrong: [`${m(x).rs + m(y).rs} and ${p}`, `${c.rs + 1} and ${c.ps}`, `${c.rs} and ${p}`].filter((w, i, l) => w !== `${c.rs} and ${c.ps}` && l.indexOf(w) === i).slice(0, 2), why: '100 paise make one rupee, and your operator can take care of that.' })
      S.clear().forget('sum').gives(`${c.rs}.${String(c.ps).padStart(2, '0')}`)
      t.step('return', p > 99 ? `${p} paise are 1 rupee and ${c.ps} paise. A new Money goes back.` : 'Then the rupees. A new Money goes back.')
      S.pop()
      S.object('c', 'c', c).far('c').put('c', 0, c.rs, 'active')
      t.print(`${c.rs} rs ${c.ps} ps`)
      t.step('after', 'c holds the sum. a and b are as they were, just as with ints.')
    }, { snug: true })
  },
}

/* ───────────── cout << a << b ───────────── */

export const chain: Algorithm = {
  id: 'pl-cpp-ope-print',
  title: 'Why << can be chained',
  blurb: 'Each << prints one thing and hands the stream back, ready for the next one.',
  legend: { active: 'runs now', compare: 'its two sides' },
  inputs: [
    { name: 'x', label: 'p.x', type: 'number', default: '3', min: -99, max: 99 },
    { name: 'y', label: 'p.y', type: 'number', default: '4', min: -99, max: 99 },
  ],
  random: () => ({ x: String(rint(0, 9)), y: String(rint(0, 9)) }),
  code: {},
  run: (inp) => {
    const x = num(inp.x, 3, -99, 99)
    const y = num(inp.y, 4, -99, 99)
    return trace((t) => {
      const E = t.array('e', ['cout', '<<', 'p', '<<', '"!"'], { label: 'the expression', index: false })
      const O = t.array('o', [''], { label: 'the screen', index: false })
      t.step('start', 'Two << in one line. They run from left to right.')
      E.role(0, 'compare').role(2, 'compare').role(1, 'active')
      t.step('first', 'First cout << p. p is a Point, so your operator<< is called.')
      E.clear()
      O.set(0, `(${x}, ${y})`)
      O.role(0, 'active')
      t.step('own', 'Inside, you print the parts as you like them.')
      t.ask({ q: 'The next << needs something back. What?', answer: 'The stream', wrong: ['The point', 'Nothing'], why: 'The next << needs a stream on its left side.' })
      O.clear()
      E.remove(2)
      E.remove(1)
      E.role(0, 'active')
      t.step('back', 'return out; puts the stream in the place of the whole first part.')
      E.clear().role(0, 'compare').role(2, 'compare').role(1, 'active')
      t.step('second', 'Now it reads cout << "!", and that one is in the library.')
      E.clear()
      E.remove(2)
      E.remove(1)
      O.set(0, `(${x}, ${y})!`)
      O.role(0, 'active')
      t.print(`(${x}, ${y})!`)
      t.step('after', 'All is printed. A stream is left over, and nobody uses it.')
    }, { snug: true })
  },
}

/* ───────────── One answer for six questions ───────────── */

export const three: Algorithm = {
  id: 'pl-cpp-ope-three',
  title: 'One comparison answers six',
  blurb: '<=> says less, equal or greater. All the others can be read off from that.',
  legend: { compare: 'compared', active: 'the answer', done: 'true', dim: 'false' },
  inputs: [
    { name: 'a', label: 'a: major minor', type: 'array', default: '2 9', maxLen: 2 },
    { name: 'b', label: 'b: major minor', type: 'array', default: '2 10', maxLen: 2 },
  ],
  random: () => {
    const M = rint(1, 3)
    return { a: `${M} ${rint(0, 12)}`, b: `${rint(0, 1) ? M : rint(1, 3)} ${rint(0, 12)}` }
  },
  code: {},
  run: (inp) => {
    const two = (v: unknown, d: number[]) => [...(Array.isArray(v) && v.length ? (v as number[]) : d), 0].slice(0, 2)
    const a = two(inp.a, [2, 9])
    const b = two(inp.b, [2, 10])
    return trace((t) => {
      const A = t.array('a', a, { label: 'a', index: false })
      const B = t.array('b', b, { label: 'b', index: false })
      const W = t.array('w', [''], { label: 'a <=> b', index: false })
      const Q = t.array('q', ['<', '<=', '==', '!=', '>=', '>'] as Scalar[], { label: 'which are true?', index: false })
      t.step('start', 'Two versions, with a major and a minor number each.')
      let k = 0
      for (; k < 2; k++) {
        A.clear().role(k, 'compare')
        B.clear().role(k, 'compare')
        t.step('member', `The ${k ? 'second' : 'first'} members: ${a[k]} and ${b[k]}. ${a[k] === b[k] ? 'Equal, so go on.' : 'They differ, and that decides.'}`)
        if (a[k] !== b[k]) break
      }
      A.clear()
      B.clear()
      const s = k === 2 ? 0 : a[k] < b[k] ? -1 : 1
      const word = ['less', 'equal', 'greater'][s + 1]
      W.set(0, word)
      W.role(0, 'active')
      t.step('answer', `The answer is one word: ${word}.`)
      const yes = [s < 0, s <= 0, s === 0, s !== 0, s >= 0, s > 0]
      const names = ['<', '<=', '==', '!=', '>=', '>']
      const right = names.filter((_, i) => yes[i]).join('  ')
      t.ask({ q: `a <=> b is ${word}. Which operators say true?`, answer: right, wrong: ['<  <=  !=', '<=  ==  >=', '!=  >=  >'].filter((x) => x !== right), why: 'The compiler works all of them out from this one word.' })
      W.clear()
      yes.forEach((y, i) => Q.role(i, y ? 'done' : 'dim'))
      t.print(`${s < 0}`)
      t.step('after', `Six operators from one line of code. Here ${names.filter((_, i) => yes[i]).join(', ')} are true.`)
    }, { snug: true })
  },
}

/* ───────────── A grid in one row of memory ───────────── */

export const grid: Algorithm = {
  id: 'pl-cpp-ope-grid',
  title: 'g(row, col) finds its place',
  blurb: 'Memory has one row only. The operator turns two numbers into one place, and hands back the cell itself.',
  legend: { dim: 'rows skipped', active: 'this cell' },
  inputs: [
    { name: 'r', label: 'row', type: 'number', default: '1', min: 0, max: 2 },
    { name: 'c', label: 'col', type: 'number', default: '2', min: 0, max: 3 },
  ],
  random: () => ({ r: String(rint(0, 2)), c: String(rint(0, 3)) }),
  code: {},
  run: (inp) => {
    const r = num(inp.r, 1, 0, 2)
    const c = num(inp.c, 2, 0, 3)
    const W = 4
    return trace((t) => {
      const zero = Array.from({ length: 3 }, () => Array.from({ length: W }, () => 0))
      const G = t.grid('g', zero, { label: 'how you think of it' })
      const D = t.array('d', zero.flat(), { label: 'how it lies in memory', dense: true })
      t.step('start', 'A grid with 3 rows of 4. Inside is one vector with 12 items.')
      G.role(r, c, 'active')
      t.step('ask', `g(${r}, ${c}) asks for row ${r}, column ${c}.`)
      G.clear()
      for (let i = 0; i < r * W; i++) D.role(i, 'dim')
      t.step('skip', r ? `${r} full row${r === 1 ? '' : 's'} come first: skip ${r} · 4 = ${r * W} items.` : 'It is in the first row, so nothing is skipped.')
      D.clear().role(r * W + c, 'active')
      t.ask({ q: `Then ${c} more. Which place in the vector is it?`, answer: String(r * W + c), wrong: [String(r + c), String(r * c), String(c * 3 + r), String(r * W + c + 1)].filter((w, i, l) => l.indexOf(w) === i && w !== String(r * W + c)).slice(0, 3), why: 'Row times width, plus column.' })
      t.step('place', `${r} · 4 + ${c} = ${r * W + c}. The operator hands back a reference to this cell.`)
      D.clear()
      D.set(r * W + c, 7)
      G.set(r, c, 7)
      D.role(r * W + c, 'active')
      t.step('write', 'Because it is a reference, = 7 writes into the grid itself.')
      D.clear()
      t.print('7')
      t.step('after', 'The user of the class writes g(row, col) and never sees the formula.')
    }, { snug: true })
  },
}

export const algorithms: Algorithm[] = [...stories, plus, chain, three, grid]
