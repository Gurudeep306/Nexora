import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { stories } from './stories'

/*
 * Working with strings: find slides a pattern along the text, a slice keeps
 * [start, end), split cuts at every comma, joining letter by letter copies
 * the pile again while a builder adds in place, and digits become a number.
 * The code is in in/<language>.ts.
 */

const shown = (ch: string) => (ch === ' ' ? '␣' : ch)
const pick = <T,>(xs: T[]): T => xs[rint(0, xs.length - 1)]
/** The text as it was typed. What the picture can't show gets a sentence, never a quiet change. */
const str = (v: unknown, what: string, max: number, min = 1) => {
  const s = String(v ?? '')
  if (!s) throw new Error(`Type ${what} first.`)
  if (!/^[ -~]+$/.test(s)) throw new Error('Use plain English letters, digits and signs here.')
  if (s.length > max || s.length < min) throw new Error(`Type ${what} of ${min} to ${max} characters.`)
  return s
}
const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))
const letters = (n: number) => `${n} letter${n === 1 ? '' : 's'}`

/* ───────────── find: slide the pattern along ───────────── */

const MISSING: Record<string, string> = {
  c: 'NULL',
  cpp: 'npos, a huge number',
  java: '-1',
  python: '-1',
  js: '-1',
  go: '-1',
  rust: 'None',
}

export const find: Algorithm = {
  id: 'pl-str-find',
  title: 'How a search slides along',
  blurb: 'Try the word at every start until all its letters fit.',
  legend: { window: 'tried here', removed: 'does not fit' },
  inputs: [
    { name: 'text', label: 'text (up to 10 characters)', type: 'string', default: 'bad bands' },
    { name: 'pat', label: 'look for (up to 4)', type: 'string', default: 'band' },
  ],
  random: () =>
    pick([
      { text: 'bad bands', pat: 'band' },
      { text: 'a cat sat', pat: 'at' },
      { text: 'assassin', pat: 'ssi' },
      { text: 'hello', pat: 'xyz' },
    ]),
  code: {},
  run: (inp, lang) => {
    const text = [...str(inp.text, 'a text', 10)]
    const pat = [...str(inp.pat, 'a word to look for', 4)]
    const n = text.length
    const m = pat.length
    return trace((t) => {
      const T = t.array('text', text.map(shown), { label: 'text', dense: true })
      t.array('pat', pat.map(shown), { label: 'look for', dense: true, index: false })
      t.step('start', `Where does "${pat.join('')}" start? Try it at position 0 first.`)
      for (let s = 0; s + m <= n; s++) {
        T.clear()
        T.ptr('start', s)
        let j = 0
        while (j < m && text[s + j] === pat[j]) j++
        if (!s) t.ask({ q: `At position 0, how many letters fit before one is wrong?`, answer: j === m ? `All ${m}` : String(j), wrong: [`All ${m}`, String(j ? j - 1 : 1)] })
        T.range([{ from: s, to: s + m - 1, role: 'window' }])
        if (j === m) {
          t.print(String(s))
          t.step('found', `At ${s} every letter fits. The answer is ${s}, and the search stops here.`, { start: s })
          return
        }
        T.role(s + j, 'removed')
        t.step('miss', `Start at ${s}: ${j ? `${letters(j)} fit${j === 1 ? 's' : ''}, then ` : ''}'${shown(text[s + j])}' is not '${shown(pat[j])}'. Move one place.`, { start: s })
      }
      T.clear()
      T.range([])
      T.ptr('start', null)
      const none = MISSING[lang ?? 'python']
      t.print(none.split(',')[0])
      t.step('none', `${m > n ? 'It is longer than the text.' : 'No start fits.'} The answer is ${none}.`)
    })
  },
}

/* ───────────── A slice is [start, end) ───────────── */

const BACKWARDS: Record<string, string> = {
  c: 'The length is below 0, and printf then ignores it: everything from the start is printed.',
  cpp: 'The count is below 0. As a size that is a huge number, so you get everything from the start.',
  java: 'Java stops with a StringIndexOutOfBoundsException.',
  python: 'Nothing lies between them: an empty text, and no error.',
  js: 'Nothing lies between them: an empty text, and no error.',
  go: 'Go stops with a panic: slice bounds out of range.',
  rust: 'Rust stops with a panic.',
}

