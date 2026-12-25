import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { stories } from './stories'

/*
 * Dynamic memory in C and C++: the life of a block, growing by doubling, who
 * owns a block, a pointer used after free, and a leak found by a tool.
 */

const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))

/* ───────────── The life of a block ───────────── */

export const block: Algorithm = {
  id: 'pl-dyn-block',
  title: 'Ask, fill, use, give back',
  blurb: 'n is known only while the program runs. So the room for n numbers comes from the heap.',
  legend: { active: 'new', write: 'filled' },
  inputs: [{ name: 'n', label: 'n', type: 'number', default: '3', min: 1, max: 5 }],
  random: () => ({ n: String(rint(1, 5)) }),
  code: {},
  run: (inp, lang = 'c') => {
    const n = num(inp.n, 3, 1, 5)
    const cpp = lang === 'cpp'
    const NIL = cpp ? 'nullptr' : 'NULL'
    return trace((t) => {
      const S = t.calls('s')
      S.push('main', { n })
      t.step('start', `n is ${n}. No array in the program has this size.`)
      S.object('b', 'the block', Array(n).fill('?')).ref('a', 'b').role('a', 'active')
      t.step('ask', `${cpp ? 'new' : 'malloc'} finds room for ${n} ${n === 1 ? 'int' : 'ints'}, and a gets the address.`)
      t.ask({ q: 'What is in the new block?', answer: 'nobody knows', wrong: ['zeros', 'nothing at all'], why: 'Whatever was there before. So write first, and read later.' })
      S.clear()
      for (let i = 0; i < n; i++) S.put('b', i, i * i)
      t.step('fill', 'From here on it is used like any array.')
      S.clear().drop('b').set('a', 'old address')
      t.step('free', `${cpp ? 'delete[]' : 'free'} gives the block back. a still holds the address, and must not be followed.`)
      S.set('a', NIL).role('a', 'write')
      t.step('null', `With ${NIL} in a, nobody can follow it by mistake.`)
      S.clear()
      t.step('after', `One ${cpp ? 'new[], one delete[]' : 'malloc, one free'}. That is the whole rule, and the hard part is to keep it.`)
    }, { snug: true })
  },
}

/* ───────────── Growing by doubling ───────────── */

export const grow: Algorithm = {
  id: 'pl-dyn-grow',
  title: 'Full? Twice as much',
  blurb: 'count numbers are in the block, and cap would fit.',
  legend: { active: 'new', write: 'copied into the larger block', compare: 'full' },
  inputs: [{ name: 'n', label: 'How many numbers', type: 'number', default: '5', min: 1, max: 7 }],
  random: () => ({ n: String(rint(2, 7)) }),
  code: {},
  run: (inp) => {
    const n = num(inp.n, 5, 1, 7)
    return trace((t) => {
      let cap = 2
      let copies = 0
      const A = t.array('a', ['', ''], { dense: true, index: false })
      t.step('start', 'Room for two at first.', { count: 0, cap, copies })
      for (let i = 0; i < n; i++) {
        if (i === cap) {
          if (cap === 2) t.ask({ q: 'count is cap: no room left. What does the program do?', answer: 'get a block twice as large', wrong: ['get one more place', 'write past the end'], why: 'One more place each time would copy everything each time.' })
          A.clear()
          for (let k = 0; k < i; k++) A.role(k, 'write')
          for (let k = 0; k < cap; k++) A.push('')
          copies += cap
          cap *= 2
          t.step('grow', `A block for ${cap}. The ${i} numbers are copied over, and the old block is given back.`, { count: i, cap, copies })
        }
        A.clear()
        A.set(i, i + 1)
        A.role(i, 'active')
        t.step('add', `${i + 1} goes to place ${i}.`, { count: i + 1, cap, copies })
      }
      A.clear()
      t.step('after', copies ? `${n} numbers, ${copies} copies. With doubling there are never more than two for each number.` : 'Everything fitted. Try more numbers.', { count: n, cap, copies })
    }, { snug: true })
  },
}

/* ───────────── Whose is it? ───────────── */

export const own: Algorithm = {
  id: 'pl-dyn-own',
  title: 'Who gives it back?',
  blurb: 'make asks for a Point, show looks at it, and main must know who frees it.',
  legend: { active: 'arrived now' },
  inputs: [
    { name: 'x', label: 'x', type: 'number', default: '3', min: 0, max: 99 },
    { name: 'y', label: 'y', type: 'number', default: '4', min: 0, max: 99 },
  ],
  random: () => ({ x: String(rint(0, 9)), y: String(rint(0, 9)) }),
  code: {},
  run: (inp, lang = 'c') => {
    const x = num(inp.x, 3, 0, 99)
    const y = num(inp.y, 4, 0, 99)
    const free = lang === 'cpp' ? 'delete' : 'free'
    return trace((t) => {
      const S = t.calls('s')
      S.push('main').push('make').object('o', '', { x, y }).ref('p', 'o').role('p', 'active')
      t.step('make', 'make asks for a Point and fills it.')
      S.clear().pop().ref('a', 'o').role('a', 'active')
      t.step('back', 'make is over, and its p is gone. The Point stays, and a holds its address now.')
      S.clear().push('show').ref('q', 'o').role('q', 'active')
      t.print(`${x} ${y}`)
      t.step('show', 'show borrows it: a second pointer to the same Point.')
      t.ask({ q: 'show is about to end. Must it free the Point?', answer: 'No, main still needs it', wrong: ['Yes, every function must'], why: 'It was only lent. main got it from make, so main owns it.' })
      S.clear().pop()
      t.step('after1', 'Back in main, and the Point is still there.')
      S.drop('o').set('a', 'old address')
      t.step('free', `main owns it, so main says ${free}. Once.`)
      t.step('after', 'The computer keeps no list of owners. It is in your head, so write it down in a comment.')
    }, { snug: true })
  },
}

