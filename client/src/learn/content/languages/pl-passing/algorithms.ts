import { trace, type TCalls } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'
import type { PlLang } from '../langs'
import { stories } from './stories'

/*
 * Copies and references: what a call really hands over. A number is copied
 * everywhere. A list is copied whole in C++, given away in Rust and shared in
 * the rest, so the same call takes different steps. The code is in
 * in/<language>.ts.
 */

const pick = <T,>(xs: T[]): T => xs[rint(0, xs.length - 1)]
const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))
const nums = (v: unknown, d: number[], most: number) => {
  const xs = (Array.isArray(v) ? v : d).filter((x) => typeof x === 'number' && Number.isFinite(x)).map((x) => num(x, 0, -99, 99))
  return xs.length ? xs.slice(0, most) : d
}
const home = (lang: PlLang) => (lang === 'python' || lang === 'js' ? 'program' : 'main')
/** Languages where a function can be given the caller's own variable. */
const reaches = (lang: PlLang) => ['c', 'cpp', 'go', 'rust'].includes(lang)
const word = (lang: PlLang) => (lang === 'c' || lang === 'go' ? 'pointer' : 'reference')

/* ───────────── A number is copied ───────────── */

export const copy: Algorithm = {
  id: 'pl-pass-copy',
  title: 'A copy goes in',
  legend: { active: 'new or changed' },
  inputs: [
    { name: 'x', label: 'x', type: 'number', default: '5', min: -99, max: 99 },
    { name: 'add', label: 'grow adds', type: 'number', default: '10', min: 1, max: 50 },
  ],
  random: () => ({ x: String(rint(-20, 50)), add: String(rint(1, 20)) }),
  code: {},
  run: (inp, lang = 'python') => {
    const x = num(inp.x, 5, -99, 99)
    const add = num(inp.add, 10, 1, 50)
    return trace((t) => {
      const S = t.calls('calls', 'Call stack')
      S.push(home(lang), { x })
      t.step('start', `The caller has a box x with ${x} in it.`)
      const go = (call: string, first: boolean) => {
        S.clear().push('grow', { n: x }).copy('x', 'n').role('n', 'active')
        t.step(call, first ? 'The value is copied into n. That is a second box.' : 'The same call again, with a new copy.')
        S.clear().set('n', x + add).role('n', 'active')
        t.step('change', `grow changes its own box: n is ${x + add}. x is still ${x}.`)
      }
      go('call1', true)
      t.ask({ q: 'grow is over. What is x now?', answer: String(x), wrong: [String(x + add), String(add), String(x - 1)] })
      S.clear().pop()
      t.step('ret1', `The frame is gone, and nobody kept the ${x + add}. x never moved.`)
      go('call2', false)
      S.clear().gives(x + add)
      t.step('give', 'This time the caller wants what comes back.')
      S.pop('x')
      t.step('ret2', `x = grow(x) stores it. That is how the caller's box changes: x is ${x + add}.`)
      S.clear()
      t.print(String(x + add))
      t.step('done', 'The function never touched x. The caller did.')
    })
  },
}

/* ───────────── Two numbers change places ───────────── */