export const slice: Algorithm = {
  id: 'pl-str-slice',
  title: 'Start is in, end is out',
  blurb: 'A slice is cut in front of two positions.',
  legend: { window: 'in the slice', dim: 'left out' },
  inputs: [
    { name: 'a', label: 'start', type: 'number', default: '7', min: 0, max: 10 },
    { name: 'b', label: 'end', type: 'number', default: '10', min: 0, max: 10 },
  ],
  random: () => pick([{ a: '0', b: '6' }, { a: '7', b: '10' }, { a: '2', b: '6' }, { a: '4', b: '4' }, { a: '6', b: '2' }]),
  code: {},
  run: (inp, lang = 'python') => {
    const s = [...'report.pdf']
    const n = s.length
    const a = num(inp.a, 7, 0, n)
    const b = num(inp.b, 10, 0, n)
    return trace((t) => {
      const A = t.array('s', s, { label: 's', dense: true })
      t.step('start', `s has ${n} characters, at positions 0 to ${n - 1}.`)
      if (a < n) A.ptr('start', a)
      if (b < n) A.ptr('end', b)
      t.step('ends', `Cut in front of ${a}, and ${b === n ? `after the last one: ${n} is the length` : `in front of ${b}`}.`, { start: a, end: b })
      if (a > b) {
        const rest = lang === 'c' || lang === 'cpp'
        if (rest) t.print(s.slice(a).join(''))
        else if (lang === 'python' || lang === 'js') t.print('(empty)')
        t.step('take', `The start is after the end. ${BACKWARDS[lang]}`, { start: a, end: b })
        return
      }
      const cut = s.slice(a, b).join('')
      t.ask({ q: `Start ${a}, end ${b}. What comes out?`, answer: cut || 'Nothing', wrong: cut ? [s.slice(a, b + 1).join(''), s.slice(a + 1, b + 1).join(''), s.slice(a, b - 1).join('')].filter((v) => v && v !== cut).slice(0, 2) : [s[Math.min(a, n - 1)], 'An error'] })
      for (let k = 0; k < n; k++) if (k < a || k >= b) A.role(k, 'dim')
      if (b > a) A.range([{ from: a, to: b - 1, role: 'window' }])
      const out = s.slice(a, b).join('')
      t.print(out || '(empty)')
      t.step('take', out ? `Positions ${a} to ${b - 1} are in. The length is ${b} − ${a} = ${b - a}.` : 'The same place twice: nothing is between the two cuts.', { start: a, end: b })
    })
  },
}

/* ───────────── split: cut at every comma ───────────── */

export const split: Algorithm = {
  id: 'pl-str-split',
  title: 'A cut at every comma',
  blurb: 'Each comma ends a field. The end of the text ends the last one.',
  legend: { active: 'the comma', window: 'the field it ends', new: 'the new field' },
  inputs: [{ name: 's', label: 'text (up to 10 characters)', type: 'string', default: 'ana,7,,Goa' }],
  random: () => pick([{ s: 'ana,7,,Goa' }, { s: 'a,b,c' }, { s: ',x,' }, { s: 'no commas' }]),
  code: {},
  run: (inp) => {
    const s = [...str(inp.s, 'a text', 10)]
    const n = s.length
    return trace((t) => {
      const A = t.array('s', s.map(shown), { label: 'text', dense: true })
      const F = t.array('fields', [], { label: 'fields', dense: true })
      t.step('start', 'Walk along the text. A field starts at 0.', { from: 0 })
      const commas = s.filter((c) => c === ',').length
      t.ask({ q: 'How many fields will there be?', answer: String(commas + 1), wrong: [String(commas), String(commas + 2)] })
      let from = 0
      const field = (to: number) => {
        const v = s.slice(from, to).join('')
        A.clear()
        A.range(to > from ? [{ from, to: to - 1, role: 'window' }] : [])
        F.clear()
        F.push(v === '' ? '""' : v)
        return v
      }
      for (let i = 0; i < n; i++) {
        if (s[i] !== ',') continue
        const v = field(i)
        A.role(i, 'active')
        t.step('cut', v === '' ? 'A comma straight away: this field is empty. It still counts.' : `A comma at ${i}. The field before it is "${v}".`, { from, fields: F.length })
        from = i + 1
      }
      const v = field(n)
      F.role(F.length - 1, 'new')
      t.step('last', v === '' ? 'The text ends on a comma, so the last field is empty.' : `No more commas. The rest is the last field: "${v}".`, { from, fields: F.length })
      A.clear()
      A.range([])
      F.clear()
      t.print(String(F.length))
      t.step('after', `${F.length - 1} comma${F.length === 2 ? '' : 's'}, ${F.length} field${F.length === 1 ? '' : 's'}. Always one more.`, { from, fields: F.length })
    })
  },
}

/* ───────────── The pile of copies, and the builder ───────────── */

