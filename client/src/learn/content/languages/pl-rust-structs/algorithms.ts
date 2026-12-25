import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { whole } from '../own'
import { stories } from './stories'

/*
 * Structs and impl: what self leads to, three kinds of self, a value that can
 * only be made in one way, and what happens when a value ends.
 */

/* ───────────── What is self? ───────────── */

export const method: Algorithm = {
  id: 'pl-rust-sct-method',
  title: 'What is self?',
  blurb: 'A method is a function whose first argument stands before the dot.',
  legend: { active: 'now' },
  inputs: [
    { name: 'w', label: 'w', type: 'number', default: '3', min: 1, max: 9 },
    { name: 'h', label: 'h', type: 'number', default: '4', min: 1, max: 9 },
  ],
  random: () => ({ w: String(rint(1, 9)), h: String(rint(1, 9)) }),
  code: {},
  run: (inp) => {
    const w = whole(inp.w, 1, 9)
    const h = whole(inp.h, 1, 9)
    return trace((t) => {
      const S = t.calls('s')
      S.push('main').object('r', 'Rect', { w, h }).ref('r', 'r').role('r', 'active')
      t.step('make', 'r is one value with two named fields.')
      S.clear().push('area').ref('self', 'r').role('self', 'active')
      t.step('call', 'r.area() lends r to the method. Inside, it is called self.')
      S.clear().gives(w * h)
      t.step('area', `self.w times self.h is ${w * h}.`)
      S.clear().pop('a')
      t.step('back', 'The loan is over, and r is as it was.')
      S.clear().push('widen', { by: 2 }).ref('self', 'r').role('self', 'active')
      t.step('call2', 'widen takes &mut self, so it may change r.')
      S.clear().put('r', 'w', w + 2)
      t.step('widen', `self.w is the w of r itself: ${w} becomes ${w + 2}.`)
      t.ask({ q: 'What would r.area() give now?', answer: String((w + 2) * h), wrong: [String(w * h), String(w * (h + 2))], why: 'widen changed r itself, not a copy.' })
      S.clear().pop()
      t.step('after', `r is wider for everyone: ${w + 2} times ${h} is ${(w + 2) * h}.`)
    }, { snug: true })
  },
}

/* ───────────── Three kinds of self ───────────── */

export const selves: Algorithm = {
  id: 'pl-rust-sct-selves',
  title: 'Look, change, or take',
  blurb: 'An order is asked, changed and sent. Each method says what it needs.',
  legend: { active: 'now', dim: 'given away' },
  inputs: [
    { name: 'n', label: 'Teas', type: 'number', default: '2', min: 1, max: 9 },
    { name: 'm', label: 'More', type: 'number', default: '3', min: 1, max: 9 },
  ],
  random: () => ({ n: String(rint(1, 9)), m: String(rint(1, 9)) }),
  code: {},
  run: (inp) => {
    const n = whole(inp.n, 1, 9)
    const m = whole(inp.m, 1, 9)
    return trace((t) => {
      const S = t.calls('s')
      S.push('main').object('o', 'Order', { teas: n }).ref('o', 'o').role('o', 'active')
      t.step('make', `An order for ${n} tea${n === 1 ? '' : 's'}. main owns it.`)
      S.clear().push('price').ref('self', 'o').gives(n * 10)
      t.step('price', '&self: price only looks. Anyone may call it, as often as they like.')
      S.clear().pop().push('add', { k: m }).ref('self', 'o').put('o', 'teas', n + m)
      t.step('add', '&mut self: add changes the order, so o has to be mut.')
      S.clear().pop()
      t.ask({ q: 'send takes self, without a &. What about o after o.send()?', answer: 'It cannot be used again', wrong: ['It is empty', 'It is as before'], why: 'The order itself goes into the method, and ends there.' })
      S.set('o', '–').role('o', 'dim').push('send').ref('self', 'o').role('self', 'active')
      t.step('send', 'self: the order moves into send. main does not have it any more.')
      S.clear().pop().drop('o').role('o', 'dim')
      t.print(`${n + m} sent`)
      t.step('end', 'send is over, and the order with it.')
      t.step('after', 'So nobody can add to an order that was sent. The compiler sees to that.')
    }, { snug: true })
  },
}

/* ───────────── Only through this door ───────────── */

