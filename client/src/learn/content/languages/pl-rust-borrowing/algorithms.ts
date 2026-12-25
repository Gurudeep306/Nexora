import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { whole, wholes } from '../own'
import { stories } from './stories'

/*
 * Borrowing: several readers, one writer, why not both, where a loan ends, and
 * the three places a borrow error names.
 */

const few = () => Array.from({ length: rint(2, 3) }, () => rint(1, 9)).join(' ')
const show = (v: number[]) => `[${v.join(', ')}]`

/* ───────────── Many may look ───────────── */

export const look: Algorithm = {
  id: 'pl-rust-bor-look',
  title: 'Many may look',
  blurb: 'A & leads to a value that someone else owns.',
  legend: { active: 'now' },
  inputs: [{ name: 'v', label: 'Numbers', type: 'array', default: '3 1 4', maxLen: 4, min: 0, max: 99 }],
  random: () => ({ v: few() }),
  code: {},
  run: (inp) => {
    const v = wholes(inp.v, 1, 4, 0, 99)
    return trace((t) => {
      const S = t.calls('s')
      S.push('main').object('l', 'the list', v).ref('v', 'l').role('v', 'active')
      t.step('make', 'v owns the list.')
      S.clear().ref('a', 'l').role('a', 'active')
      t.step('first', 'a borrows it. That is an arrow, not a copy, and v stays the owner.')
      t.ask({ q: 'a is looking at the list. May b look too?', answer: 'Yes', wrong: ['No, one at a time'], why: 'Looking changes nothing, so nobody is in the way.' })
      S.clear().ref('b', 'l').role('b', 'active')
      t.step('second', 'b looks as well. There may be as many readers as you like.')
      S.clear().role('a', 'active')
      t.print(String(v[0]))
      t.step('read', `a[0] goes along the arrow and reads ${v[0]}.`)
      S.clear().put('l', 0, v[0], 'dim')
      t.step('write', 'Writing through a is refused: & lends for reading only.')
      S.clear().role('v', 'active')
      t.print(show(v))
      t.step('owner', 'When a and b end, nothing is freed. The list belongs to v alone.')
    }, { snug: true })
  },
}

/* ───────────── One may change ───────────── */

export const change: Algorithm = {
  id: 'pl-rust-bor-change',
  title: 'One may change',
  blurb: '&mut lends a value to one place, which may write to it.',
  legend: { active: 'now', dim: 'lent: hands off' },
  inputs: [
    { name: 'v', label: 'Numbers', type: 'array', default: '3 1', maxLen: 3, min: 0, max: 99 },
    { name: 'x', label: 'Put in', type: 'number', default: '4', min: 0, max: 99 },
  ],
  random: () => ({ v: few(), x: String(rint(1, 99)) }),
  code: {},
  run: (inp) => {
    const v = wholes(inp.v, 1, 3, 0, 99)
    const x = whole(inp.x, 0, 99)
    return trace((t) => {
      const S = t.calls('s')
      S.push('main').object('l', 'the list', v).ref('v', 'l').role('v', 'active')
      t.step('make', 'v owns the list, and says mut: it may be changed.')
      S.clear().push('add').refTo('r', 'v').role('r', 'active')
      t.step('call', 'r is an arrow to v. As long as r is used, main may not touch v.')
      S.clear().object('l', 'the list', [...v, x]).put('l', v.length, x)
      t.step('push', `r writes into the list of main: ${x} is added.`)
      t.ask({ q: 'add is over. Who owns the list now?', answer: 'v', wrong: ['r', 'Nobody'], why: 'It was only lent, so v had it all the time.' })
      S.clear().pop().role('v', 'active')
      t.step('end', 'r ends, and the loan with it. v may be used again.')
      S.clear()
      t.print(show([...v, x]))
      t.step('back', 'The change is there, and nothing was handed back.')
    }, { snug: true })
  },
}

/* ───────────── Why not both ───────────── */

export const either: Algorithm = {
  id: 'pl-rust-bor-either',
  title: 'Why not both?',
  blurb: 'One place looks into a list while another makes it longer. What could go wrong?',
  legend: { active: 'now', dim: 'freed' },
  inputs: [
    { name: 'v', label: 'Numbers', type: 'array', default: '3 1', maxLen: 3, min: 0, max: 99 },
    { name: 'x', label: 'Put in', type: 'number', default: '4', min: 0, max: 99 },
  ],
  random: () => ({ v: few(), x: String(rint(1, 99)) }),
  code: {},
  run: (inp) => {
    const v = wholes(inp.v, 1, 3, 0, 99)
    const x = whole(inp.x, 0, 99)
    return trace((t) => {
      const S = t.calls('s')
      S.push('main').object('l', 'full block', v).ref('v', 'l').role('v', 'active')
      t.step('make', 'The block of v is full: there is no room for one more.')
      S.clear().ref('first', 'l').role('first', 'active')
      t.step('look', 'first looks into this block.')
      t.ask({ q: 'If push ran now, where would the longer list go?', answer: 'Into a new, larger block', wrong: ['Into the same block'], why: 'A full block cannot grow, so the list moves house.' })
      S.clear().object('n', 'new block', [...v, x]).ref('v', 'n').role('v', 'active')
      t.step('push', 'Suppose it ran. The numbers move to a larger block, and v goes along.')
      S.clear().object('l', 'freed', v.map(() => '?'))
      v.forEach((_, i) => S.put('l', i, '?', 'dim'))
      S.role('first', 'active')
      t.step('moved', 'The old block is freed. first still leads there, and would read rubbish.')
      S.clear().drop('n').object('l', 'full block', v).ref('v', 'l')
      t.step('refuse', 'So Rust refuses this push while first is still needed.')
      S.role('first', 'active')
      t.print(String(v[0]))
      t.step('use', `Without it, first is safe and reads ${v[0]}. Many may look, or one may change: never both.`)
    }, { snug: true })
  },
}