export const swap: Algorithm = {
  id: 'pl-pass-swap',
  title: 'Swapping two numbers',
  legend: { active: 'changed now' },
  inputs: [
    { name: 'a', label: 'a', type: 'number', default: '1', min: -99, max: 99 },
    { name: 'b', label: 'b', type: 'number', default: '2', min: -99, max: 99 },
  ],
  random: () => ({ a: String(rint(1, 9)), b: String(rint(10, 20)) }),
  code: {},
  run: (inp, lang = 'python') => {
    const a = num(inp.a, 1, -99, 99)
    const b = num(inp.b, 2, -99, 99)
    return trace((t) => {
      const S = t.calls('calls', 'Call stack')
      if (reaches(lang)) {
        S.push(home(lang), { a, b })
        t.step('start', 'The goal: one function that swaps a and b.')
        S.push('swap', {}).refTo('p', 'a').refTo('q', 'b')
        t.step('call', `p and q are ${word(lang)}s: they lead to the caller's own boxes.`)
        S.set('old', a).role('old', 'active')
        t.step('keep', `Follow p and keep what is there: ${a}.`)
        S.clear().set('a', b, 1).role('a', 'active', 1)
        t.step('first', `Write ${b} where p leads. That is a itself.`)
        S.clear().set('b', a, 1).role('b', 'active', 1)
        t.step('second', `Write the kept ${a} where q leads.`)
        S.clear().pop()
      } else if (lang === 'java') {
        S.push('main', {}).object('pair', 'array', [a, b]).ref('pair', 'pair')
        t.step('start', 'The array holds both numbers.')
        S.push('swap', {}).ref('xs', 'pair')
        t.step('call', 'xs leads to the same array as pair.')
        S.set('old', a).role('old', 'active')
        t.step('keep', `Keep the first number: ${a}.`)
        S.clear().put('pair', 0, b, 'active')
        t.step('first', `Write ${b} into the first place.`)
        S.clear().put('pair', 1, a, 'active')
        t.step('second', `Write the kept ${a} into the second place.`)
        S.clear().pop()
      } else {
        S.push(home(lang), { a, b })
        t.step('start', 'swapped will hand two values back.')
        S.push('swapped', { p: a, q: b }).copy('a', 'p').copy('b', 'q')
        t.step('call', 'p and q are two new boxes, filled from a and b.')
        S.clear().gives(`${b}, ${a}`)
        t.step('give', `Both go back together, in the other order: ${b}, ${a}.`)
        S.clear().pop().set('a', b).role('a', 'active')
        t.step('first', `The caller stores the first one in a: ${b}.`)
        S.clear().set('b', a).role('b', 'active')
        t.step('second', `And the second one in b: ${a}.`)
        S.clear()
      }
      t.ask({ q: 'What does the caller print?', answer: `${b} ${a}`, wrong: [`${a} ${b}`, `${b} ${b}`, `${a} ${a + 1}`, `${a + 1} ${a}`] })
      t.print(`${b} ${a}`)
      t.step('done', reaches(lang) ? 'swap is gone, and the caller sees the change.' : lang === 'java' ? 'swap is gone. The array it changed is still there.' : 'Swapped, because the caller stored what came back.')
    })
  },
}

/* ───────────── The same call with a list ───────────── */

export const share: Algorithm = {
  id: 'pl-pass-share',
  title: 'What does a list do?',
  legend: { active: 'changed now' },
  inputs: [{ name: 'nums', label: 'nums', type: 'array', default: '1, 2, 3', hint: 'One to four numbers' }],
  random: () => ({ nums: rarr(rint(2, 4), 1, 8).join(', ') }),
  code: {},
  run: (inp, lang = 'python') => {
    const xs = nums(inp.nums, [1, 2, 3], 4)
    return trace((t) => {
      const S = t.calls('calls', 'Call stack')
      S.push(home(lang), {}).object('one', 'the list', xs).ref('nums', 'one')
      if (lang === 'cpp') copied(t, S, xs)
      else if (lang === 'rust') given(t, S)
      else shared(t, S, xs, lang)
    })
  },
}
type T = Parameters<Parameters<typeof trace>[0]>[0]

