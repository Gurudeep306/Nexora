import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { stories } from './stories'

/*
 * Pointers in C and C++: following an address, walking an array, a search
 * that may find nothing, a chain of structs, and a pointer to a pointer.
 */

const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))
const pick = <T,>(a: T[]) => a[rint(0, a.length - 1)]
const list = (v: unknown, d: number[], min: number, max: number) => {
  const raw = (Array.isArray(v) ? v : []).filter((x) => Number.isFinite(x)).slice(0, max).map((x) => num(x, 0, -99, 99))
  return raw.length >= min ? raw : d
}
const some = (n: number) => Array.from({ length: n }, () => rint(1, 60)).join(' ')

/* ───────────── & takes an address, * follows it ───────────── */

export const deref: Algorithm = {
  id: 'pl-ptr-deref',
  title: 'Following a pointer',
  blurb: 'p holds the address of a variable. *p is the variable that lives there.',
  legend: { active: 'where p leads', write: 'changed through p' },
  inputs: [
    { name: 'x', label: 'x', type: 'number', default: '5', min: -99, max: 99 },
    { name: 'y', label: 'y', type: 'number', default: '8', min: -99, max: 98 },
  ],
  random: () => ({ x: String(rint(1, 30)), y: String(rint(31, 60)) }),
  code: {},
  run: (inp) => {
    const x = num(inp.x, 5, -99, 99)
    const y = num(inp.y, 8, -99, 98)
    return trace((t) => {
      const S = t.calls('s')
      S.push('main', { x, y })
      t.step('start', 'Two ints. Each has a place in memory, and each place has an address.')
      S.refTo('p', 'x', 0).role('p', 'active')
      t.step('take', '&x is the address of x. p keeps it: p points to x.')
      S.clear().role('x', 'active')
      t.print(String(x))
      t.step('read', `*p follows the address and reads what is there: ${x}.`)
      t.ask({ q: '*p = 20 comes next. What is 20 afterwards?', answer: 'x', wrong: ['p', 'y'], why: `p itself keeps the address. The int behind it, x, becomes 20.` })
      S.clear().set('x', 20).role('x', 'write')
      t.step('write', '*p = 20 writes through p. The line does not say x, and still x changes.')
      S.clear().refTo('p', 'y', 0).role('p', 'active')
      t.step('move', 'p = &y. No star this time, so p itself changes. x keeps its 20.')
      S.clear().set('y', y + 1).role('y', 'write')
      t.step('add', `The same *p is y now: ${y} becomes ${y + 1}.`)
      S.clear()
      t.step('after', 'p = … moves the pointer. *p = … changes what it points to.')
    }, { snug: true })
  },
}

/* ───────────── Walking an array ───────────── */

export const arith: Algorithm = {
  id: 'pl-ptr-arith',
  title: 'p + 1 is the next item',
  blurb: 'The number above each box is its address. An int has 4 bytes.',
  legend: { active: 'where p points', done: 'added', dim: 'one past the end' },
  inputs: [{ name: 'a', label: 'a', type: 'array', default: '10 20 30 40', maxLen: 5 }],
  random: () => ({ a: some(rint(2, 5)) }),
  code: {},
  run: (inp) => {
    const a = list(inp.a, [10, 20, 30, 40], 2, 5)
    const n = a.length
    const at = (i: number) => 2000 + 4 * i
    return trace((t) => {
      const A = t.array('a', [...a, ''], { address: { base: 2000, size: 4 }, dense: true, index: false })
      A.role(n, 'dim')
      let sum = 0
      A.ptr('p', 0).ptr('end', n)
      t.step('start', `a is the address of its first item, 2000. end is one place past the last.`, { p: at(0), sum })
      a.forEach((x, i) => {
        A.clear()
        for (let k = 0; k < i; k++) A.role(k, 'done')
        A.role(i, 'active').role(n, 'dim')
        sum += x
        t.step('add', `*p is ${x}. The sum is ${sum}.`, { p: at(i), sum })
        if (i === 0) t.ask({ q: 'p holds 2000. What does it hold after p++?', answer: '2004', wrong: ['2001', '2008'], why: 'A pointer moves by whole items, and an int has 4 bytes.' })
        A.clear()
        for (let k = 0; k <= i; k++) A.role(k, 'done')
        A.role(n, 'dim').ptr('p', i + 1)
        t.step('step', i === n - 1 ? 'p++ takes it to end. Nothing is read there, and the loop is over.' : `p++ goes on by one int: ${at(i + 1)}.`, { p: at(i + 1), sum })
      })
      t.print(String(sum))
      t.step('after', 'a[i] is the same walk in one go: *(a + i).', { p: at(n), sum })
    }, { snug: true })
  },
}

/* ───────────── A search that may find nothing ───────────── */

