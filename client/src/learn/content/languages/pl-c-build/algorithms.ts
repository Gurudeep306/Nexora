import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { stories } from './stories'

/*
 * Building in C: a macro swaps text, a header is pasted once, the linker
 * matches names, and make runs only the commands that are needed.
 */

const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))
const pick = <T,>(a: T[]) => a[rint(0, a.length - 1)]
const said = (v: unknown, all: string[]) => {
  const s = String(v ?? '').replace(/\s+/g, ' ').trim()
  return all.includes(s) ? s : all[0]
}

/* ───────────── A macro swaps text ───────────── */

const BODY = ['x * x', '((x) * (x))']

export const macro: Algorithm = {
  id: 'pl-c-bld-macro',
  title: 'Text in, text out',
  blurb: 'A macro is swapped before the compiler reads the program. It works on text and does no sums.',
  legend: { active: 'happens now' },
  inputs: [
    { name: 'body', label: 'SQ(x) becomes', type: 'string', default: BODY[0], hint: `${BODY[0]} or ${BODY[1]}` },
    { name: 'a', label: 'a', type: 'number', default: '3', min: 2, max: 9 },
  ],
  random: () => ({ body: pick(BODY), a: String(rint(2, 9)) }),
  code: {},
  run: (inp) => {
    const bad = said(inp.body, BODY) === BODY[0]
    const a = num(inp.a, 3, 2, 9)
    const right = (a + 1) * (a + 1)
    const plain = a + a + 1
    return trace((t) => {
      const A = t.array('text', ['SQ(', 'a + 1', ')'], { index: false })
      const to = (items: string[]) => {
        while (A.length > items.length) A.remove(A.length - 1)
        items.forEach((x, i) => (i < A.length ? A.set(i, x) : A.push(x)))
        A.clear()
      }
      t.step('start', `The program says SQ(a + 1), and a is ${a}.`)
      if (bad) to(['a + 1', '*', 'a + 1'])
      else to(['((a + 1)', '*', '(a + 1))'])
      A.role(0, 'active').role(2, 'active')
      t.step('swap', 'Each x is replaced by the text a + 1. Nothing is worked out yet.')
      t.ask({ q: 'Now the compiler reads it. What comes out?', answer: String(bad ? plain : right), wrong: [String(bad ? right : plain)], why: bad ? `1 * a comes first: ${a} + ${a} + 1.` : `The brackets keep each a + 1 together: ${a + 1} * ${a + 1}.` })
      if (bad) {
        to(['a +', '1 * a', '+ 1'])
        A.role(1, 'active')
        t.step('read', '* binds more tightly than +, so 1 * a is worked out first.')
      } else {
        to([String(a + 1), '*', String(a + 1)])
        A.role(0, 'active').role(2, 'active')
        t.step('read', 'The brackets are worked out first.')
      }
      t.print(String(bad ? plain : right))
      A.clear()
      t.step('after', bad ? `${plain}, not ${right}. Put brackets round each x, and round the whole.` : `${right}, as meant.`)
    }, { snug: true })
  },
}

/* ───────────── A header, pasted once ───────────── */

export const paste: Algorithm = {
  id: 'pl-c-bld-paste',
  title: 'The same header, twice',
  blurb: 'main.c includes cup.h and shop.h, and shop.h includes cup.h itself.',
  legend: { active: 'pasted now', dim: 'left out', removed: 'a second time' },
  inputs: [{ name: 'guard', label: 'guard', type: 'string', default: 'true', hint: 'true or false' }],
  random: () => ({ guard: pick(['true', 'false']) }),
  code: {},
  run: (inp) => {
    const guard = said(inp.guard, ['true', 'false']) === 'true'
    return trace((t) => {
      const F = t.files('f', [{ id: 'cup', name: 'cup.h' }, { id: 'shop', name: 'shop.h' }, { id: 'out', name: 'main.c, for the compiler' }])
      F.put('c', 'struct Cup', 'cup').put('i', '#include cup.h', 'shop').put('s', 'struct Shop', 'shop')
      t.step('start', '#include pastes the text of a file. Below is what the compiler will get.')
      F.put('c1', 'struct Cup', 'out').role('c', 'active').role('c1', 'active')
      t.step('first', guard ? 'cup.h: CUP_H is not defined yet. So it is defined now, and struct Cup is pasted.' : 'cup.h is pasted.')
      F.clear().role('i', 'active')
      t.ask({ q: 'shop.h starts, and wants cup.h as well. What is pasted?', answer: guard ? 'nothing more' : 'struct Cup again', wrong: [guard ? 'struct Cup again' : 'nothing more'], why: guard ? 'CUP_H is defined by now, so #ifndef leaves out the rest.' : 'Nobody asks whether it was there before.' })
      if (guard) {
        F.role('c', 'dim')
        t.step('again', 'CUP_H is defined already. Everything down to #endif is left out.')
      } else {
        F.put('c2', 'struct Cup', 'out').role('c2', 'removed')
        t.step('again', 'The same struct for the second time.')
      }
      F.clear().put('s1', 'struct Shop', 'out').role('s', 'active').role('s1', 'active')
      if (!guard) F.role('c2', 'removed')
      t.step('shop', 'Then the rest of shop.h.')
      F.clear()
      if (!guard) F.role('c2', 'removed')
      t.print(guard ? 'compiles' : 'redefinition of struct Cup')
      t.step('after', guard ? 'Each struct once. Now try it with false.' : 'Refused. One guard in each header, and this never happens.')
    }, { snug: true })
  },
}

/* ───────────── The linker matches names ───────────── */

