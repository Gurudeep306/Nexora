import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'
import { stories } from './stories'

/*
 * The life of an object: born in order and gone in reverse, copied, moved,
 * handed to a function three ways, and two owners of one block of memory.
 */

const list = (v: unknown, d: number[], max: number) => (Array.isArray(v) && v.length ? (v as number[]).slice(0, max) : d)

/* ───────────── The last made is the first gone ───────────── */

export const life: Algorithm = {
  id: 'pl-cpp-lif-life',
  title: 'The last one made is the first one gone',
  blurb: 'At a closing brace, every object of that block is destroyed, in reverse order.',
  legend: { active: 'now', done: 'alive' },
  inputs: [{ name: 's', label: 'Names (the last one in a block)', type: 'string', default: 'lamp fan radio', hint: 'two to four short words' }],
  random: () => ({ s: ['lamp fan radio', 'a b c d', 'door lamp', 'pen cup key'][rint(0, 3)] }),
  code: {},
  run: (inp) => {
    let w = [...new Set(String(inp.s ?? '').trim().split(/\s+/).filter(Boolean))].slice(0, 4).map((x) => x.slice(0, 7))
    if (w.length < 2) w = ['lamp', 'fan', 'radio']
    const inner = w[w.length - 1]
    const outer = w.slice(0, -1)
    return trace((t) => {
      const R = t.rooms('r')
      R.push('main')
      t.step('start', 'main begins. Nothing has been made yet.')
      for (const x of outer) {
        R.clear().set(x, 'on').role(x, 'active')
        t.print(`${x} on`)
        t.step('make', `${x} is made. Its constructor runs.`)
      }
      R.clear()
      R.push('a block').set(inner, 'on').role(inner, 'active')
      t.print(`${inner} on`)
      t.step('inner', `A new block, and ${inner} is made in it.`)
      t.ask({ q: 'The block ends now. What is destroyed?', answer: inner, wrong: ['All of them', 'Nothing'], why: 'Only what was made in this block, at the closing brace.' })
      R.clear().set(inner, 'off').role(inner, 'active')
      t.print(`${inner} off`)
      t.step('close', `At the brace, the destructor of ${inner} runs.`)
      R.pop()
      t.step('gone', `${inner} no longer exists. The others live on.`)
      for (const x of [...outer].reverse()) {
        R.clear().set(x, 'off').role(x, 'active')
        t.print(`${x} off`)
        t.step('end', x === outer[outer.length - 1] ? `main ends. ${x} was made last, so it goes first.` : `Then ${x}.`)
        R.forget(x)
      }
      t.step('after', 'Nobody wrote a line to switch anything off.')
    }, { snug: true })
  },
}

/* ───────────── A copy has its own data ───────────── */

export const copy: Algorithm = {
  id: 'pl-cpp-lif-copy',
  title: 'A copy is a second object',
  blurb: 'b = a copies the items too. After that, the two have nothing in common.',
  legend: { active: 'copied now', write: 'changed', done: 'copied' },
  inputs: [{ name: 'a', label: 'a', type: 'array', default: '10 20 30', maxLen: 4 }],
  random: () => ({ a: rarr(rint(2, 4), 1, 99).join(' ') }),
  code: {},
  run: (inp) => {
    const a = list(inp.a, [10, 20, 30], 4)
    const n = a.length
    return trace((t) => {
      const S = t.calls('s')
      S.push('main')
      S.object('ha', 'items of a', a).ref('a', 'ha')
      const M = t.meter('m', 'items copied', [{ label: 'all', value: n }])
      M.role = 'done'
      t.step('start', `a is a vector. ${n === 1 ? 'Its one item lies in a block of its own.' : `Its ${n} items lie in a block of their own.`}`)
      S.object('hb', 'items of b', a.map(() => '·')).ref('b', 'hb').role('b', 'active')
      t.step('room', 'b gets a new block, just as large.')
      S.clear()
      for (let i = 0; i < n; i++) {
        S.clear().put('hb', i, a[i])
        M.add()
        t.step('copy', `Copy ${a[i]}.`)
      }
      S.clear()
      t.ask({ q: 'Now b[0] = 99. What is a[0]?', answer: String(a[0]), wrong: ['99', '0'], why: 'b has its own items. In Python or Java, b = a would share them.' })
      S.put('hb', 0, 99)
      t.step('change', 'Only the block of b changes.')
      S.clear()
      t.print(`${a[0]} 99`)
      t.step('after', `Two objects, two blocks. The price: ${n} copied item${n === 1 ? '' : 's'}.`)
    }, { snug: true })
  },
}

/* ───────────── A move hands over the block ───────────── */