export const door: Algorithm = {
  id: 'pl-rust-sct-door',
  title: 'Only through one door',
  blurb: 'A score is always from 0 to 100. Who makes sure of that?',
  legend: { active: 'now', dim: 'refused' },
  inputs: [
    { name: 'a', label: 'First try', type: 'number', default: '130', min: 101, max: 999 },
    { name: 'b', label: 'Second try', type: 'number', default: '80', min: 0, max: 100 },
    { name: 'k', label: 'Add', type: 'number', default: '35', min: 1, max: 99 },
  ],
  random: () => ({ a: String(rint(101, 200)), b: String(rint(40, 100)), k: String(rint(10, 90)) }),
  code: {},
  run: (inp) => {
    const a = whole(inp.a, 101, 999)
    const b = whole(inp.b, 0, 100)
    const k = whole(inp.k, 1, 99)
    const end = Math.min(100, b + k)
    return trace((t) => {
      const S = t.calls('s')
      S.push('main', { a: ' ', b: ' ' }).push('new', { n: a }).role('n', 'active')
      t.step('try', `new is the only way to make a Score. It is asked for ${a}.`)
      S.clear().gives('None')
      t.step('no', `${a} is above 100, so new makes none.`)
      S.clear().pop('a')
      S.clear().push('new', { n: b }).role('n', 'active')
      t.step('try', `A second try, with ${b}.`)
      S.clear().pop().object('s', 'Score', { value: b }).ref('b', 's').role('b', 'active')
      t.step('yes', `${b} is fine, and this is the value.`)
      t.ask({ q: `b.add(${k}). What is in value then?`, answer: String(end), wrong: [String(b + k === end ? b : b + k), String(end === 100 ? 0 : 100)], why: end < b + k ? 'add keeps the promise too: it stops at 100.' : 'It stays below 100, so nothing is cut off.' })
      S.clear().push('add', { k }).ref('self', 's').put('s', 'value', end)
      t.step('add', end < b + k ? `${b + k} would be too much. add stops at 100.` : `${b} plus ${k} is ${end}, and that is allowed.`)
      S.clear().pop()
      t.step('field', 'b.value = 500 from outside is refused by the compiler: the field is private.')
      t.step('after', 'All ways in keep the promise. So nobody ever has to check it again.')
    }, { snug: true })
  },
}

/* ───────────── The end of a value ───────────── */

export const drop: Algorithm = {
  id: 'pl-rust-sct-drop',
  title: 'The end of a value',
  blurb: 'Three doors are opened. When does each one close, and in which order?',
  legend: { active: 'opened', dim: 'closed' },
  inputs: [{ name: 'n', label: 'First number', type: 'number', default: '1', min: 1, max: 97 }],
  random: () => ({ n: String(rint(1, 97)) }),
  code: {},
  run: (inp) => {
    const n = whole(inp.n, 1, 97)
    return trace((t) => {
      const M = t.grid('m', [[' '], [' '], [' ']], { rowLabels: ['a', 'b', 'c'], colLabels: ['main owns'] })
      const row = { a: 0, b: 1, c: 2 }
      M.set(row.a, 0, `door ${n}`)
      M.role(row.a, 0, 'active')
      t.step('a', `a owns door ${n}.`)
      M.clear()
      M.set(row.b, 0, `door ${n + 1}`)
      M.role(row.b, 0, 'active')
      t.step('b', `b owns door ${n + 1}.`)
      M.clear()
      M.set(row.c, 0, `door ${n + 2}`)
      M.role(row.c, 0, 'active')
      t.step('c', `c owns door ${n + 2}.`)
      const close = (k: 'a' | 'b' | 'c') => {
        M.set(row[k], 0, 'closed')
        M.role(row[k], 0, 'dim')
      }
      M.clear()
      close('b')
      t.print(`${n + 1} closes`)
      t.step('early', `drop(b) ends it now. Its own drop runs: door ${n + 1} closes.`)
      t.ask({ q: 'main ends. Which door closes first?', answer: `Door ${n + 2}, made last`, wrong: [`Door ${n}, made first`, 'Both at once'], why: 'What was made last may need what was made before. So it goes first.' })
      close('c')
      t.print(`${n + 2} closes`)
      t.step('end', `c was made last, so it ends first: door ${n + 2} closes.`)
      close('a')
      t.print(`${n} closes`)
      t.step('end', `Then a: door ${n} closes.`)
      t.step('after', 'Nobody wrote a line to close them. Files, locks and memory work the same way.')
    }, { snug: true })
  },
}

export const algorithms: Algorithm[] = [...stories, method, selves, door, drop]
