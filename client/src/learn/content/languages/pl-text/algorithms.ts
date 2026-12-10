import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'

const pick = <T,>(xs: T[]): T => xs[rint(0, xs.length - 1)]

/*
 * Characters and strings — what the bytes are: characters stored as
 * numbers, one code point turned into UTF-8 bytes, and what repeated
 * joining costs when strings cannot change.
 */

const hex = (n: number, w = 2) => n.toString(16).toUpperCase().padStart(w, '0')
const shown = (ch: string) => (ch === ' ' ? '␣' : ch)

/* ───────────── Characters are stored as numbers ───────────── */

export const charCodes: Algorithm = {
  id: 'pl-text-codes',
  title: 'A string is a row of numbers',
  blurb: 'Each character is stored as its code. C adds one more: a 0 byte that marks the end.',
  legend: { active: 'character being read', new: 'the end marker (C only)', found: 'a digit character' },
  inputs: [{ name: 'word', label: 'Text (plain letters, digits and signs)', type: 'string', default: 'Hi 5!' }],
  random: () => ({ word: pick(['Hi 5!', 'GATE 26', 'a+b=7', 'OK 2', 'x9 Y']) }),
  code: {
    pseudo: `
s ← word                         // @start
for each character c in s
    show c and its code          // @read,digit
C only: one more byte, 0         // @end`,
    c: `
const char s[] = "Hi 5!";        // @start
for (int i = 0; s[i] != '\\0'; i++)
    printf("%c %d\\n", s[i], s[i]);  // @read,digit
// s[5] is '\\0', the end marker   @end`,
    java: `
String s = "Hi 5!";              // @start
for (char c : s.toCharArray())
    System.out.println(c + " " + (int) c);   // @read,digit`,
    python: `
s = "Hi 5!"                      # @start
for c in s:
    print(c, ord(c))             # @read,digit`,
    js: `
const s = "Hi 5!";               // @start
for (const c of s)
    console.log(c, c.codePointAt(0));   // @read,digit`,
  },
  run: (inp) => {
    const raw = typeof inp.word === 'string' ? inp.word : 'Hi 5!'
    const word = [...raw].filter((c) => c.charCodeAt(0) >= 32 && c.charCodeAt(0) < 127).slice(0, 9).join('') || 'Hi 5!'
    return trace((t) => {
      const chars = t.array('chars', [...word].map(shown), { label: `The text "${word}"`, capacity: word.length + 1, dense: true })
      const codes = t.array('codes', [], { label: 'What memory holds (the codes)', capacity: word.length + 1, dense: true })
      t.step('start', `"${word}" is ${word.length} characters. Memory cannot hold letters, only numbers, so each character is stored as its code (ASCII, which is also the start of Unicode).`, { length: word.length })
      for (let i = 0; i < word.length; i++) {
        const c = word[i]
        const code = c.charCodeAt(0)
        chars.clear()
        codes.clear()
        chars.role(i, 'active')
        codes.push(code)
        codes.role(i, 'active')
        if (c >= '0' && c <= '9') {
          chars.role(i, 'found')
          codes.role(i, 'found')
          t.step('digit', `'${c}' is a character, stored as ${code}, not as the number ${c}. The digits '0' to '9' have codes 48 to 57 in order, so '${c}' − '0' = ${code} − 48 = ${c}.`, { char: `'${c}'`, code })
        } else {
          const what = c === ' ' ? 'A space is a character too' : c >= 'A' && c <= 'Z' ? `Capital letters run from 65 ('A') to 90 ('Z')` : c >= 'a' && c <= 'z' ? `Small letters run from 97 ('a') to 122 ('z'), 32 above the capitals` : 'Signs have codes too'
          t.step('read', `'${shown(c)}' is stored as ${code} (binary ${code.toString(2).padStart(8, '0')}). ${what}.`, { char: `'${shown(c)}'`, code })
        }
      }
      chars.clear()
      codes.clear()
      codes.push(0)
      codes.role(word.length, 'new')
      t.step('end', `C stores one more byte, 0 (written '\\0'), after the last character. That is how C knows where the text ends: strlen counts until it finds the 0, and the array needs ${word.length + 1} bytes. The other languages store the length instead.`, { length: word.length, bytes: word.length + 1 })
    })
  },
}

/* ───────────── One code point becomes UTF-8 bytes ───────────── */

const PLANS = [
  { max: 0x7f, bits: 7, marks: ['0'] },
  { max: 0x7ff, bits: 11, marks: ['110', '10'] },
  { max: 0xffff, bits: 16, marks: ['1110', '10', '10'] },
  { max: 0x10ffff, bits: 21, marks: ['11110', '10', '10', '10'] },
]

