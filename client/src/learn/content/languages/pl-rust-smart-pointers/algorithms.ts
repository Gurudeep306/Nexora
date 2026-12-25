import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'
import { oneOf, typed, whole, wholes } from '../own'
import { stories } from './stories'

/*
 * Smart pointers: a list out of Boxes, a count of owners, a rule that is
 * checked while the program runs, and two values that hold each other.
 */

/* ───────────── A list out of Boxes ───────────── */

export const box: Algorithm = {
  id: 'pl-rust-ptr-box',
  title: 'A list out of boxes',
  blurb: 'Each node holds a number and the rest of the list. How large is a node?',
  legend: { active: 'now', done: 'added' },
  inputs: [{ name: 'a', label: 'Numbers', type: 'array', default: '3 8 5', maxLen: 4 }],
  random: () => ({ a: rarr(rint(2, 4), 1, 9).join(' ') }),
  code: {},
  run: (inp) => {
    const a = wholes(inp.a, 2, 4, 0, 99)
    return trace((t) => {
      const L = t.list('l', [], { label: 'list', showHead: true })
      t.step('make', 'End is an empty list.')
      a.forEach((x, i) => {
        if (i === 1) t.ask({ q: 'Suppose a node held the next one itself, without a Box. How large would it be?', answer: 'Endlessly large', wrong: ['16 bytes', 'Twice as large'], why: 'A node in a node in a node… With a Box, only a pointer lies in it.' })
        const old = L.head
        const id = L.add(x, 0)
        L.link(id, old)
        L.setHead(id)
        L.clear()
        L.role(id, 'active')
        t.step('node', i ? `A new node with ${x}. Its Box leads to the list so far.` : `A node with ${x}. Its Box leads to End.`)
      })
      let sum = 0
      let at = L.head
      while (at) {
        L.clear()
        L.role(at, 'active')
        sum += Number(L.v(at))
        t.step('walk', `Add ${L.v(at)}: ${sum}. Then go on to the rest.`)
        at = L.next(at)
      }
      L.clear()
      t.print(String(sum))
      t.step('after', 'Each node owns the next one. When the first goes, the whole chain is freed.')
    }, { snug: true })
  },
}

/* ───────────── Counting the owners ───────────── */

export const rc: Algorithm = {
  id: 'pl-rust-ptr-rc',
  title: 'Who is the last one?',
  blurb: 'With Rc, a value may have several owners. It counts them.',
  legend: { active: 'now', write: 'the count' },
  inputs: [{ name: 'w', label: 'Text', type: 'string', default: 'map', hint: 'up to 6 letters' }],
  random: () => ({ w: ['map', 'song', 'photo', 'Goa'][rint(0, 3)] }),
  code: {},
  run: (inp) => {
    const w = typed(inp.w, /^\p{L}{1,6}$/u, 'Type a word of 1 to 6 letters.')
    return trace((t) => {
      const S = t.calls('s')
      S.push('main').object('r', 'on the heap', { count: 1, text: w }).ref('a', 'r').role('a', 'active')
      t.step('make', 'a is the only owner. The count is 1.')
      S.clear().ref('b', 'r').put('r', 'count', 2)
      t.step('clone', 'Rc::clone copies the pointer, not the text. The count goes up.')
      S.clear().push('show').ref('r', 'r').put('r', 'count', 3)
      t.step('call', 'show gets a pointer of its own: three owners.')
      S.clear().pop().put('r', 'count', 2)
      t.print(w)
      t.step('back', 'show has ended, and its pointer with it. The count goes down.')
      t.ask({ q: 'Now drop(a). Is the text freed?', answer: 'No, b still needs it', wrong: ['Yes, a has made it', 'Yes, but b keeps a copy'], why: 'Whoever goes takes one off the count. Only at 0 is it freed.' })
      S.clear().forget('a').put('r', 'count', 1)
      t.step('drop', 'a is gone. The count is 1, so the text stays.')
      S.clear().forget('b').drop('r')
      t.step('after', 'main ends, and b was the last one. The count is 0, and the text is freed.')
    }, { snug: true })
  },
}

/* ───────────── Checked while it runs ───────────── */

