import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'
import { whole, wholes } from '../own'
import { stories } from './stories'

/*
 * Slices: a window on an array, an append that writes into it, a slice that
 * goes into a function, and a filter that needs no second array.
 */

const BASE = [10, 20, 30, 40, 50]
const items = (n: number) => `${n} item${n === 1 ? '' : 's'}`

/* ───────────── A window on an array ───────────── */

export const window: Algorithm = {
  id: 'pl-go-sl-window',
  title: 'A window on an array',
  blurb: 'A slice holds no items. It says where to start, how many, and how far it could go.',
  legend: { window: 'what s sees', dim: 'room behind it', write: 'written' },
  inputs: [
    { name: 'i', label: 'From', type: 'number', default: '1', min: 0, max: 4 },
    { name: 'j', label: 'Up to', type: 'number', default: '3', min: 1, max: 5 },
  ],
  random: () => ({ i: String(rint(0, 2)), j: String(rint(3, 5)) }),
  code: {},
  run: (inp) => {
    const i = whole(inp.i, 0, 4)
    const j = whole(inp.j, 1, 5)
    if (i >= j) throw new Error('Let the window start before it ends.')
    return trace((t) => {
      const A = t.array('a', BASE, { label: 'a, the array' })
      const S = t.grid('s', [['–', '–', '–']], { rowLabels: ['s'], colLabels: ['start', 'len', 'cap'] })
      const paint = () => A.clear().range([{ from: i, to: j - 1, role: 'window' }])
      t.step('start', 'Five items in one array. s does not exist yet.')
      paint()
      S.set(0, 0, `a[${i}]`)
      S.set(0, 1, j - i)
      t.step('cut', `s starts at a[${i}] and sees ${items(j - i)}. Nothing was copied.`)
      S.set(0, 2, 5 - i)
      t.print(`${j - i} ${5 - i}`)
      for (let k = j; k < 5; k++) A.role(k, 'dim')
      t.step('size', `len is what s sees. cap counts on to the end of the array: ${5 - i}.`)
      t.ask({ q: `s[0] = 99. What is a[${i}] now?`, answer: '99', wrong: [String(BASE[i]), '0'], why: 's has no items of its own. It writes into the array.' })
      A.clear().set(i, 99)
      A.role(i, 'write')
      t.step('write', `s[0] is a[${i}]: the same box, with two names.`)
      paint()
      t.print('99')
      t.step('after', 'Whoever looks into this array sees the 99.')
    }, { snug: true })
  },
}

/* ───────────── append writes into the array ───────────── */

export const append: Algorithm = {
  id: 'pl-go-sl-append',
  title: 'Where does append write?',
  blurb: 'If there is room behind the slice, append uses it, whoever owns it. If not, it makes a new array.',
  legend: { window: 'what s sees', write: 'written by append' },
  inputs: [{ name: 'n', label: 's sees the first', type: 'number', default: '2', min: 1, max: 4, hint: '1 to 4' }],
  random: () => ({ n: String(rint(1, 4)) }),
  code: {},
  run: (inp) => {
    const n = whole(inp.n, 1, 4)
    return trace((t) => {
      const A = t.array('a', [1, 2, 3, 4], { label: 'the array of a', index: false })
      const see = (upTo: number) => A.clear().range([{ from: 0, to: upTo - 1, role: 'window' }])
      t.step('start', 'a is a slice with 4 items. Its array has 4 places.')
      see(n)
      t.step('cut', `s sees the first ${items(n)}, in the same array. Its len is ${n}, its cap is 4.`)
      t.ask({ q: 'Now append 99 to s. What will a show?', answer: n < 4 ? `99 in place ${n}` : 'no change', wrong: [n < 4 ? 'no change' : '99 in place 3', 'five items'], why: n < 4 ? 'len is smaller than cap, so there is room: the next box of the same array.' : 'len is cap. There is no room left, so append needs a new array.' })
      const a = [1, 2, 3, 4]
      const s = [...a.slice(0, n), 99]
      if (n < 4) {
        a[n] = 99
        A.set(n, 99)
        see(n)
        A.role(n, 'write')
        t.step('add', `There is room behind s, so append writes there. It overwrites the ${n + 1} of a.`)
        see(n + 1)
      } else {
        A.clear().range([])
        const B = t.array('b', s, { label: 'the new array of s', index: false, capacity: 8, dense: true })
        B.role(4, 'write')
        t.step('add', 'No room. append makes a bigger array, copies the 4 items and adds 99. Now s lives there.')
        B.clear()
      }
      t.print(`[${a.join(' ')}]`)
      t.print(`[${s.join(' ')}]`)
      t.step('after', n < 4 ? 'One append, and an item of a is lost. Nobody gets an error.' : 'a is untouched. This time s has an array of its own.')
    }, { snug: true })
  },
}