export const utf8: Algorithm = {
  id: 'pl-text-utf8',
  title: 'Turning a character into UTF-8 bytes',
  blurb: 'A code point is cut into groups of bits; each group goes into one byte behind a marker that says how many bytes follow.',
  legend: { active: 'the group being placed', new: 'byte just written', done: 'finished byte' },
  inputs: [{ name: 'ch', label: 'One character (try A, é, न, 🙂)', type: 'string', default: 'न' }],
  random: () => ({ ch: pick(['A', 'é', 'न', '₹', '🙂', 'ß', 'அ']) }),
  code: {
    pseudo: `
cp ← code point of the character        // @start
n ← bytes needed: 1, 2, 3 or 4           // @size
cut cp's bits into n groups
for each group: write marker + group     // @byte
the n bytes are the character            // @done`,
  },
  run: (inp) => {
    const raw = typeof inp.ch === 'string' && inp.ch.length ? inp.ch : 'न'
    const cp = raw.codePointAt(0) ?? 0x928
    const ch = String.fromCodePoint(cp)
    const plan = PLANS.find((p) => cp <= p.max)!
    const n = plan.marks.length
    const bits = cp.toString(2).padStart(plan.bits, '0')
    // The first byte keeps 8 − marker − … bits; the rest keep 6 each.
    const firstLen = plan.bits - 6 * (n - 1)
    const groups = [bits.slice(0, firstLen), ...Array.from({ length: n - 1 }, (_, k) => bits.slice(firstLen + 6 * k, firstLen + 6 * (k + 1)))]
    return trace((t) => {
      const show = cp <= 0x20 ? `code ${cp}` : `'${ch}'`
      const g = t.array('groups', [], { label: `U+${hex(cp, 4)} in binary, cut into groups`, capacity: n })
      const out = t.array('bytes', [], { label: 'UTF-8 bytes (hex)', capacity: n })
      t.step('start', `${show} has the Unicode code point U+${hex(cp, 4)}, which is ${cp}. In binary: ${cp.toString(2)}.`, { codePoint: `U+${hex(cp, 4)}`, decimal: cp })
      groups.forEach((x) => g.push(x))
      const range = n === 1 ? 'up to 127 (plain ASCII)' : n === 2 ? 'from 128 to 2047' : n === 3 ? 'from 2048 to 65535' : 'from 65536 up'
      t.step('size', `Code points ${range} take ${n} byte${n === 1 ? '' : 's'} in UTF-8, so the ${plan.bits} bits are cut into ${n} group${n === 1 ? '' : 's'}${n > 1 ? `: ${firstLen} bits for the first byte, 6 for each of the others` : ''}.`, { bytes: n })
      for (let k = 0; k < n; k++) {
        const byte = parseInt(plan.marks[k] + groups[k], 2)
        g.clear()
        g.role(k, 'active')
        out.clear()
        for (let j = 0; j < k; j++) out.role(j, 'done')
        out.push(hex(byte))
        out.role(k, 'new')
        const why = k === 0 ? (n === 1 ? 'a 0 in front means "a one-byte character"' : `${plan.marks[0]} in front means "the first of ${n} bytes"`) : '10 in front means "a following byte"'
        t.step('byte', `Byte ${k + 1}: ${plan.marks[k]} + ${groups[k]} = ${plan.marks[k] + groups[k]} = ${hex(byte)}. The marker ${why}.`, { byte: hex(byte) })
      }
      g.clear()
      out.clear()
      for (let j = 0; j < n; j++) out.role(j, 'done')
      const hexes = out.values().join(' ')
      t.step('done', `${show} is ${hexes} in UTF-8: ${n} byte${n === 1 ? '' : 's'}, one character. C, C++, Go and Rust count bytes (${n}); Python counts code points (1); Java and JavaScript count UTF-16 units (${cp > 0xffff ? 2 : 1}).`, { bytes: n, codePoints: 1, utf16: cp > 0xffff ? 2 : 1 })
    })
  },
}

/* ───────────── Joining in a loop when strings cannot change ───────────── */

export const concatLoop: Algorithm = {
  id: 'pl-text-concat',
  title: 'Adding one character at a time',
  blurb: 'When strings cannot change, s = s + c builds a whole new string and copies the old one into it, every time.',
  legend: { compare: 'copied from the old string', new: 'the new character' },
  inputs: [{ name: 'word', label: 'Text to build (up to 10 characters)', type: 'string', default: 'NEXORA' }],
  random: () => ({ word: pick(['NEXORA', 'STRING', 'BANANA', 'GATE26', 'HELLO']) }),
  code: {
    pseudo: `
s ← ""                          // @start
for each character c
    s ← s + c                   // @copy
better: a builder, then join     // @builder`,
    java: `
String s = "";                  // @start
for (char c : word.toCharArray())
    s = s + c;                  // @copy
// StringBuilder appends in place   @builder`,
    python: `
s = ""                          # @start
for c in word:
    s = s + c                   # @copy
# "".join(parts) copies once      @builder`,
  },
  run: (inp) => {
    const raw = typeof inp.word === 'string' ? inp.word : 'NEXORA'
    const word = [...raw].slice(0, 10).join('') || 'NEXORA'
    const n = [...word].length
    return trace((t) => {
      const s = t.array('s', [], { label: 'The current string s', capacity: n, dense: true })
      let total = 0
      t.step('start', 'Start with the empty string. Each + makes a brand-new string, because the old one cannot grow.', { length: 0, copiedNow: 0, copiedTotal: 0 })
      ;[...word].forEach((c, i) => {
        s.clear()
        s.push(c)
        for (let j = 0; j < i; j++) s.role(j, 'compare')
        s.role(i, 'new')
        total += i + 1
        t.step('copy', `s + '${c}': make a new string of ${i + 1}, copy the ${i} old character${i === 1 ? '' : 's'} into it, then add '${c}'. ${i + 1} characters written this time, ${total} so far.`, { length: i + 1, copiedNow: i + 1, copiedTotal: total })
      })
      s.clear()
      t.step('builder', `Building ${n} characters this way wrote ${total} = 1 + 2 + … + ${n} characters: about n²/2, which is 5,000,050,000 for 100,000 characters. A builder (StringBuilder, a list joined at the end, strings.Builder) writes each character once: ${n}.`, { length: n, copiedTotal: total, withBuilder: n })
    })
  },
}

export const algorithms: Algorithm[] = [charCodes, utf8, concatLoop]
