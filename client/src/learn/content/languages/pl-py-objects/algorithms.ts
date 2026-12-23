import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'

/*
 * How objects live: names that point, copies that go only one level deep, a
 * count of the names, and two objects that keep each other alive.
 */

const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))

/* ───────────── Names point ───────────── */

export const names: Algorithm = {
  id: 'pl-py-obj-names',
  title: 'A name is not a box',
  blurb: 'Values are objects. A name only points to one, and = moves the pointer.',
  legend: { active: 'points now', write: 'changed' },
  inputs: [{ name: 'x', label: 'Put in', type: 'number', default: '9', min: 0, max: 99 }],
  random: () => ({ x: String(rint(1, 99)) }),
  code: {},
  run: (inp) => {
    const x = num(inp.x, 9, 0, 99)
    return trace((t) => {
      const S = t.calls('s')
      S.push('main').object('l', 'a list', [1, 2, ' ']).ref('a', 'l').role('a', 'active')
      t.step('make', '[1, 2] makes a list object. a points to it.')
      S.clear()
      S.ref('b', 'l').role('b', 'active')
      t.step('second', 'b = a copies nothing. Now two names point to one list.')
      t.ask({ q: `b.append(${x}). What does a show?`, answer: `[1, 2, ${x}]`, wrong: ['[1, 2]'], why: 'There is only one list, and both names lead to it.' })
      S.clear()
      S.put('l', 2, x)
      t.step('change', 'append changes the list itself. Whoever points to it sees the change.')
      S.clear()
      S.object('m', 'a list', [0]).ref('b', 'm').role('b', 'active')
      t.step('move', 'b = [0] is something else: only the pointer of b moves, to a new list.')
      S.clear()
      t.print(`[1, 2, ${x}] [0]`)
      t.step('after', 'So: a method changes the object, = moves the name.')
    })
  },
}

/* ───────────── One level deep ───────────── */

export const copies: Algorithm = {
  id: 'pl-py-obj-copy',
  title: 'How deep is a copy?',
  blurb: 'copy makes a new list with the old contents. Lists inside are still shared.',
  legend: { active: 'new', write: 'changed' },
  inputs: [
    { name: 'k', label: 'Kind of copy', type: 'text', default: 'copy', hint: 'copy or deepcopy' },
    { name: 'x', label: 'New mark', type: 'number', default: '99', min: 0, max: 100 },
  ],
  random: () => ({ k: ['copy', 'deepcopy'][rint(0, 1)], x: String(rint(50, 100)) }),
  code: {},
  run: (inp) => {
    const deep = /^\s*deep/i.test(String(inp.k ?? ''))
    const x = num(inp.x, 99, 0, 100)
    return trace((t) => {
      const S = t.calls('s')
      S.push('main')
      S.object('a', 'a list', ["'om'", '·']).object('m', 'marks', [70, 80]).aim('a', 1, 'm').ref('a', 'a').clear()
      t.step('start', 'A list with a name and, inside, a list of marks.')
      S.object('b', 'a list', ["'om'", '·'])
      if (deep) S.object('n', 'marks', [70, 80]).aim('b', 1, 'n')
      else S.aim('b', 1, 'm')
      S.ref('b', 'b').clear()
      S.role('b', 'active')
      t.step('copy', deep ? 'deepcopy copies everything, the inner list as well.' : 'copy makes a new outer list. But it points to the same marks.')
      t.ask({ q: `b[1][0] = ${x}. Does a change, too?`, answer: deep ? 'No' : 'Yes', wrong: [deep ? 'Yes' : 'No'], why: deep ? 'b has marks of its own.' : 'There is only one list of marks.' })
      S.clear()
      S.put(deep ? 'n' : 'm', 0, x)
      t.step('inner', deep ? 'Only the marks of b change.' : 'The marks are shared, so a sees the change as well.')
      S.clear()
      S.put('b', 0, "'zoya'")
      t.step('outer', 'The name stands in the outer list, and b has its own one.')
      S.clear()
      t.print(deep ? "['om', [70, 80]]" : `['om', [${x}, 80]]`)
      t.step('after', deep ? 'a is as it was.' : 'a kept its name, but its marks have changed.')
    })
  },
}

/* ───────────── Counting the names ───────────── */

