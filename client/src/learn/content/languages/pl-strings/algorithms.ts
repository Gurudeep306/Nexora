import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'

/*
 * Working with strings — how find() slides a pattern along the text, how a
 * slice [start, end) picks its characters, and how split() cuts at each
 * delimiter (empty fields included).
 */

const shown = (ch: string) => (ch === ' ' ? '␣' : ch)
const pick = <T,>(xs: T[]): T => xs[rint(0, xs.length - 1)]
const str = (v: unknown, d: string, max: number) => {
  const s = typeof v === 'string' ? [...v].slice(0, max).join('') : ''
  return s.length ? s : d
}
const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : typeof v === 'string' && v.trim() !== '' && Number.isFinite(Number(v)) ? Number(v) : d)))

/* ───────────── find(): slide the pattern along ───────────── */

export const strFind: Algorithm = {
  id: 'pl-str-find',
  title: 'How find() searches',
  blurb: 'find() tries the pattern at each start position in turn, comparing character by character, and stops at the first full match.',
  legend: { window: 'where the pattern is tried', compare: 'characters that matched', removed: 'the mismatch', found: 'the match' },
  inputs: [
    { name: 'text', label: 'Text (up to 14 characters)', type: 'string', default: 'banana band' },
    { name: 'pat', label: 'Pattern (up to 4)', type: 'string', default: 'band' },
  ],
  random: () => pick([
    { text: 'banana band', pat: 'band' },
    { text: 'the cat sat', pat: 'at' },
    { text: 'mississippi', pat: 'ssip' },
    { text: 'abcabd', pat: 'abd' },
    { text: 'hello', pat: 'xyz' },
  ]),
  code: {
    pseudo: `
for start from 0 to n − m                  // @try
    compare text[start + j] with pat[j]    // @miss
    all m matched: return start            // @found
return −1 (not found)                      // @none`,
    c: `
for (int s = 0; s + m <= n; s++) {        // @try
    int j = 0;
    while (j < m && t[s + j] == p[j]) j++; // @miss
    if (j == m) return s;  /* strstr */   // @found
}
return -1;                                // @none`,
    java: `
int at = text.indexOf(pat);   // tries each start  @try,miss
if (at >= 0) System.out.println(at);       // @found
else System.out.println("not found");      // @none`,
    python: `
at = text.find(pat)    # tries each start  # @try,miss
if at >= 0: print(at)                      # @found
else: print("not found")  # find gives -1  # @none`,
  },
  run: (inp) => {
    const text = [...str(inp.text, 'banana band', 14)]
    const pat = [...str(inp.pat, 'band', 4)]
    const n = text.length
    const m = pat.length
    return trace((t) => {
      const T = t.array('text', text.map(shown), { label: 'text', dense: true })
      const P = t.array('pat', pat.map(shown), { label: 'pattern', dense: true })
      let compares = 0
      for (let s = 0; s + m <= n; s++) {
        T.clear()
        P.clear()
        T.ptr('start', s)
        T.range([{ from: s, to: s + m - 1, role: 'window', label: `try ${s}` }])
        t.step('try', `Put the pattern under the text at start = ${s}.`, { start: s, compares })
        let j = 0
        while (j < m) {
          compares++
          const ok = text[s + j] === pat[j]
          T.role(s + j, ok ? 'compare' : 'removed')
          P.role(j, ok ? 'compare' : 'removed')
          if (!ok) break
          j++
        }
        if (j === m) {
          for (let k = 0; k < m; k++) {
            T.role(s + k, 'found')
            P.role(k, 'found')
          }
          t.print(String(s))
          t.step('found', `All ${m} characters match, so find returns ${s}. It stops here: a later match is not looked for. ${compares} character comparisons in all.`, { start: s, compares, result: s })
          return
        }
        t.step('miss', `text[${s + j}] = '${shown(text[s + j])}' is not pat[${j}] = '${shown(pat[j])}'${j > 0 ? ` (after ${j} matched)` : ''}. Give up on this start and move one place right.`, { start: s, j, compares })
      }
      T.clear()
      P.clear()
      T.range([])
      T.ptr('start', null)
      t.print('-1')
      t.step('none', `${m > n ? 'The pattern is longer than the text, so no start fits.' : `Every start from 0 to ${n - m} failed.`} The pattern is not in the text: C++ gives npos, Java and JavaScript -1, Python's find -1 (index raises ValueError), Go -1, Rust None. ${compares} comparisons.`, { compares, result: -1 })
    })
  },
}