export const refcell: Algorithm = {
  id: 'pl-rust-ptr-refcell',
  title: 'Asked at the door',
  blurb: 'Two owners, and both may change the value.',
  legend: { active: 'now', write: 'changed', removed: 'not allowed' },
  inputs: [
    { name: 'x', label: 'Money', type: 'number', default: '50', min: 0, max: 99 },
    { name: 'n', label: 'Add', type: 'number', default: '20', min: 1, max: 99 },
  ],
  random: () => ({ x: String(rint(1, 9) * 10), n: String(rint(1, 9) * 5) }),
  code: {},
  run: (inp) => {
    const x = whole(inp.x, 0, 99)
    const n = whole(inp.n, 1, 99)
    return trace((t) => {
      const S = t.calls('s')
      S.push('main').object('c', 'RefCell', { inside: 'nobody', money: x }).ref('om', 'c').ref('asha', 'c').clear()
      t.step('make', 'om and asha share one RefCell. It notes who is looking inside.')
      S.put('c', 'inside', 'a writer')
      t.step('lock', 'om.borrow_mut(): nobody is inside, so om may come in to write.')
      S.clear().put('c', 'money', x + n)
      t.step('write', `${x} becomes ${x + n}.`)
      S.clear().put('c', 'inside', 'nobody')
      t.step('free', 'The line ends, and the borrow with it. The door is free again.')
      S.clear().put('c', 'inside', 'a reader')
      t.step('read', `asha.borrow(): r looks at the ${x + n}, and keeps looking.`)
      t.ask({ q: 'r is still there. Now om.borrow_mut() again. What happens?', answer: 'The program stops', wrong: ['om waits', 'om gets in'], why: 'Many readers or one writer. RefCell checks it while the program runs, and panics.' })
      S.clear().put('c', 'inside', 'a reader', 'removed')
      t.step('panic', 'A reader is inside, so there is no way in for a writer: already borrowed.')
      S.clear()
      t.step('after', 'The rule is the same as for & and &mut. Only the moment of the check is later.')
    }, { snug: true })
  },
}

/* ───────────── Two that hold each other ───────────── */

export const weak: Algorithm = {
  id: 'pl-rust-ptr-weak',
  title: 'Two that hold each other',
  blurb: 'A folder holds its file, and the file knows its folder.',
  legend: { write: 'changed' },
  inputs: [{ name: 'k', label: 'The way back is', type: 'string', default: 'Rc', hint: 'Rc or Weak' }],
  random: () => ({ k: ['Rc', 'Weak'][rint(0, 1)] }),
  code: {},
  run: (inp) => {
    const k = oneOf(inp.k, ['Rc', 'Weak'] as const)
    const strong = k === 'Rc'
    return trace((t) => {
      const S = t.calls('s')
      S.push('main').object('d', 'folder', { count: 1, file: '–' }).ref('d', 'd')
      S.object('f', 'file', { count: 1, up: '–' }).far('f').ref('f', 'f').clear()
      t.step('make', 'Two values, with one owner each.')
      S.aim('d', 'file', 'f', null).put('f', 'count', 2)
      t.step('down', 'The folder becomes an owner of the file too: its count is 2.')
      S.clear().aim('f', 'up', 'd', null)
      if (strong) S.put('d', 'count', 2)
      t.step('up', strong ? 'The file becomes an owner of the folder. Now they hold each other.' : 'The way back is Weak. It leads to the folder, but does not count.')
      t.ask({ q: 'main ends, and d and f are gone. What is freed?', answer: strong ? 'Nothing' : 'Both', wrong: strong ? ['Both', 'Only the file'] : ['Nothing', 'Only the file'], why: strong ? 'Each is still held by the other, so no count gets to 0.' : 'Nobody owns the folder any more. It goes, and lets go of the file.' })
      if (strong) {
        S.clear().forget('f').forget('d').put('f', 'count', 1).put('d', 'count', 1, 'compare')
        t.step('end', 'Both counts are 1, and nobody can reach them. The memory is lost: a leak.')
        S.clear()
        t.step('after', 'So make one of the two ways Weak: owners downwards, Weak upwards. Try it above.')
      } else {
        S.clear().forget('f').forget('d').drop('d').put('f', 'count', 1).aim('f', 'up', undefined, null)
        t.step('end', 'The folder has count 0 and is freed. The file loses an owner, and is next.')
        S.clear().drop('f')
        t.step('after', 'Both are freed. Owners downwards, Weak upwards: so it works for every tree.')
      }
    }, { snug: true })
  },
}

export const algorithms: Algorithm[] = [...stories, box, rc, refcell, weak]
