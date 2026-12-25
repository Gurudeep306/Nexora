import { trace } from '../../../engine/tracer'
import type { Algorithm, Inputs } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { PL_LANGS, plInfo, type PlLang } from '../langs'
import { stories } from './stories'

/*
 * The four places where the same line does something else in another language:
 * dividing, a second name for a list, the length of a text, a missing key.
 * The line in the reader's language stands beside each, in in/<language>.ts.
 */

const ALL = PL_LANGS.map((l) => l.id)
const name = (l: PlLang) => plInfo(l).label
const named = (ls: PlLang[]) => ls.map(name).join(', ').replace(/, ([^,]*)$/, ' and $1')
const pick = <T,>(xs: T[]) => xs[rint(0, xs.length - 1)]

/** The reader's language first, then those that do the same, then the others by what they do. */
const inOrder = (lang: PlLang, kind: (l: PlLang) => string) => {
  const kinds = [...new Set([lang, ...ALL].map(kind))]
  return [lang, ...ALL.filter((l) => l !== lang)].sort((x, y) => kinds.indexOf(kind(x)) - kinds.indexOf(kind(y)))
}

/** A name and what it says share one box. */
const short = (l: PlLang) => (l === 'js' ? 'JS' : name(l))

/** Seven languages in two columns, so the names stay large on a phone. */
const table = (rows: PlLang[]) => Array.from({ length: 4 }, (_, r) => [0, 1].map((c) => (rows[r * 2 + c] ? short(rows[r * 2 + c]) : null)))
const place = (rows: PlLang[], l: PlLang) => [Math.floor(rows.indexOf(l) / 2), rows.indexOf(l) % 2]

/* ───────────── One line, two answers ───────────── */

const EXACT: PlLang[] = ['python', 'js']

export const groups: Algorithm = {
  id: 'pl-next-groups',
  title: 'One line, seven languages',
  blurb: 'All of them know `a / b`. They do not all give the same number.',
  legend: { active: 'just ran', compare: 'gives the same', dim: 'empty' },
  inputs: [
    { name: 'a', label: 'a', type: 'number', default: '7', min: 0, max: 99 },
    { name: 'b', label: 'b', type: 'number', default: '2', min: 1, max: 9 },
  ],
  random: () => ({ a: String(rint(3, 40)), b: String(rint(2, 8)) }),
  code: {},
  run: (inp: Inputs, lang = 'python') => {
    const a = Math.min(99, Math.max(0, Math.trunc(Number(inp.a ?? 7)) || 0))
    const b = Math.min(9, Math.max(1, Math.trunc(Number(inp.b ?? 2)) || 1))
    const whole = String(Math.trunc(a / b))
    const point = String(Number((a / b).toFixed(3)))
    const exact = (l: PlLang) => (l === 'python' && Number.isInteger(a / b) ? `${a / b}.0` : point)
    const mine = EXACT.includes(lang)
    const says = mine ? exact(lang) : whole
    const others = [`${a}/${b}`, whole, point, `${point}.0`, String(Math.trunc(a / b) + 1)].filter((x) => x !== says && !(x === `${point}.0` && point.includes('.')))
    return trace((t) => {
      const rows = inOrder(lang, (l) => String(EXACT.includes(l)))
      const G = t.grid('says', table(rows), { label: `${a} / ${b}`, dense: true }).role(3, 1, 'dim')
      const tell = (l: PlLang, role: 'active' | 'compare') => {
        const [r, c] = place(rows, l)
        G.set(r, c, `${short(l)} ${EXACT.includes(l) ? exact(l) : whole}`)
        G.role(r, c, role)
      }
      t.step('start', `The same line everywhere: ${a} / ${b}.`)
      t.ask({ q: `What does ${name(lang)} say to ${a} / ${b}?`, answer: says, wrong: [...new Set(others)].slice(0, 3), why: mine ? '/ gives the exact result here.' : 'Two whole numbers give a whole number here.' })
      tell(lang, 'active')
      t.print(says)
      t.step('group', `${name(lang)} says ${says}.`)
      const same = ALL.filter((l) => l !== lang && EXACT.includes(l) === mine)
      const rest = ALL.filter((l) => EXACT.includes(l) !== mine)
      G.keep('dim')
      tell(lang, 'active')
      for (const l of same) tell(l, 'compare')
      t.step('group', `${named(same)} ${same.length > 1 ? 'do' : 'does'} the same.`)
      G.keep('dim')
      for (const l of rest) tell(l, 'active')
      t.step('done', a % b ? `The others ${mine ? 'drop what is after the point' : 'keep what is after the point'}.` : 'No rest this time, so nobody notices the difference.')
    })
  },
}