/* ───────────── A slice is [start, end) ───────────── */

export const strSlice: Algorithm = {
  id: 'pl-str-slice',
  title: 'Taking a slice',
  blurb: 'A slice s[start:end] takes the characters from start up to, but not including, end. Python also lets either end count from the back.',
  legend: { found: 'in the slice', dim: 'left out' },
  inputs: [
    { name: 's', label: 'Text (up to 14 characters)', type: 'string', default: 'report.pdf' },
    { name: 'a', label: 'start (negative counts from the end)', type: 'number', default: '0', min: -14, max: 14 },
    { name: 'b', label: 'end (negative counts from the end)', type: 'number', default: '-4', min: -14, max: 14 },
  ],
  random: () => pick([
    { s: 'report.pdf', a: '0', b: '-4' },
    { s: 'report.pdf', a: '-3', b: '10' },
    { s: '2026-12-11', a: '5', b: '7' },
    { s: 'NexoraGuru', a: '6', b: '10' },
    { s: 'hello', a: '3', b: '1' },
  ]),
  code: {
    pseudo: `
s ← "report.pdf"                          // @start
a negative index i means len + i         // @resolve
keep start ≤ i < end                     // @take,empty`,
    python: `
s = "report.pdf"                          # @start
# s[-4] is s[len(s) - 4]                  # @resolve
print(s[a:b])     # start in, end out     # @take,empty`,
    js: `
const s = "report.pdf";                   // @start
// slice() also takes negatives           // @resolve
console.log(s.slice(a, b));               // @take,empty`,
    java: `
String s = "report.pdf";                  // @start
// substring(a, b) needs 0 <= a <= b <= length  @resolve
System.out.println(s.substring(a, b));    // @take,empty`,
    cpp: `
std::string s = "report.pdf";             // @start
// substr takes (start, COUNT), not end   // @resolve
std::cout << s.substr(a, b - a);          // @take,empty`,
  },
  run: (inp) => {
    const s = [...str(inp.s, 'report.pdf', 14)]
    const n = s.length
    const a0 = num(inp.a, 0, -14, 14)
    const b0 = num(inp.b, -4, -14, 14)
    return trace((t) => {
      const A = t.array('s', s.map(shown), { label: `s, length ${n}`, dense: true })
      t.step('start', `s has ${n} characters, at indexes 0 to ${n - 1}. Take s[${a0}:${b0}].`, { length: n, start: a0, end: b0 })
      const fix = (i: number) => Math.max(0, Math.min(n, i < 0 ? n + i : i))
      const a = fix(a0)
      const b = fix(b0)
      const why: string[] = []
      if (a0 < 0) why.push(`start ${a0} → ${n} + (${a0}) = ${n + a0}`)
      if (b0 < 0) why.push(`end ${b0} → ${n} + (${b0}) = ${n + b0}`)
      const clamped = a !== (a0 < 0 ? n + a0 : a0) || b !== (b0 < 0 ? n + b0 : b0)
      if (clamped) why.push(`${why.length ? 'then ' : ''}each end is kept between 0 and ${n} (Python and slice() do this quietly; Java's substring throws, and Go and Rust panic)`)
      A.ptr('start', Math.min(a, n - 1))
      if (b < n) A.ptr('end', b)
      else A.ptr('end', null)
      t.step('resolve', why.length
        ? `${a0 < 0 || b0 < 0 ? 'Python and JavaScript\'s slice() turn a negative index into a count from the end: ' : 'An end lies past the string, so '}${why.join('; ')}. So start = ${a}, end = ${b}.${a0 < 0 || b0 < 0 ? ' Java, C++, Go and Rust have no negative indexes.' : ''}`
        : `Both ends are already plain indexes: start = ${a}, end = ${b}${b === n ? ' (end may equal the length: it means "to the end")' : ''}.`, { start: a, end: b })
      for (let k = 0; k < n; k++) A.role(k, k >= a && k < b ? 'found' : 'dim')
      const out = s.slice(a, b).join('')
      if (a >= b) {
        A.ptr('start', null)
        A.ptr('end', null)
        t.print('""')
        t.step('empty', a === b
          ? `start and end are both ${a}, so the slice is empty: "". Cutting at the same place twice takes nothing.`
          : `start ${a} is after end ${b}, so nothing is taken: Python gives "" (an empty string). Java's substring(${a}, ${b}) would throw instead, and JavaScript's substring() would quietly swap the two ends.`, { start: a, end: b, length: 0 })
        return
      }
      A.range([{ from: a, to: b - 1, role: 'found', label: `[${a}, ${b})` }])
      t.print(`"${out}"`)
      t.step('take', `The slice keeps indexes ${a} to ${b - 1}: start is in, end is out. Its length is end − start = ${b} − ${a} = ${b - a}: "${out}". In C++ the same is s.substr(${a}, ${b - a}), because substr takes a count, not an end.`, { start: a, end: b, length: b - a })
    })
  },
}