/** C, Java, Python, JavaScript and Go: the parameter leads to the same items. */
function shared(t: T, S: TCalls, xs: number[], lang: PlLang) {
  t.step('start', 'nums does not hold the numbers. It leads to them.')
  S.push('change', {}).ref('xs', 'one')
  t.step('call', 'The call copies the arrow, not the numbers. Two names, one list.')
  S.put('one', 0, 9, 'active')
  t.step('put', 'Writing through xs changes the one list there is.')
  const grow = lang === 'go'
  S.clear().object('two', grow ? 'a new, longer list' : 'another list', grow ? [9, ...xs.slice(1), 4] : [0]).ref('xs', 'two')
  t.step('point', grow ? 'There was no room for a 4, so append made a new list. Only xs leads to it.' : 'Now xs is pointed at another list. nums is not asked.')
  t.ask({ q: 'What does nums show now?', answer: [9, ...xs.slice(1)].join(' '), wrong: [xs.join(' '), grow ? [9, ...xs.slice(1), 4].join(' ') : '0', 'nothing'] })
  S.pop().drop('two')
  // C and Java print the first number only; Python and Go write a list with brackets.
  t.print({ c: '9', java: '9', python: `[${[9, ...xs.slice(1)].join(', ')}]`, go: `[${[9, ...xs.slice(1)].join(' ')}]` }[lang as string] ?? [9, ...xs.slice(1)].join(' '))
  t.step('done', `The caller sees the 9, and nothing of the ${grow ? '4' : 'other list'}.`)
}

/** C++: a plain vector parameter is a full copy; `&` asks for the original. */
function copied(t: T, S: TCalls, xs: number[]) {
  t.step('start', 'main owns a vector.')
  S.push('lost', {}).object('two', 'a full copy', xs).ref('xs', 'two')
  t.step('call', `A plain parameter copies every number: ${xs.length} here.`)
  S.put('two', 0, 9, 'active')
  t.step('put', 'The 9 goes into the copy.')
  t.ask({ q: 'What does nums show now?', answer: xs.join(' '), wrong: [[9, ...xs.slice(1)].join(' '), 'nothing', '0'] })
  S.clear().pop().drop('two')
  t.step('ret', 'The copy is thrown away. nums never changed.')
  S.push('kept', {}).ref('xs', 'one')
  t.step('call2', 'With & nothing is copied. xs is the caller\'s own vector.')
  S.put('one', 0, 9, 'active')
  t.step('put2', 'This 9 goes into the original.')
  S.clear().pop()
  t.print('9')
  t.step('done', 'One & decides whether the caller sees the change.')
}

/** Rust: lend with &mut and get it back, or give it away for good. */
function given(t: T, S: TCalls) {
  t.step('start', 'nums owns the list.')
  S.push('change', {}).ref('xs', 'one')
  t.step('call', '&mut lends the list. xs may change it, and must give it back.')
  S.put('one', 0, 9, 'active')
  t.step('put', 'The 9 goes into the one list there is.')
  t.ask({ q: 'Who owns the list after the call?', answer: 'nums', wrong: ['xs', 'nobody'] })
  S.clear().pop()
  t.step('ret', 'The loan is over. nums owns the list as before, with the 9 in it.')
  S.set('nums', 'moved').push('take', {}).ref('xs', 'one')
  t.step('call2', 'Without & the list is given away. nums may not be used any more.')
  S.pop().drop('one')
  t.step('done', 'take was the owner when it ended, so the list was freed with it.')
}

/* ───────────── Reading without copying ───────────── */