export const count: Algorithm = {
  id: 'pl-py-obj-count',
  title: 'Gone when nobody points to it',
  blurb: 'Every object counts how many point to it. At 0, it is removed at once.',
  legend: { active: 'now', dim: 'removed' },
  inputs: [{ name: 'o', label: 'What goes first', type: 'text', default: 'a', hint: 'a or b' }],
  random: () => ({ o: ['a', 'b'][rint(0, 1)] }),
  code: {},
  run: (inp) => {
    const one = /^\s*b/i.test(String(inp.o ?? '')) ? 'b' : 'a'
    const two = one === 'a' ? 'b' : 'a'
    return trace((t) => {
      const S = t.calls('s')
      const V: Record<string, string> = {}
      const point = (n: string, to: boolean) => {
        V[n] = to ? 'f' : ''
        if (to) S.ref(n, 'f')
        else S.set(n, 'None', 'active')
      }
      S.push('main').object('f', 'a Film', { count: 1 })
      point('a', true)
      S.clear()
      S.role('a', 'active')
      t.step('one', 'Film() makes an object. One name points to it: count 1.')
      S.clear()
      point('b', true)
      S.clear()
      S.put('f', 'count', 2, 'active')
      t.step('two', 'b = a: a second name. Count 2.')
      S.clear()
      S.put('f', 'count', 1, 'dim')
      point(one, false)
      t.step('less', `${one} = None: one pointer less. Count 1. The object stays, ${two} still needs it.`)
      t.ask({ q: `Now ${two} = None as well. When is the object removed?`, answer: 'At once', wrong: ['When the program ends', 'Some time later'], why: 'The count reaches 0, and CPython removes it on the spot.' })
      S.clear()
      S.put('f', 'count', 0, 'dim')
      point(two, false)
      t.print('film is gone')
      t.step('zero', `${two} = None: count 0. The object is removed at once, and its memory is free.`)
      S.clear()
      t.step('after', 'So there is no free and no delete. You only let go.')
    })
  },
}

/* ───────────── A ring ───────────── */

export const ring: Algorithm = {
  id: 'pl-py-obj-ring',
  title: 'Two that hold on to each other',
  blurb: 'In a ring no count ever reaches 0. The collector looks for such rings from time to time.',
  legend: { active: 'now', dim: 'nobody can reach it', removed: 'removed' },
  inputs: [
    { name: 'p', label: 'First', type: 'string', default: 'Asha', hint: 'up to 6 letters' },
    { name: 'q', label: 'Second', type: 'string', default: 'Ravi', hint: 'up to 6 letters' },
  ],
  random: () => ({ p: ['Asha', 'Zoya'][rint(0, 1)], q: ['Ravi', 'Om'][rint(0, 1)] }),
  code: {},
  run: (inp) => {
    const w = (v: unknown, d: string) => String(v ?? '').replace(/[^a-z]/gi, '').slice(0, 6) || d
    const p = w(inp.p, 'Asha')
    const q = w(inp.q, 'Ravi')
    return trace((t) => {
      const S = t.calls('s')
      S.push('main')
      S.object('x', p, { friend: 'None', count: 1 }).object('y', q, { friend: 'None', count: 1 })
      S.ref('a', 'x').ref('b', 'y').clear()
      t.step('start', 'Two people, one name for each. Both counts are 1.')
      S.aim('x', 'friend', 'y').aim('y', 'friend', 'x').put('x', 'count', 2).put('y', 'count', 2).clear()
      t.step('friends', 'Each becomes the friend of the other. Now two point to each: count 2.')
      S.set('a', 'None').set('b', 'None').put('x', 'count', 1).put('y', 'count', 1).clear()
      t.ask({ q: 'Both names are gone. Are the two removed now?', answer: 'No, each count is still 1', wrong: ['Yes, at once'], why: 'They still point to each other.' })
      t.step('drop', 'Both names are gone. But each is still held by the other: count 1, for ever.')
      S.put('x', 'count', 1, 'dim').put('y', 'count', 1, 'dim')
      t.step('reach', 'Nobody in the program can reach them. The collector finds such rings.')
      S.clear()
      S.drop('x').drop('y')
      t.print('2')
      t.step('collect', 'gc.collect() removes both. Normally it runs by itself, now and then.')
    })
  },
}

export const algorithms: Algorithm[] = [names, copies, count, ring]