/* ───────────── split(): cut at every delimiter ───────────── */

export const strSplit: Algorithm = {
  id: 'pl-str-split',
  title: 'How split() cuts',
  blurb: 'split(",") cuts the text at every comma. Two commas in a row leave an empty field between them, and n commas always give n + 1 fields.',
  legend: { window: 'the field being cut', active: 'the delimiter', new: 'the new field' },
  inputs: [
    { name: 's', label: 'Text (up to 14 characters)', type: 'string', default: 'ravi,19,,Pune' },
    { name: 'd', label: 'Delimiter (one character)', type: 'string', default: ',' },
  ],
  random: () => pick([
    { s: 'ravi,19,,Pune', d: ',' },
    { s: 'a,b,c', d: ',' },
    { s: ',x,', d: ',' },
    { s: '10:20:30', d: ':' },
    { s: 'one two', d: ' ' },
  ]),
  code: {
    pseudo: `
fields ← [], from ← 0                    // @start
at each delimiter: cut text[from, i)     // @cut
cut the rest after the last delimiter    // @last
n delimiters gave n + 1 fields           // @done`,
    python: `
fields = []; start = 0                   # @start
# at s[i] == d: fields.append(s[start:i])  @cut
fields.append(s[start:])  # s.split(d)   # @last
print(len(fields))                       # @done`,
    java: `
String[] f = s.split(",", -1);  // keep empties  @start,cut,last
System.out.println(f.length);            // @done`,
    js: `
const f = s.split(",");                  // @start,cut,last
console.log(f.length);                   // @done`,
  },
  run: (inp) => {
    const s = [...str(inp.s, 'ravi,19,,Pune', 14)]
    const d = [...str(inp.d, ',', 1)][0]
    const n = s.length
    return trace((t) => {
      const A = t.array('s', s.map(shown), { label: 'the text', dense: true })
      const F = t.array('fields', [], { label: 'fields' })
      t.step('start', `Cut "${s.join('')}" at every '${shown(d)}'. A field runs from just after one delimiter up to the next.`, { fields: 0 })
      let from = 0
      let cuts = 0
      const field = (to: number) => {
        const v = s.slice(from, to).join('')
        F.clear()
        F.push(v === '' ? '""' : v)
        F.role(F.length - 1, 'new')
        return v
      }
      for (let i = 0; i < n; i++) {
        if (s[i] !== d) continue
        A.clear()
        A.role(i, 'active')
        A.ptr('cut', i)
        A.range(i > from ? [{ from, to: i - 1, role: 'window' }] : [])
        const v = field(i)
        cuts++
        t.step('cut', v === ''
          ? `'${shown(d)}' at index ${i} comes straight after ${from === 0 ? 'the start' : 'the last delimiter'}: the field between is empty, "". split keeps it, so the fields stay in their places.`
          : `'${shown(d)}' at index ${i}: the field from ${from} to ${i - 1} is "${v}".`, { from, i, fields: F.length })
        from = i + 1
      }
      A.clear()
      A.ptr('cut', null)
      A.range(from < n ? [{ from, to: n - 1, role: 'window' }] : [])
      const v = field(n)
      t.step('last', v === ''
        ? 'The text ends with a delimiter, so the last field is empty, "". Python, Go, Rust and JavaScript keep it; Java\'s split(",") drops empty fields at the end unless you write split(",", -1).'
        : `No more delimiters: the rest, from ${from} to the end, is the last field, "${v}".`, { from, fields: F.length })
      A.range([])
      F.clear()
      t.print(`${F.length} fields`)
      t.step('done', `${cuts} delimiter${cuts === 1 ? '' : 's'}, ${F.length} field${F.length === 1 ? '' : 's'}: always one more field than delimiters. C's strtok is the exception: it skips empty fields, which shifts every later field into the wrong place.`, { delimiters: cuts, fields: F.length })
    })
  },
}

export const algorithms: Algorithm[] = [strFind, strSlice, strSplit]