export const lend: Algorithm = {
  id: 'pl-pass-lend',
  title: 'Look, but do not change',
  legend: { active: 'read now', removed: 'refused' },
  inputs: [{ name: 'nums', label: 'nums', type: 'array', default: '3, 1, 2', hint: 'One to four numbers' }],
  random: () => ({ nums: rarr(rint(2, 4), 1, 9).join(', ') }),
  code: {},
  run: (inp, lang = 'python') => {
    const xs = nums(inp.nums, [3, 1, 2], 4)
    const guarded = ['c', 'cpp', 'rust'].includes(lang)
    // Python has a sum of its own, so the lesson's variable doesn't take its name.
    const sumName = lang === 'python' ? 'result' : 'sum'
    return trace((t) => {
      const S = t.calls('calls', 'Call stack')
      S.push(home(lang), {}).object('one', 'the list', xs).ref('nums', 'one')
      t.step('start', 'total only has to read the numbers.')
      t.ask({ q: 'How many numbers will be copied?', answer: 'none', wrong: ['all of them', 'only the first'] })
      S.push('total', {}).ref('xs', 'one').set(sumName, 0)
      t.step('call', guarded ? 'One arrow goes over, however long the list. The type says: read only.' : 'One arrow goes over, however long the list is.')
      let sum = 0
      xs.forEach((x, i) => {
        sum += x
        S.clear().put('one', i, x, 'active').set(sumName, sum)
        t.step('add', `Read ${x}. The sum is ${sum}.`)
      })
      S.clear()
      if (guarded) {
        S.put('one', 0, xs[0], 'removed')
        t.step('write', 'Writing here would not compile. The caller can rely on that.')
        S.clear()
      }
      S.gives(sum)
      t.step('give', guarded ? `${sum} goes back.` : `${sum} goes back. Nothing here stops a function from writing: that total only reads is a promise.`)
      S.pop('total(nums)')
      t.print(String(sum))
      t.step('done', 'Nothing was copied, and the list is as it was.')
    })
  },
}

/* ───────────── Text ───────────── */

export const text: Algorithm = {
  id: 'pl-pass-string',
  title: 'Adding to a text',
  legend: { active: 'new or changed' },
  inputs: [{ name: 'word', label: 'word', type: 'string', default: 'hi', hint: 'Up to 5 letters' }],
  random: () => ({ word: pick(['hi', 'yes', 'go', 'wow', 'hello']) }),
  code: {},
  run: (inp, lang = 'python') => {
    const w = (typeof inp.word === 'string' ? inp.word.replace(/[^\p{L}\p{N}]/gu, '').slice(0, 5) : '') || 'hi'
    return trace((t) => {
      const S = t.calls('calls', 'Call stack')
      S.push(home(lang), {})
      if (lang === 'c') {
        const room = w.length + 3
        const cells = (s: string) => [...s, '\\0', ...Array<string>(room - s.length - 1).fill('·')]
        S.object('one', 'the letters', cells(w)).ref('word', 'one')
        t.step('start', 'In C a text is a row of letters, ended by \\0, with room to spare.')
        S.push('shout', {}).ref('s', 'one')
        t.step('call', 's leads to the caller\'s own letters.')
        S.put('one', w.length + 1, '\\0').clear().put('one', w.length, '!', 'active')
        t.step('add', 'strcat writes over the \\0 and puts a new one behind.')
        t.ask({ q: 'What does the caller print?', answer: `${w}!`, wrong: [w, `${w}!!`] })
        S.clear().pop()
        t.print(`${w}!`)
        t.step('done', 'The caller\'s text is longer now. C is the exception here.')
        return
      }
      S.object('one', 'text', [w]).ref('word', 'one')
      t.step('start', lang === 'cpp' ? 'main owns a string.' : 'word leads to a text.')
      if (lang === 'cpp') {
        S.push('shout', {}).object('two', 'a full copy', [w]).ref('s', 'two')
        t.step('call', 'A plain parameter copies the whole string.')
        S.put('two', 0, `${w}!`, 'active')
        t.step('add', 'The copy grows. The original does not.')
      } else {
        S.push('shout', {}).ref('s', 'one')
        t.step('call', 's leads to the same text.')
        S.object('two', 'a new text', [`${w}!`]).put('two', 0, `${w}!`, 'active').ref('s', 'two')
        t.step('add', lang === 'rust' ? 'format! builds a new text. The borrowed one stays as it is.' : 'A text never changes here. + builds a new one, and s now leads to that.')
      }
      t.ask({ q: 'What does the caller print?', answer: w, wrong: [`${w}!`, 'nothing'] })
      S.clear().pop().drop('two')
      t.print(w)
      t.step('done', `word is still ${w}. To keep the new text, hand it back.`)
    })
  },
}

export const algorithms: Algorithm[] = [...stories, copy, swap, share, lend, text]