export const move: Algorithm = {
  id: 'pl-cpp-lif-move',
  title: 'Moving takes over what the other one had',
  blurb: 'b takes the address, and a lets go. The items themselves never move.',
  legend: { active: 'takes over', compare: 'gives it up', done: 'copied' },
  inputs: [{ name: 'a', label: 'a', type: 'array', default: '10 20 30 40', maxLen: 5 }],
  random: () => ({ a: rarr(rint(3, 5), 1, 99).join(' ') }),
  code: {},
  run: (inp) => {
    const a = list(inp.a, [10, 20, 30, 40], 5)
    const n = a.length
    return trace((t) => {
      const S = t.calls('s')
      S.push('main', { size: n })
      S.object('h', 'the items', a).ref('a', 'h')
      const M = t.meter('m', 'items copied', [{ label: 'a copy would be', value: n }])
      M.role = 'done'
      t.step('start', `a owns a block with ${n} item${n === 1 ? '' : 's'}.`)
      S.role('a', 'compare')
      t.step('allow', 'std::move(a) moves nothing yet. It only says: you may take what a has.')
      S.clear().ref('b', 'h').role('b', 'active')
      t.step('take', 'b takes the address of the block. That is one pointer, however many items there are.')
      t.ask({ q: 'What does a point to now?', answer: 'Nothing', wrong: ['b’s items', 'A copy'], why: 'Two owners would both free the block at the end. So a lets go.' })
      S.clear().set('a', 'nothing').set('size', 0).role('a', 'active')
      t.step('empty', 'a lets go. It is an ordinary vector with no items, and may be filled again.')
      S.clear()
      t.print(`0 ${n}`)
      t.step('after', `Not one item was copied. With a million items it would be just as quick.`)
    }, { snug: true })
  },
}

/* ───────────── Three ways into a function ───────────── */

export const pass: Algorithm = {
  id: 'pl-cpp-lif-pass',
  title: 'In by copy, in by reference, out for free',
  blurb: 'How an argument is written decides how many items are copied.',
  legend: { active: 'on its way', done: 'copied' },
  inputs: [{ name: 'a', label: 'v', type: 'array', default: '5 8 2', maxLen: 4 }],
  random: () => ({ a: rarr(rint(2, 4), 1, 99).join(' ') }),
  code: {},
  run: (inp) => {
    const a = list(inp.a, [5, 8, 2], 4)
    const n = a.length
    return trace((t) => {
      const S = t.calls('s')
      S.push('main')
      S.object('v', 'items of v', a).ref('v', 'v')
      const M = t.meter('m', 'items copied')
      M.role = 'done'
      t.step('start', `v has ${n === 1 ? '1 item. How does it' : `${n} items. How do they`} get into a function?`)
      S.push('by_copy').object('c', 'items of x', a).ref('x', 'c').role('x', 'active')
      M.add(n)
      t.step('copy', `x is a new vector, so ${n === 1 ? 'its one item is' : `all ${n} items are`} copied.`)
      S.pop().drop('c')
      t.step('copy-end', 'The function ends, and the copy is thrown away again.')
      S.push('by_ref').ref('x', 'v').role('x', 'active')
      t.ask({ q: 'With `&`: how many items are copied now?', answer: '0', wrong: [String(n), '1'], why: 'x is only another name for v.' })
      t.step('ref', 'With &, x is another name for v. const promises not to change it.')
      S.pop()
      S.push('make').object('c', 'items of r', a.map((y) => y * 2)).ref('r', 'c').role('r', 'active')
      t.step('build', 'make builds a new vector and will return it.')
      S.clear().givesRef('c')
      t.step('return', 'return hands over the block itself. No item is copied.')
      S.pop('w')
      t.step('land', 'w in main owns it now.')
      S.clear()
      t.print(String(n))
      t.step('after', `${n} item${n === 1 ? ' was' : 's were'} copied in all, and only because of by_copy.`)
    }, { snug: true })
  },
}

/* ───────────── Two owners, one block ───────────── */

export const owners: Algorithm = {
  id: 'pl-cpp-lif-owner',
  title: 'Two owners of one block',
  blurb: 'The class keeps a plain pointer. The copy the compiler writes copies the pointer, not what it points to.',
  legend: { active: 'now', write: 'changed', removed: 'broken' },
  inputs: [{ name: 'a', label: 'Items', type: 'array', default: '7 4', maxLen: 4 }],
  random: () => ({ a: rarr(rint(1, 4), 1, 99).join(' ') }),
  code: {},
  run: (inp) => {
    const a = list(inp.a, [7, 4], 4)
    return trace((t) => {
      const S = t.calls('s')
      S.push('main')
      S.object('h', 'a block from new', a).ref('a.data', 'h')
      t.step('make', 'The constructor of a gets a block with new. a keeps its address.')
      S.ref('b.data', 'h').role('b.data', 'active')
      t.step('copy', 'Buffer b = a copies each member. The member is an address, so now both point to one block.')
      S.clear()
      t.ask({ q: 'Both destructors run. How often is it freed?', answer: 'Twice', wrong: ['Once', 'Never'], why: 'There is only one block. Freeing it twice breaks the program.' })
      S.set('b.data', 'freed').drop('h').set('a.data', 'dangling').role('b.data', 'active')
      t.step('first', 'b goes first and frees the block. a still has the old address.')
      S.clear().role('a.data', 'removed')
      t.print('free(): double free detected')
      t.step('second', 'Then a frees the same block again. The program is stopped.')
      S.clear()
      t.step('after', 'Who owns the block? The class has to answer that, or leave it to a vector.')
    }, { snug: true })
  },
}

export const algorithms: Algorithm[] = [...stories, life, copy, move, pass, owners]