/* ───────────── Until the last use ───────────── */

export const until: Algorithm = {
  id: 'pl-rust-bor-until',
  title: 'Until the last use',
  blurb: 'Each row is a line of the program. How far down does the loan reach?',
  legend: { active: 'this line', compare: 'first and last line of the loan', dim: 'refused' },
  inputs: [{ name: 'x', label: 'Put in', type: 'number', default: '4', min: 0, max: 99 }],
  random: () => ({ x: String(rint(0, 99)) }),
  code: {},
  run: (inp) => {
    const x = whole(inp.x, 0, 99)
    return trace((t) => {
      const G = t.grid('g', [['made', ''], ['', ''], ['', ''], ['', ''], ['', '']], { rowLabels: ['1', '2', '3', '4', '5'], dense: true, colLabels: ['v', 'first'] })
      G.role(0, 0, 'active')
      t.step('make', 'Line 1 makes v. Nobody borrows it yet.')
      G.clear().set(1, 0, 'lent')
      G.set(1, 1, 'starts')
      G.role(1, 1, 'active')
      t.step('look', 'Line 2: first looks at v. The loan starts here.')
      G.clear().set(2, 0, 'lent')
      G.set(2, 1, 'read')
      G.role(2, 1, 'active')
      t.print('3')
      t.step('read', 'Line 3 uses first. Below it, first is never used again.')
      t.ask({ q: 'first is still in scope. May line 4 change v?', answer: 'Yes', wrong: ['No'], why: 'A loan reaches to the last use, not to the brace.' })
      G.clear().set(3, 0, `+ ${x}`)
      G.role(1, 1, 'compare').role(2, 1, 'compare').role(3, 0, 'active')
      t.step('push', `The loan is lines 2 and 3. Line 4 comes after it, so ${x} may go in.`)
      G.clear().set(4, 1, 'read')
      G.set(3, 1, '…')
      G.set(3, 0, 'refused')
      G.role(1, 1, 'compare').role(4, 1, 'compare').role(3, 0, 'dim')
      t.step('again', 'Now add line 5. The loan reaches further, right over line 4, and line 4 is refused.')
    })
  },
}

/* ───────────── Three places in one message ───────────── */

export const message: Algorithm = {
  id: 'pl-rust-bor-message',
  title: 'Three places in one message',
  blurb: 'A borrow error is a short story: a loan, a clash, and the use that keeps the loan alive.',
  legend: { active: 'read this', done: 'read' },
  inputs: [{ name: 'x', label: 'Put in', type: 'number', default: '9', min: 0, max: 99 }],
  random: () => ({ x: String(rint(0, 99)) }),
  code: {},
  run: (inp) => {
    const x = whole(inp.x, 0, 99)
    return trace((t) => {
      const G = t.grid('g', [['&v[0]', ''], [`push(${x})`, ''], ['println!', '']], { rowLabels: ['2', '3', '4'], colLabels: ['the code', 'says'] })
      t.step('head', 'E0502: v cannot be changed, because it is also lent. Now look for three marks.')
      G.set(0, 1, 'the loan')
      G.role(0, 1, 'active')
      t.step('loan', '"immutable borrow occurs here". Line 2 is where the loan begins.')
      G.role(0, 1, 'done').set(1, 1, 'the clash')
      G.role(1, 1, 'active')
      t.step('clash', '"mutable borrow occurs here". Line 3 wants to change v in the middle of it.')
      G.role(1, 1, 'done').set(2, 1, 'used later')
      G.role(2, 1, 'active')
      t.step('later', '"later used here". Line 4 is the reason why the loan is not over.')
      t.ask({ q: 'println! moves above push. Is the program accepted?', answer: 'Yes', wrong: ['No'], why: 'Then the loan is over before the push.' })
      G.rows = [['&v[0]', 'the loan'], ['println!', 'the last use'], [`push(${x})`, 'no clash']]
      G.clear().role(2, 1, 'active')
      t.print('3')
      t.step('fix', 'The usual cure: end the loan earlier, or start it later.')
    })
  },
}

export const algorithms: Algorithm[] = [...stories, look, change, either, until, message]