/* ───────────── A slice goes into a function ───────────── */

export const call: Algorithm = {
  id: 'pl-go-sl-call',
  title: 'The items are shared, the length is not',
  blurb: 'A function gets a copy of start, len and cap. Both copies lead to one array.',
  legend: { active: 'now', write: 'written' },
  inputs: [{ name: 'x', label: 'Add', type: 'number', default: '7', min: 0, max: 99 }],
  random: () => ({ x: String(rint(4, 99)) }),
  code: {},
  run: (inp) => {
    const x = whole(inp.x, 0, 99)
    return trace((t) => {
      const S = t.calls('s')
      S.push('main').object('arr', 'array, room for 4', [1, 2, '', '']).ref('s', 'arr').set('len(s)', 2)
      t.step('start', 's sees 2 items. The array has room for 4.')
      S.push('add', { x }).ref('s', 'arr').set('len(s)', 2).role('len(s)', 'active')
      t.step('call', 'add gets its own s: the same array, and its own length.')
      S.clear().put('arr', 0, 9)
      t.step('write', 's[0] = 9 goes into the array they share.')
      S.clear().put('arr', 2, x).set('len(s)', 3)
      t.step('append', `append writes ${x} into the free place. The s of add is 3 long now.`)
      t.ask({ q: 'add ends. What does main print?', answer: '[9 2]', wrong: [`[9 2 ${x}]`, '[1 2]'], why: 'main still has its own length, 2. The 9 is inside, the new item is not.' })
      S.clear().pop()
      t.print('[9 2]')
      t.step('after', `The ${x} is in the array, but main’s s ends before it. So add has to return its s.`)
    }, { snug: true })
  },
}

/* ───────────── A filter in place ───────────── */

export const filter: Algorithm = {
  id: 'pl-go-sl-filter',
  title: 'Sorting out, in the same array',
  blurb: 'kept starts empty, at the front of xs. It can never overtake the reader.',
  legend: { active: 'read now', write: 'written', window: 'kept', dim: 'left over' },
  inputs: [
    { name: 'xs', label: 'xs', type: 'array', default: '5 1 8 2 9', maxLen: 6 },
    { name: 'm', label: 'Keep from', type: 'number', default: '5', min: 0, max: 99 },
  ],
  random: () => ({ xs: rarr(rint(4, 6), 0, 9).join(' '), m: String(rint(2, 7)) }),
  code: {},
  run: (inp) => {
    const xs = wholes(inp.xs, 1, 6, 0, 99)
    const m = whole(inp.m, 0, 99)
    const good = xs.filter((x) => x >= m).length
    return trace((t) => {
      const A = t.array('xs', xs, { label: 'xs' })
      let w = 0
      const paint = () => A.clear().range(w ? [{ from: 0, to: w - 1, role: 'window' }] : [])
      t.step('start', `Keep everything from ${m} up, and use no second array.`)
      t.step('empty', 'kept is xs[:0]: no items yet, but all the room of xs.')
      xs.forEach((x, i) => {
        paint()
        A.role(i, 'active')
        if (x < m) return t.step('skip', `${x} is below ${m}. kept stays as it is.`)
        A.set(w, x)
        w++
        paint()
        A.role(w - 1, 'write')
        t.step('keep', w - 1 === i ? `${x} stays, in its own place.` : `${x} stays. append writes it to place ${w - 1}, which has been read already.`)
      })
      t.ask({ q: `kept has ${items(good)}. What is len(xs)?`, answer: String(xs.length), wrong: [String(good), '0'], why: 'Writing through kept changes the array, never the length of xs.' })
      paint()
      for (let k = w; k < xs.length; k++) A.role(k, 'dim')
      t.print(`[${A.values().slice(0, w).join(' ')}]`)
      t.print(`[${A.values().join(' ')}]`)
      t.step('after', w === xs.length ? 'All of them stayed. xs and kept look the same.' : 'kept is right. xs has old leftovers behind it, so from now on use only kept.')
    }, { snug: true })
  },
}

export const algorithms: Algorithm[] = [...stories, window, append, call, filter]