/* ───────────── One list, or two ───────────── */

const COPIES: PlLang[] = ['cpp', 'rust']

export const shared: Algorithm = {
  id: 'pl-next-shared',
  title: 'A second name, or a second list',
  blurb: 'The list gets another name. Then the first number is changed through it.',
  legend: { write: 'changed', active: 'being read' },
  inputs: [{ name: 'marks', label: 'Marks', type: 'array', default: '72, 9, 100', maxLen: 4, min: 1, max: 100 }],
  random: () => ({ marks: Array.from({ length: 3 }, () => rint(1, 100)).join(', ') }),
  code: {},
  run: (inp: Inputs, lang = 'python') => {
    const given = Array.isArray(inp.marks) ? inp.marks.filter((x): x is number => typeof x === 'number' && Number.isFinite(x)).map(Math.trunc).slice(0, 4) : []
    const marks = given.length ? given : [72, 9, 100]
    const two = COPIES.includes(lang)
    return trace((t) => {
      const S = t.calls('S')
      S.push('names', {}).object('one', 'the marks', marks).ref('marks', 'one')
      t.step('start', lang === 'rust' ? 'One array, and its name.' : 'One list, and its name.')
      if (two) S.object('two', 'a copy', marks)
      S.ref('ranked', two ? 'two' : 'one')
      t.step('copy', lang === 'rust' ? 'In Rust, = copies an array, with all its numbers.' : two ? `In ${name(lang)}, = copies all the numbers.` : `In ${name(lang)}, = gives the same list a second name.`)
      S.put(two ? 'two' : 'one', 0, 0)
      t.step('change', 'The first number becomes 0, through the name ranked.')
      S.clear()
      const says = two ? marks[0] : 0
      t.ask({ q: 'What is marks[0] now?', answer: String(says), wrong: [...new Set([String(two ? 0 : marks[0]), String(marks[1] ?? marks[0] + 1)])].filter((x) => x !== String(says)), why: two ? 'Only the copy was changed.' : 'Both names lead to the same list.' })
      S.put('one', 0, says, 'active')
      t.print(String(says))
      t.step('first', two ? 'marks still has its own first number.' : 'marks shows the 0 as well: there is only one list.')
      S.clear()
      t.step('other', two ? `Most languages would say 0 here: ${named(ALL.filter((l) => !COPIES.includes(l)))}.` : `A C++ vector or a Rust array is copied here, and would still say ${marks[0]}.`)
    })
  },
}

/* ───────────── Letters and bytes ───────────── */

const BYTES: PlLang[] = ['c', 'cpp', 'go', 'rust']