export const nothing: Algorithm = {
  id: 'pl-ptr-null',
  title: 'An address, or nothing',
  blurb: 'find hands back the address of the number, or a null pointer.',
  legend: { active: 'looked at now', found: 'its address goes back' },
  inputs: [
    { name: 'a', label: 'a', type: 'array', default: '10 20 30 40', maxLen: 5 },
    { name: 'want', label: 'Looking for', type: 'number', default: '30', min: -99, max: 99 },
  ],
  random: () => ({ a: pick(['10 20 30 40', '5 9 7', '8 8 2 6']), want: String(pick([30, 9, 8, 6, 1])) }),
  code: {},
  run: (inp, lang = 'c') => {
    const a = list(inp.a, [10, 20, 30, 40], 1, 5)
    const want = num(inp.want, 30, -99, 99)
    const NIL = lang === 'cpp' ? 'nullptr' : 'NULL'
    return trace((t) => {
      const A = t.array('a', a, { address: { base: 2000, size: 4 }, dense: true, index: false })
      t.step('start', `Where is ${want}? Nobody knows yet if it is there at all.`)
      const at = a.indexOf(want)
      for (let i = 0; i < a.length && (at < 0 || i <= at); i++) {
        A.clear().role(i, 'active').ptr('p', i)
        t.step('look', a[i] === want ? `${a[i]}: that is the one.` : `${a[i]} is not ${want}.`)
      }
      A.clear()
      if (at >= 0) {
        A.role(at, 'found')
        t.step('found', `find hands back its address, ${2000 + 4 * at}.`, { hit: 2000 + 4 * at })
      } else {
        A.ptr('p', null)
        t.step('none', `Nothing left to look at. find hands back ${NIL}: no address at all.`, { hit: NIL })
      }
      t.ask({ q: 'What must main ask before it writes *hit?', answer: `Is hit ${NIL}?`, wrong: ['Is *hit 0?', 'Is a empty?'], why: `*hit reads through the pointer. With ${NIL} that is a crash already.` })
      A.ptr('p', null)
      t.step('check', at >= 0 ? `hit is not ${NIL}, so *hit is safe.` : `hit is ${NIL}, so main takes the other way.`, { hit: at >= 0 ? 2000 + 4 * at : NIL })
      t.print(at >= 0 ? String(want) : 'not there')
      A.clear()
      t.step('after', at >= 0 ? 'Now look for a number that is not there.' : 'Without the if, this run would have crashed.')
    }, { snug: true })
  },
}

/* ───────────── Structs that point to structs ───────────── */

const TEAM = ['ravi', 'meena']

export const arrow: Algorithm = {
  id: 'pl-ptr-arrow',
  title: 'Who is at the top?',
  blurb: 'Everyone has a name and the address of their boss. The one at the top has none.',
  legend: { active: 'followed now' },
  inputs: [{ name: 'who', label: 'Start with', type: 'string', default: 'ravi', hint: 'ravi or meena' }],
  random: () => ({ who: pick(TEAM) }),
  code: {},
  run: (inp, lang = 'c') => {
    const low = String(inp.who ?? '').trim().toLowerCase() !== 'meena'
    const NIL = lang === 'cpp' ? 'nullptr' : 'NULL'
    return trace((t) => {
      const S = t.calls('s')
      S.push('main')
      S.object('ravi', '', { name: 'ravi', boss: NIL }).object('meena', '', ['meena', NIL]).aim('ravi', 'boss', 'meena', null)
      S.ref('p', low ? 'ravi' : 'meena').role('p', 'active')
      t.step('start', `p points to ${low ? 'ravi' : 'meena'}, so p->name is ${low ? 'ravi' : 'meena'}.`)
      if (low) {
        t.ask({ q: 'What does p = p->boss do?', answer: 'p points to the boss', wrong: ['The boss is changed', 'A new person is made'], why: 'It copies the address that is kept in the field boss into p.' })
        S.clear().aim('ravi', 'boss', 'meena', 'active')
        t.step('look', `p->boss is not ${NIL}: ravi has a boss.`)
        S.clear().ref('p', 'meena').role('p', 'active')
        t.step('up', 'p follows it, and points to meena now.')
      } else t.ask({ q: 'meena has no boss. What does the loop do?', answer: 'nothing', wrong: ['It crashes', 'It runs once'], why: `p->boss is ${NIL} at the very first look.` })
      S.clear().put('meena', 1, NIL, 'active')
      t.step('stop', `p->boss is ${NIL} here. The loop is over.`)
      t.print('meena')
      S.clear()
      t.step('after', 'Lists, trees and maps are all built like this: structs that hold addresses of others.')
    }, { snug: true })
  },
}

/* ───────────── A pointer to a pointer ───────────── */

export const twice: Algorithm = {
  id: 'pl-ptr-twice',
  title: 'Who can change p?',
  blurb: 'Two functions try to make the p of main null.',
  legend: { active: 'arrived now', write: 'changed' },
  inputs: [{ name: 'x', label: 'x', type: 'number', default: '7', min: 0, max: 99 }],
  random: () => ({ x: String(rint(0, 99)) }),
  code: {},
  run: (inp, lang = 'c') => {
    const x = num(inp.x, 7, 0, 99)
    const NIL = lang === 'cpp' ? 'nullptr' : 'NULL'
    return trace((t) => {
      const S = t.calls('s')
      S.push('main', { x }).refTo('p', 'x', 0)
      t.step('start', 'p points to x. We want p to point nowhere.')
      S.push('one').refTo('q', 'x', 1).role('q', 'active')
      t.step('call1', 'one(p): q is a copy of the address. Two pointers, one x.')
      t.ask({ q: `one says q = ${NIL}. What is p afterwards?`, answer: 'still the address of x', wrong: [NIL, '0'], why: 'q is a copy. Only the copy changes.' })
      S.clear().set('q', NIL).role('q', 'write')
      t.step('set1', `q is ${NIL}. p did not notice.`)
      S.clear().pop()
      t.step('back1', 'Back in main. Nothing has changed.')
      S.push('two').refTo('q', 'p', 1).role('q', 'active')
      t.step('call2', 'two(&p): q holds the address of p itself. A pointer to a pointer.')
      S.clear().set('p', NIL, 1).role('p', 'write', 1)
      t.step('set2', `*q is p. So *q = ${NIL} changes the p of main.`)
      S.clear().pop()
      t.step('after', 'The old rule: to change something of the caller, hand over its address.')
    }, { snug: true })
  },
}

export const algorithms: Algorithm[] = [...stories, deref, arith, nothing, arrow, twice]