/* ───────────── Used after it was given back ───────────── */

export const dangle: Algorithm = {
  id: 'pl-dyn-dangle',
  title: 'Somebody else lives there now',
  blurb: 'p and q hold the same address. Then the block is given back, and handed out again.',
  legend: { active: 'arrived now', write: 'written', removed: 'read by mistake' },
  inputs: [{ name: 'v', label: 'The number behind p', type: 'number', default: '5', min: 1, max: 98 }],
  random: () => ({ v: String(rint(1, 98)) }),
  code: {},
  run: (inp, lang = 'c') => {
    const v = num(inp.v, 5, 1, 98)
    const cpp = lang === 'cpp'
    return trace((t) => {
      const S = t.calls('s')
      S.push('main').object('b', 'a block', [v]).ref('p', 'b').ref('q', 'b').role('q', 'active')
      t.step('two', 'q = p copies the address. Two pointers, one block.')
      S.clear().object('b', 'free', [v]).set('p', 'old address')
      t.step('free', `${cpp ? 'delete p' : 'free(p)'} gives it back. The number may still be there, or already be something else. The block is no longer yours.`)
      S.object('b', "r's block", ['?']).ref('r', 'b').role('r', 'active')
      t.step('reuse', `The next ${cpp ? 'new' : 'malloc'} often gets the same place again. Now it belongs to r.`)
      S.clear().put('b', 0, 99)
      t.step('write', 'r writes its own number.')
      t.ask({ q: `q still has the old address. What does *q read?`, answer: '99', wrong: [String(v), 'nothing'], why: 'The address is the same, and somebody else lives there.' })
      S.clear().put('b', 0, 99, 'removed').role('q', 'active')
      t.print('99')
      t.step('read', `Not ${v}. No crash and no message, only a wrong number.`)
      S.clear()
      t.step('after', 'This is use after free. It may go well a hundred times, and then not.')
    }, { snug: true })
  },
}

/* ───────────── A leak, and the tool that sees it ───────────── */

export const leak: Algorithm = {
  id: 'pl-dyn-leak',
  title: 'The block nobody can reach',
  blurb: 'p gets a new block, once with and once without giving back the old one.',
  legend: { active: 'arrived now', removed: 'lost' },
  inputs: [{ name: 'first', label: 'tidy', type: 'string', default: 'false', hint: 'true or false' }],
  random: () => ({ first: rint(0, 1) ? 'true' : 'false' }),
  code: {},
  run: (inp, lang = 'c') => {
    const good = String(inp.first ?? '').trim().toLowerCase().startsWith('t')
    const cpp = lang === 'cpp'
    return trace((t) => {
      const S = t.calls('s')
      S.push('main').object('a', 'block 1', [1, 2, 3]).ref('p', 'a').role('p', 'active')
      t.step('one', 'p is the only one who knows where block 1 is.')
      S.clear()
      if (good) {
        S.drop('a').set('p', 'old address')
        t.step('give', 'Block 1 goes back, while p still knows it.')
      } else t.ask({ q: 'p now gets the address of a second block. Who still knows block 1?', answer: 'nobody', wrong: ['p', 'main'], why: 'p holds one address. The old one is overwritten.' })
      S.object('b', 'block 2', [4, 5, 6]).ref('p', 'b').role('p', 'active')
      if (!good) for (let i = 0; i < 3; i++) S.put('a', i, i + 1, 'removed')
      t.step('two', good ? 'A second block. Nothing is lost.' : 'Block 1 is still taken, and nobody can give it back any more.')
      if (good) t.ask({ q: 'What is still taken when the program ends?', answer: 'nothing', wrong: ['block 1', 'block 2'], why: 'Block 1 is back already, and block 2 goes back next.' })
      S.clear()
      if (!good) for (let i = 0; i < 3; i++) S.put('a', i, i + 1, 'removed')
      S.drop('b').set('p', 'old address')
      t.step('free', `${cpp ? 'delete[] p' : 'free(p)'} gives back block 2.`)
      t.print(good ? 'no leaks' : '12 bytes leaked')
      t.step('after', good ? 'As many back as taken. The tool has nothing to say.' : 'The program ends as if all were well. Only a tool that counts sees the 12 bytes.')
    }, { snug: true })
  },
}

export const algorithms: Algorithm[] = [...stories, block, grow, own, dangle, leak]