export const build: Algorithm = {
  id: 'pl-str-build',
  title: 'The pile of copies',
  blurb: 'The same word, made letter by letter in two ways.',
  legend: { active: 'the new letter', done: 'old letters, handled again', dim: 'left behind, or still empty' },
  inputs: [{ name: 'word', label: 'word (2 to 4 letters)', type: 'string', default: 'code' }],
  random: () => ({ word: pick(['code', 'tree', 'loop', 'at']) }),
  code: {},
  run: (inp, lang) => {
    const word = [...str(inp.word, 'a word', 4, 2)]
    const n = word.length
    return trace((t) => {
      const G = t.grid('pile', word.map(() => word.map(() => '')), { label: 'first way', rowLabels: word.map((_, k) => `s ${k + 1}`), dense: true })
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) G.role(r, c, 'dim')
      let again = 0
      const name = lang === 'c' ? 'looked at again' : 'copied again'
      t.step('start', lang === 'c' ? 'One row for each letter added.' : 'One row for each new text.', { [name]: 0 })
      for (let r = 0; r < n; r++) {
        if (r) for (let c = 0; c < n; c++) G.role(r - 1, c, 'dim')
        for (let c = 0; c <= r; c++) {
          G.set(r, c, word[c])
          G.role(r, c, c === r ? 'active' : 'done')
        }
        again += r
        if (r === n - 1) t.ask({ q: `How many old ones are ${name}?`, answer: r === 1 ? '1' : `All ${r}`, wrong: ['None', r > 2 ? 'Only 1' : `${r + 1}`] })
        t.step(
          'add',
          r === 0
            ? `The first letter, '${shown(word[0])}'.`
            : lang === 'c'
              ? `strcat walks past ${letters(r)} to find the end. Then it adds '${shown(word[r])}'.`
              : `A new text. ${r === 1 ? '1 old letter is' : `${r} old letters are`} copied, then '${shown(word[r])}'.`,
          { [name]: again },
        )
      }
      for (let c = 0; c < n; c++) G.role(n - 1, c, null)
      const B = t.array('builder', Array.from({ length: 6 }, () => ''), { label: 'second way', index: false, dense: true })
      for (let k = 0; k < 6; k++) B.role(k, 'dim')
      t.step('room', 'Now a text with room to grow.', { [name]: 0 })
      for (let k = 0; k < n; k++) {
        if (k) B.role(k - 1, null)
        B.set(k, word[k])
        B.role(k, 'active')
        t.step('push', `'${shown(word[k])}' goes into the next free place.`, { [name]: 0 })
      }
      B.role(n - 1, null)
      t.print(word.join(''))
      t.step('after', `The same word: ${again} against 0. With 1000 letters it would be 499,500 against almost nothing.`, { [name]: 0 })
    })
  },
}

/* ───────────── Digits become a number ───────────── */

export const parse: Algorithm = {
  id: 'pl-str-parse',
  title: 'From digits to a number',
  blurb: 'Text that looks like a number is still text. This is how it becomes one.',
  legend: { active: 'this digit', removed: 'not a digit' },
  inputs: [{ name: 's', label: 'text (up to 6 characters)', type: 'string', default: '407' }],
  random: () => ({ s: pick(['407', '19', '12x', '2026', '007', 'abc']) }),
  code: {},
  run: (inp) => {
    const typed = typeof inp.s === 'string' ? inp.s : '407'
    if (typed === '') throw new Error('Type a number first.')
    if ([...typed].length > 6) throw new Error('Type at most 6 characters.')
    const s = [...typed]
    return trace((t) => {
      const A = t.array('s', s.map(shown), { label: 'text', dense: true })
      const N = t.array('n', [0], { label: 'n', index: false })
      let n = 0
      t.step('start', 'Characters on top. The number starts at 0.', { n })
      for (let i = 0; i < s.length; i++) {
        A.clear()
        if (!/[0-9]/.test(s[i])) {
          A.role(i, 'removed')
          t.step('bad', s[i] === '-' && !i ? 'This program knows only digits, no minus. Stop. The ready-made ways do know it.' : `'${shown(s[i])}' is not a digit. Stop: this text is not a number.`, { n })
          return
        }
        const d = Number(s[i])
        A.role(i, 'active')
        const was = n
        n = n * 10 + d
        if (i && i === s.length - 1) t.ask({ q: `The number is ${was}, and ${d} comes next. What will it be?`, answer: String(n), wrong: [...new Set([was + d, d * 10 + was, was * 100 + d])].filter((v) => v !== n).slice(0, 2).map(String) })
        N.set(0, n)
        t.step('digit', `The number moves one place left and ${d} comes in: ${was} × 10 + ${d} = ${n}.`, { d, n })
      }
      A.clear()
      t.print(String(n))
      t.step('after', `Now ${n} is a number, and you can count with it.`, { n })
    })
  },
}

export const algorithms: Algorithm[] = [...stories, find, slice, split, build, parse]