export const bytes: Algorithm = {
  id: 'pl-next-bytes',
  title: 'How long is a name?',
  blurb: 'A text is kept as bytes. Some letters need more than one.',
  legend: { active: 'more than one byte', compare: 'what is counted' },
  inputs: [{ name: 'name', label: 'A name', type: 'string', default: 'José', hint: 'Up to 6 letters, such as Zoë or अमन' }],
  random: () => ({ name: pick(['Zoë', 'José', 'अमन', 'René', 'Asha', 'नेहा']) }),
  code: {},
  run: (inp: Inputs, lang = 'python') => {
    const typed = [...String(inp.name ?? 'José').normalize('NFC')].filter((c) => c.length === 1 && !/["'\\\s$`{}]/.test(c)).slice(0, 6)
    const letters = typed.length ? typed : [...'José']
    const parts = letters.map((c) => [...new TextEncoder().encode(c)].map((x) => x.toString(16).toUpperCase().padStart(2, '0')))
    const all = parts.flat()
    const byByte = BYTES.includes(lang)
    const says = byByte ? all.length : letters.length
    return trace((t) => {
      const L = t.array('letters', letters, { label: 'letters', inline: true })
      t.step('start', 'A name, as you read it.')
      const wide = letters.findIndex((_, i) => parts[i].length > 1)
      letters.forEach((_, i) => parts[i].length > 1 && L.role(i, 'active'))
      t.step('letters', wide < 0 ? 'Every letter here fits in one byte.' : `${letters[wide]} is no plain English letter.`)
      const B = t.array('bytes', all, { label: 'bytes', dense: true, index: false })
      let at = 0
      for (const p of parts) {
        if (p.length > 1) for (let k = 0; k < p.length; k++) B.role(at + k, 'active')
        at += p.length
      }
      t.step('bytes', wide < 0 ? 'So there are as many bytes as letters.' : `In memory, ${letters[wide]} takes ${parts[wide].length} bytes.`)
      t.ask({ q: `What does ${name(lang)} say?`, answer: String(says), wrong: [...new Set([letters.length, all.length, says + 1])].filter((n) => n !== says).slice(0, 2).map(String), why: byByte ? 'It counts bytes.' : 'It counts letters.' })
      L.clear()
      B.clear()
      if (byByte) all.forEach((_, i) => B.role(i, 'compare'))
      else letters.forEach((_, i) => L.role(i, 'compare'))
      t.print(String(says))
      t.step('done', byByte ? `${name(lang)} counts the bytes: ${says}.` : `${name(lang)} counts the letters: ${says}.`)
    })
  },
}

/* ───────────── Nothing there ───────────── */

const STOCK: Record<string, number> = { tea: 3, pen: 5 }
const ABSENT: Partial<Record<PlLang, { group: string; says: string }>> = {
  python: { group: 'stops', says: 'error' },
  rust: { group: 'stops', says: 'panic' },
  cpp: { group: 'zero', says: '0' },
  go: { group: 'zero', says: '0' },
  java: { group: 'word', says: 'null' },
  js: { group: 'word', says: 'undefined' },
  c: { group: 'word', says: 'place 2' },
}
const PRINTS: Partial<Record<PlLang, string>> = { python: 'KeyError', rust: 'an error', cpp: '0', go: '0', java: 'null', js: 'undefined', c: 'place 2' }

export const missing: Algorithm = {
  id: 'pl-next-missing',
  title: 'Asking for what is not there',
  blurb: 'Tea and pens are in stock. Ask for something else.',
  legend: { active: 'your language', compare: 'the others', dim: 'empty' },
  inputs: [{ name: 'key', label: 'Ask for', type: 'string', default: 'bus', hint: 'tea and pen are in stock' }],
  random: () => ({ key: pick(['bus', 'cup', 'ink', 'tea', 'pen']) }),
  code: {},
  run: (inp: Inputs, lang = 'python') => {
    const key = String(inp.key ?? '').trim().toLowerCase().replace(/[^\p{L}\p{N}]/gu, '').slice(0, 8) || 'bus'
    const count = Object.hasOwn(STOCK, key) ? STOCK[key] : undefined
    return trace((t) => {
      const rows = inOrder(lang, (l) => ABSENT[l]!.group)
      const G = t.grid('says', table(rows), { label: `asked for ${key}`, dense: true }).role(3, 1, 'dim')
      const S = t.array('stock', Object.entries(STOCK).map(([k, v]) => `${k} ${v}`), { label: 'stock', inline: true })
      t.step('start', 'Two things are in stock.')
      const at = Object.keys(STOCK).indexOf(key)
      if (at >= 0) S.role(at, 'active')
      t.step('look', at >= 0 ? `${key} is there.` : `Nobody has put ${key} in.`)
      S.clear()
      const byPlace = lang === 'c'
      const says = count === undefined ? PRINTS[lang]! : String(count)
      const wrong = byPlace ? [count === undefined ? '0' : `place ${at}`, 'null', 'an error'] : ['0', 'null', 'an error', String(count ?? 3)]
      const stops = says === 'KeyError' || says === 'an error'
      t.ask({ q: `What does ${name(lang)} print for ${key}?`, answer: stops ? 'an error' : says, wrong: wrong.filter((w) => w !== says && !(stops && w === 'an error')).slice(0, 3), why: count === undefined ? 'Each language has its own way to say “nothing”.' : 'The key is there.' })
      const tell = (l: PlLang, role: 'active' | 'compare') => {
        const [r, c] = place(rows, l)
        G.set(r, c, `${short(l)} ${count === undefined ? ABSENT[l]!.says : count}`)
        G.role(r, c, role)
      }
      tell(lang, 'active')
      if (!stops) t.print(says)
      t.step('answer', count !== undefined ? `${name(lang)} finds it: ${says}.` : stops ? `${name(lang)} stops the program at once.` : byPlace ? 'Place 2 is behind the last one: not found.' : `${name(lang)} goes on, with ${says}.`)
      G.keep('dim')
      for (const l of ALL) tell(l, l === lang ? 'active' : 'compare')
      t.step('group', count === undefined ? 'Stop, say 0, or hand back a sign for “nothing”: three ways.' : 'When the key is there, all seven agree.')
    })
  },
}

export const algorithms: Algorithm[] = [...stories, groups, shared, bytes, missing]