export const link: Algorithm = {
  id: 'pl-c-bld-link',
  title: 'Where is count?',
  blurb: 'Two files use one variable. The linker looks for the place where it is made.',
  legend: { active: 'looked at now', found: 'the one place', removed: 'no match' },
  inputs: [{ name: 'line', label: 'In count.h', type: 'string', default: 'extern int count;', hint: 'extern int count; or int count = 0;' }],
  random: () => ({ line: pick(['extern int count;', 'int count = 0;']) }),
  code: {},
  run: (inp) => {
    const good = said(inp.line, ['extern int count;', 'int count = 0;']) === 'extern int count;'
    return trace((t) => {
      const F = t.files('f', [{ id: 'm', name: 'main.o' }, { id: 'c', name: 'count.o' }])
      t.step('start', 'Both .c files include count.h. Each is compiled alone, without a look at the other.')
      if (good) {
        F.put('mu', 'uses count', 'm', 'active')
        t.step('main', 'extern says: it exists somewhere. main.o notes that it needs a count.')
        F.clear().put('cd', 'makes count', 'c', 'active')
        t.step('count', 'count.c also has the line int count = 0; outside every function. There it is made.')
      } else {
        F.put('mu', 'makes count', 'm', 'active')
        t.step('main', 'The header makes a count. So main.o has one.')
        F.clear().put('cd', 'makes count', 'c', 'active')
        t.step('count', 'count.o was given the same line, and has one too.')
      }
      F.clear()
      t.ask({ q: 'The linker puts both together. What does it say?', answer: good ? 'nothing: it fits' : 'multiple definition', wrong: good ? ['multiple definition', 'a name is missing'] : ['nothing: it fits', 'a name is missing'], why: good ? 'One file makes it, and the others use it.' : 'Two things with the same name. Which one is meant?' })
      if (good) F.link('mu', 'cd', { role: 'active' }).role('cd', 'found')
      else F.role('mu', 'removed').role('cd', 'removed')
      t.step('link', good ? 'Every use finds exactly one place.' : 'Two places for one name. The linker refuses.')
      F.clear()
      t.step('after', good ? 'In the header: extern. In one single .c file: the variable itself.' : 'A header says that things exist. It does not make them.')
    }, { snug: true })
  },
}

/* ───────────── What must be built again? ───────────── */

const CHANGE = ['main.c', 'prices.h', 'prices.c', 'nothing']

export const make: Algorithm = {
  id: 'pl-c-bld-make',
  title: 'Only what is needed',
  blurb: 'An arrow says: is made from. make compares the times of the files.',
  legend: { write: 'changed', active: 'built again', dim: 'left alone' },
  inputs: [{ name: 'edit', label: 'You change', type: 'string', default: 'main.c', hint: 'main.c, prices.h, prices.c or nothing' }],
  random: () => ({ edit: pick(CHANGE) }),
  code: {},
  run: (inp) => {
    const edit = said(inp.edit, CHANGE)
    const main = edit === 'main.c' || edit === 'prices.h'
    const prices = edit === 'prices.c' || edit === 'prices.h'
    const all = (main ? 1 : 0) + (prices ? 1 : 0) + (main || prices ? 1 : 0)
    return trace((t) => {
      const F = t.files('f', [{ id: 'p', name: 'the program' }, { id: 'o', name: 'object files' }, { id: 's', name: 'your files' }])
      F.put('shop', 'shop', 'p').put('mo', 'main.o', 'o').put('po', 'prices.o', 'o').put('mc', 'main.c', 's').put('h', 'prices.h', 's').put('pc', 'prices.c', 's')
      F.link('shop', 'mo').link('shop', 'po').link('mo', 'mc').link('mo', 'h').link('po', 'h').link('po', 'pc')
      const id = { 'main.c': 'mc', 'prices.h': 'h', 'prices.c': 'pc' }[edit]
      if (id) F.role(id, 'write')
      t.step('start', edit === 'nothing' ? 'Everything is built, and nothing has changed.' : `Everything is built. Then you change ${edit}, so it is newer than the rest.`)
      t.ask({ q: 'You type make. How many of the three commands run?', answer: String(all), wrong: ['0', '1', '2', '3'].filter((x) => x !== String(all)).slice(0, 3), why: all === 0 ? 'Nothing is older than what it is made from.' : all === 3 ? 'Both .c files include the header, and then the program is linked.' : 'One file is compiled, and then the program is linked again.' })
      F.role('mo', main ? 'active' : 'dim')
      if (main) F.link('mo', edit === 'main.c' ? 'mc' : 'h', { role: 'active' })
      t.step('main', main ? `main.o is older than ${edit}. Its command runs.` : 'main.o is newer than all it is made from. Left alone.')
      F.clear().role('mo', main ? 'done' : 'dim').role('po', prices ? 'active' : 'dim')
      if (id) F.role(id, 'write')
      if (prices) F.link('po', edit === 'prices.c' ? 'pc' : 'h', { role: 'active' })
      t.step('prices', prices ? `prices.o is older than ${edit}. Its command runs.` : 'prices.o is still good. Left alone.')
      F.clear().role('shop', all ? 'active' : 'dim')
      if (id) F.role(id, 'write')
      t.step('shop', all ? 'An object file is newer than shop now, so it is linked again.' : 'shop is up to date as well.')
      F.clear()
      t.print(all ? `${all} of 3 commands` : "make: 'shop' is up to date.")
      t.step('after', all === 3 ? 'Both .c files read the header, so nothing could be left out. A change in one .c file costs less.' : 'With three files it saves a second. With three thousand, an hour.')
    }, { snug: true })
  },
}

export const algorithms: Algorithm[] = [...stories, macro, paste, link, make]
