import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { stories } from './stories'

/*
 * Structs in memory: fields and the gaps between them, an array of structs,
 * a copy that shares its text, a value against an address, and single bits.
 */

const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))
const pick = <T,>(a: T[]) => a[rint(0, a.length - 1)]
const word = (v: unknown, d: string, len: number) => String(v ?? '').replace(/["\\\s]/g, '').slice(0, len) || d

/* ───────────── Where the fields lie ───────────── */

const SIZE: Record<string, number> = { char: 1, short: 2, int: 4 }

export const layout: Algorithm = {
  id: 'pl-c-str-layout',
  title: 'Fields, and gaps between them',
  blurb: 'Four bytes in each row. A field starts where its own size divides the byte number.',
  legend: { active: 'placed now', dim: 'gap, never used' },
  inputs: [
    { name: 'a', label: 'a', type: 'string', default: 'char', hint: 'char, short or int' },
    { name: 'b', label: 'b', type: 'string', default: 'int', hint: 'char, short or int' },
    { name: 'c', label: 'c', type: 'string', default: 'char', hint: 'char, short or int' },
  ],
  random: () => ({ a: pick(Object.keys(SIZE)), b: pick(Object.keys(SIZE)), c: pick(Object.keys(SIZE)) }),
  code: {},
  run: (inp) => {
    const names = ['a', 'b', 'c']
    const f = names.map((n) => String(inp[n] ?? '').trim().toLowerCase()).map((x) => (x in SIZE ? x : 'char'))
    const align = Math.max(...f.map((x) => SIZE[x]))
    let end = 0
    const at = f.map((x) => {
      const s = Math.ceil(end / SIZE[x]) * SIZE[x]
      end = s + SIZE[x]
      return s
    })
    const total = Math.ceil(end / align) * align
    const plain = f.reduce((n, x) => n + SIZE[x], 0)
    const rows = Math.ceil(total / 4)
    return trace((t) => {
      const G = t.grid('g', Array.from({ length: rows }, () => ['', '', '', '']), { rowLabels: Array.from({ length: rows }, (_, i) => `byte ${i * 4}`), dense: true })
      const cell = (b: number): [number, number] => [b >> 2, b & 3]
      const gap = (a: number, b: number) => {
        for (let k = a; k < b; k++) {
          G.set(...cell(k), '·')
          G.role(...cell(k), 'dim')
        }
      }
      t.step('start', `Together the fields have ${plain} ${plain === 1 ? 'byte' : 'bytes'}.`)
      let used = 0
      f.forEach((x, i) => {
        G.clear()
        gap(used, at[i])
        const hole = at[i] - used
        for (let k = at[i]; k < at[i] + SIZE[x]; k++) {
          G.set(...cell(k), names[i])
          G.role(...cell(k), 'active')
        }
        used = at[i] + SIZE[x]
        t.step(`f${i}`, hole ? `${names[i]} needs a byte that ${SIZE[x]} divides, so ${hole} ${hole === 1 ? 'byte stays' : 'bytes stay'} empty before it.` : `${names[i]} is ${x === 'int' ? 'an int' : `a ${x}`} and starts at byte ${at[i]}.`)
      })
      const opts = [plain, total + align, end].filter((x, i, a) => x !== total && a.indexOf(x) === i).slice(0, 2)
      t.ask({ q: 'What does sizeof give for this struct?', answer: String(total), wrong: opts.map(String), why: total === end ? 'Up to the last byte of the last field, and that fits.' : `It must be a multiple of ${align}, so that a second one can follow it.` })
      G.clear()
      gap(end, total)
      t.step('end', total === end ? `sizeof is ${total}. Nothing is needed at the end.` : `${total - end} more at the end, so that the next struct starts well. sizeof is ${total}.`)
      G.clear()
      t.step('after', total === plain ? 'No gaps in this order.' : `${plain} bytes of data in ${total} bytes. Large fields first makes the gaps smaller.`)
    }, { snug: true })
  },
}

/* ───────────── An array of structs ───────────── */

export const walk: Algorithm = {
  id: 'pl-c-str-walk',
  title: 'p + 1 is the next struct',
  blurb: 'Each Mark has 8 bytes: a char, three empty ones, and an int.',
  legend: { active: 'p points here' },
  inputs: [{ name: 's', label: 'Grade and marks', type: 'string', default: 'A 91 B 78 A 95', hint: 'two to four, like A 91' }],
  random: () => ({ s: pick(['A 91 B 78 A 95', 'C 55 A 90', 'B 70 B 74 C 60 A 99']) }),
  code: {},
  run: (inp) => {
    const w = String(inp.s ?? '').split(/[\s,]+/).filter(Boolean)
    let r: [string, number][] = []
    for (let i = 0; i + 1 < w.length && r.length < 4; i += 2) r.push([w[i].replace(/["\\]/g, '').slice(0, 1) || 'A', num(Number(w[i + 1]), 0, 0, 100)])
    if (r.length < 2) r = [['A', 91], ['B', 78], ['A', 95]]
    return trace((t) => {
      const G = t.grid('g', r.map((x) => [x[0], '·', x[1]]), { rowLabels: r.map((_, i) => `byte ${i * 8}`), colLabels: ['grade', 'gap', 'marks'] })
      let sum = 0
      t.step('start', `${r.length} structs, one behind the other: ${r.length * 8} bytes.`, { sum })
      r.forEach((x, i) => {
        if (i === 1) t.ask({ q: 'p points to byte 0. Where does p++ take it?', answer: 'to byte 8', wrong: ['to byte 1', 'to byte 4'], why: 'A pointer moves by whole items, and one item has 8 bytes.' })
        G.clear().role(i, 0, 'active').role(i, 2, 'active')
        sum += x[1]
        t.step('visit', `p is at byte ${i * 8}. p->marks is ${x[1]}, 4 bytes further on.`, { sum })
      })
      G.clear()
      t.print(String(sum))
      t.step('after', `p is behind the last one now, and the loop ends.`, { sum })
    }, { snug: true })
  },
}

/* ───────────── A copy that shares ───────────── */

export const copy: Algorithm = {
  id: 'pl-c-str-copy',
  title: 'What does b = a copy?',
  blurb: 'All the fields, byte by byte. A pointer is a field too.',
  legend: { active: 'copied now', write: 'changed' },
  inputs: [
    { name: 'name', label: 'Name', type: 'string', default: 'asha', hint: '4 to 6 letters' },
    { name: 'age', label: 'Age', type: 'number', default: '20', min: 1, max: 99 },
  ],
  random: () => ({ name: pick(['asha', 'ravi', 'meena', 'kabir', 'nikhil']), age: String(rint(18, 60)) }),
  code: {},
  run: (inp) => {
    const name = word(inp.name, 'asha', 6).padEnd(4, 'a')
    const age = num(inp.age, 20, 1, 99)
    const big = `X${name.slice(1)}`
    return trace((t) => {
      const S = t.calls('s')
      S.object('a', 'a', { age, name: '' }).object('ta', 'on the heap', [name]).far('ta').aim('a', 'name', 'ta', null)
      t.step('start', 'The struct holds the age itself. Of the name it holds only the address.')
      S.object('b', 'b', { age, name: '' }).put('b', 'age', age, 'active').aim('b', 'name', 'ta', 'active')
      t.step('copy', 'Both fields are copied. The copied address leads to the same name.')
      S.clear().put('b', 'age', age + 1)
      t.step('age', `b gets older. a is still ${age}: each has an age of its own.`)
      t.ask({ q: 'b.name[0] becomes X. What is a.name now?', answer: big, wrong: [name, 'X'].filter((x) => x !== big), why: 'There is only one name, and both point to it.' })
      S.clear().put('ta', 0, big)
      t.step('name', `Changed through b, but a sees it as well: ${big}.`)
      S.clear().object('tb', '', [big]).far('tb').aim('b', 'name', 'tb')
      t.step('dup', 'To part them, b needs memory of its own, with the name copied into it.')
      S.clear()
      t.step('after', 'Now each has its own name, and each must free it.')
    }, { snug: true })
  },
}

/* ───────────── Value or address ───────────── */

export const pass: Algorithm = {
  id: 'pl-c-str-pass',
  title: 'Give the struct, or its address',
  blurb: 'The same change, made by two functions.',
  legend: { active: 'arrived now', write: 'changed' },
  inputs: [
    { name: 'x', label: 'x', type: 'number', default: '3', min: 0, max: 50 },
    { name: 'y', label: 'y', type: 'number', default: '5', min: 0, max: 50 },
  ],
  random: () => ({ x: String(rint(0, 9)), y: String(rint(0, 9)) }),
  code: {},
  run: (inp) => {
    const x = num(inp.x, 3, 0, 50)
    const y = num(inp.y, 5, 0, 50)
    return trace((t) => {
      const S = t.calls('s')
      S.push('main').object('p', 'p, in main', { x, y })
      t.step('start', `p is at ${x}, ${y}.`)
      S.push('moved').object('q', 'q, a copy', { x, y }).put('q', 'x', x, 'active').put('q', 'y', y, 'active')
      t.step('value', 'Called with p: the whole struct is copied.')
      S.clear().put('q', 'x', x + 10)
      t.step('value2', 'It moves its copy.')
      t.ask({ q: 'moved ends now. What is p.x in main?', answer: String(x), wrong: [String(x + 10), '0'].filter((v) => v !== String(x)), why: 'Only the copy was changed, and it is gone.' })
      S.clear().pop().drop('q')
      t.step('back', `Back in main. p.x is still ${x}.`)
      S.push('move').ref('q', 'p').role('q', 'active')
      t.step('addr', 'Called with &p: only the address is handed over, 8 bytes.')
      S.clear().put('p', 'x', x + 10)
      t.step('addr2', 'q->x follows the address and changes p itself.')
      S.clear().pop()
      t.print(`${x + 10} ${y}`)
      t.step('after', `p.x is ${x + 10}. To change a struct, hand over its address.`)
    }, { snug: true })
  },
}

/* ───────────── Bits ───────────── */

export const bits: Algorithm = {
  id: 'pl-c-str-bits',
  title: 'A date in 16 bits',
  blurb: 'Day, month and year side by side, each with just the bits it needs.',
  legend: { active: 'stored now', done: 'stored' },
  inputs: [
    { name: 'd', label: 'Day', type: 'number', default: '15', min: 1, max: 31 },
    { name: 'm', label: 'Month', type: 'number', default: '8', min: 1, max: 12 },
    { name: 'y', label: 'Year since 2000', type: 'number', default: '27', min: 0, max: 127 },
  ],
  random: () => ({ d: String(rint(1, 28)), m: String(rint(1, 12)), y: String(rint(0, 99)) }),
  code: {},
  run: (inp) => {
    const v = [num(inp.d, 15, 1, 31), num(inp.m, 8, 1, 12), num(inp.y, 27, 0, 127)]
    const n = [5, 4, 7]
    const what = ['day', 'month', 'year']
    return trace((t) => {
      const G = t.grid('g', [Array(8).fill(''), Array(8).fill('')], { rowLabels: ['high', 'low'], dense: true })
      const cell = (b: number): [number, number] => [b > 7 ? 0 : 1, 7 - (b & 7)]
      t.step('start', 'Two bytes, 16 bits. Bit 0 is the last one, at the bottom right.')
      let at = 0
      v.forEach((x, i) => {
        if (i === 1) t.ask({ q: 'A month goes from 1 to 12. How many bits does it need?', answer: '4', wrong: ['3', '12'], why: '3 bits end at 7, 4 bits reach 15.' })
        for (let k = 0; k < at; k++) G.role(...cell(k), 'done')
        for (let k = 0; k < n[i]; k++) {
          G.set(...cell(at + k), (x >> k) & 1)
          G.role(...cell(at + k), 'active')
        }
        t.step(what[i], `The ${what[i]}, ${x}, takes ${n[i]} bits, enough for 0 to ${2 ** n[i] - 1}.`)
        at += n[i]
      })
      G.clear()
      t.step('after', 'All three fit into 16 bits. The struct takes 4 bytes, and three ints would take 12.')
    }, { snug: true })
  },
}

export const algorithms: Algorithm[] = [...stories, layout, walk, copy, pass, bits]
