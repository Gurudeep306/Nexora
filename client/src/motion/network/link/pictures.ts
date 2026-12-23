/*
  One link, zoomed in to the bits: stuffing, distance, parity, checksum, CRC and
  the Hamming code. Each picture is a View of the compiler figures' shell
  (docs/ui/compiler-figures.md): it takes what the reader set and returns the
  steps, written with the recorder. Every number comes from rules/errors.ts.
*/
import type { Lesson } from '../../model.ts'
import { motion } from '../../record.ts'
import { box, paint, plural, tape, unbox } from '../../compiler/lexer/stage.ts'
import { view, type Control, type Views } from '../../compiler/view.ts'
import {
  badLines, checkBits, checksum, crc, distance, divide, flip, hammingCheck, hammingEncode, isBits, lastOut, polynomial, runLimit, stuff, twoWay, unstuff,
} from '../rules/errors.ts'

const bitsOf = (text: string, what: string, most: number, least = 1) => {
  const s = text.replace(/\s+/g, '')
  if (!isBits(s)) throw new Error(`${what}: write only 0 and 1.`)
  if (s.length < least || s.length > most) throw new Error(`${what}: use ${least} to ${most} bits.`)
  return s
}
const placesOf = (text: string, most: number, what = 'bit') => {
  const all = [...new Set((text.match(/\d+/g) ?? []).map(Number))].sort((a, b) => a - b)
  if (/[^\d\s,]/.test(text)) throw new Error('Write places as numbers, such as 3 or 3, 7.')
  for (const p of all) if (p < 1 || p > most) throw new Error(`There is no ${what} ${p}; use 1 to ${most}.`)
  return all
}
const list = (xs: (string | number)[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)

/* ------------------------------------------------------------ bit stuffing */

interface Stuffing { tries: string[]; flags?: string[]; receive?: true }

/** Bits that change nothing are read in one step; the counter stops the picture only where a 0 goes in or comes out. */
function stuffing(input: string, flag: string, receive: boolean): Lesson {
  const limit = runLimit(flag)
  const steps = receive ? unstuff(input, flag) : stuff(input, flag)
  const m = motion({ id: 'link-stuffing', eyebrow: 'Framing', title: receive ? 'Take the extra 0s out' : 'Bit stuffing' })
  const from = tape(m, 'in', input, receive ? 'From the wire' : 'Data')
  const to = tape(m, 'out', '', receive ? 'Data' : 'On the wire')
  const put = (bit: string, tone: 'done' | 'warn' | null) => {
    const id = to.make(bit)
    m.block(id).group = 'char'
    to.s.order!.push(id)
    if (tone) m.mark(id, tone)
  }
  m.set({ '1s in a row': 0 })
  m.step('Count the 1s', receive ? `The sender put a 0 after every ${limit} ones. The receiver counts too, so it knows which 0s are extra.` : `The flag ${flag} has ${limit + 1} ones in a row. If the data never shows ${limit + 1}, nobody can mistake it for the flag.`)
  let start = 0
  steps.forEach((s, i) => {
    const last = i === steps.length - 1
    if (s.does === 'copy' && !last) return
    m.calm(false)
    unbox(from, 'read')
    const [a, b] = [start, i + 1]
    start = b
    if (s.does === 'drop') {
      for (const bit of input.slice(a, i)) put(bit, null)
      from.mark(i, 'warn')
      box(from, 'read', a, b, 'active')
      m.set({ '1s in a row': 0 })
      m.step(`Drop the 0 at bit ${i + 1}`, `${limit} ones came just before it, so the sender put this 0 in. It is not data. The count starts again.`)
      return
    }
    for (const bit of input.slice(a, b)) put(bit, null)
    box(from, 'read', a, b, 'active')
    m.set({ '1s in a row': s.run })
    if (s.does === 'stuff') {
      put('0', 'warn')
      const next = input[i + 1]
      m.step(`${limit} ones: put in a 0`, `Bit ${i + 1} is the ${limit}th 1 in a row. A 0 goes in at once, ${next === '0' ? 'even though the next bit is a 0 anyway: the receiver cannot know that' : 'before the next bit is even looked at'}.`)
    } else m.step('Copy the rest', `No more than ${s.run} of the last bits are 1s in a row. Nothing has to change.`)
  })
  m.calm(false)
  unbox(from, 'read')
  const changed = steps.filter((s) => s.does !== 'copy').length
  m.step('Done', receive ? `${plural(changed, 'extra 0')} came out, and the data is what the sender had: ${lastOut(steps)}.` : `${plural(input.length, 'bit')} became ${lastOut(steps).length}: ${plural(changed, 'extra 0')}. Now a flag can stand on both sides.`, { result: lastOut(steps) })
  return m.done()
}

/* ---------------------------------------------------------------- distance */

function distanceSteps(a: string, b: string): Lesson {
  if (a.length !== b.length) throw new Error('Both words need the same number of bits.')
  const m = motion({ id: 'link-distance', eyebrow: 'Hamming distance', title: 'How far apart are two words?' })
  const g = m.grid('g', [[...a], [...b], [...a].map(() => null)], { rowHeads: ['a', 'b', '⊕'] })
  g.s.dense = true
  const differ = [...a].flatMap((x, i) => (x === b[i] ? [] : [i]))
  m.step('Two words', 'Put them one under the other. Only the places where they differ matter.')
  ;[...a].forEach((x, i) => g.set(2, i, x === b[i] ? 0 : 1))
  for (const i of differ) g.mark(0, i, 'focus').mark(1, i, 'focus').mark(2, i, 'active')
  m.step('XOR marks the differences', 'Equal bits give 0, different bits give 1.')
  m.step(`Distance ${distance(a, b)}`, differ.length ? `The XOR has ${plural(differ.length, '1')}. So ${plural(differ.length, 'wrong bit')}, in exactly these places, would turn one word into the other.` : 'There is no 1, so the words are the same.', { result: `d = ${differ.length}` })
  return m.done()
}

/* ---------------------------------------------------------- two-way parity */

function twoWaySteps(rows: string[], wrong: number[]): Lesson {
  const block = twoWay(rows)
  const wide = block[0].length
  const m = motion({ id: 'link-two-way', eyebrow: 'Error detection', title: 'Two-way parity' })
  const heads = block.map((_, r) => (r === block.length - 1 ? 'par.' : `r${r + 1}`))
  const g = m.grid('g', block.map((r, i) => [...r].map((b, c) => (i === block.length - 1 || c === wide - 1 ? null : b))), { rowHeads: heads, colHeads: [...block[0]].map((_, c) => (c === wide - 1 ? 'p' : String(c + 1))) })
  g.s.dense = true
  m.step('The data, in rows', 'One parity bit for the whole block would only say that something is wrong. Rows and columns also say where.')
  block.forEach((r, i) => i < block.length - 1 && g.set(i, wide - 1, r[wide - 1]).mark(i, wide - 1, 'active'))
  m.step('A bit for each row', 'It makes the number of 1s in its row even.')
  m.calm(false)
  ;[...block.at(-1)!].forEach((b, c) => g.set(block.length - 1, c, b).mark(block.length - 1, c, 'active'))
  m.step('A bit for each column', 'The corner bit is even for its row and for its column at the same time.')
  m.calm(false)
  if (!wrong.length) {
    m.step('Nothing was damaged', 'Every row and column is still even: the receiver accepts.', { result: 'accepted' })
    return m.done()
  }
  const at = wrong.map((p) => [Math.floor((p - 1) / wide), (p - 1) % wide])
  const got = block.map((r, i) => flip(r, at.filter((x) => x[0] === i).map((x) => x[1])))
  for (const [r, c] of at) g.set(r, c, got[r][c]).mark(r, c, 'error')
  m.step(`${plural(wrong.length, 'bit')} flipped on the way`, 'The receiver does not see this. It can only count again.')
  m.calm(false)
  const bad = badLines(got)
  bad.rows.forEach((r) => g.region(`row${r}`, r, 0, r, wide - 1, 'warn'))
  bad.cols.forEach((c) => g.region(`col${c}`, 0, c, block.length - 1, c, 'warn'))
  const [R, C] = [bad.rows.length, bad.cols.length]
  if (!R && !C) {
    for (const [r, c] of at) g.mark(r, c, 'error')
    m.step('Nobody notices', `Each row and each column lost and gained in pairs, so all counts are even. ${at.length === 4 ? 'Four errors at the corners of a rectangle do this.' : 'This pattern gets through.'}`, { result: 'missed' })
  } else if (R === 1 && C === 1) {
    g.mark(bad.rows[0], bad.cols[0], wrong.length === 1 ? 'done' : 'error')
    m.step(`Row ${heads[bad.rows[0]]} and column ${bad.cols[0] + 1} are odd`, wrong.length === 1 ? 'They cross at one bit. If only one bit is wrong, it is this one: flip it back.' : 'They cross at one bit, so the receiver “repairs” it. But more than one bit was wrong, and the block is still damaged.', { result: wrong.length === 1 ? 'found and repaired' : 'wrong repair' })
  } else m.step(`${plural(R, 'odd row')}, ${plural(C, 'odd column')}`, `Something is wrong, so the block is refused. At least ${Math.max(R, C)} bits must have flipped: each bad row and each bad column needs one.`, { result: 'noticed' })
  return m.done()
}

/* ---------------------------------------------------------------- checksum */

function checksumSteps(words: number[], bits: 4 | 8 | 16): Lesson {
  const hex = (n: number) => (bits === 4 ? n.toString(2).padStart(4, '0') : n.toString(16).toUpperCase().padStart(bits / 4, '0'))
  const { steps, sum, check } = checksum(words, bits)
  const m = motion({ id: 'link-checksum', eyebrow: 'Error detection', title: 'The Internet checksum' })
  const t = m.table('t', ['Add', 'Carry', 'Sum'], [], { title: 'Sender' })
  t.s.tight = true
  const add = (cells: (string | number)[], tone: 'active' | 'done') => void t.mark(t.add(cells), tone)
  m.step('Add the words', `The data is cut into words of ${bits} bits. They are added with one rule more: a carry that falls out is added again at the other end.`)
  for (const s of steps) {
    m.calm(false)
    add([hex(s.word), s.carry, hex(s.folded)], 'active')
    m.step(s.carry ? 'A carry comes round' : `Add ${hex(s.word)}`, s.carry ? `The sum needs one bit more than fits. That bit is not lost: it is added at the low end, which gives ${hex(s.folded)}.` : `The sum fits: ${hex(s.folded)}.`)
  }
  m.calm(false)
  add(['turned', '', hex(check)], 'done')
  m.step('Turn every bit round', `The checksum is ${hex(check)}, the complement of ${hex(sum)}. It travels with the data.`)
  const all = checksum([...words, check], bits).sum
  m.calm(false)
  add(['all', '', hex(all)], 'done')
  m.step('The receiver adds everything', `A number and its complement make all 1s, so the sum with the checksum is ${hex(all)}. Anything else means damage. Words in another order give the same sum, so that is not noticed.`, { result: hex(check) })
  return m.done()
}

/* --------------------------------------------------------------------- CRC */

const degreeOf = (g: string) => g.length - 1

/** Long division, one XOR at a time. The tape keeps the whole number; the small grid shows the XOR being done. */
function divisionOn(m: ReturnType<typeof motion>, word: string, g: string, title: string, zeros: number) {
  const n = g.length
  const row = tape(m, 'row', word, title)
  if (zeros) paint(row, word.length - zeros, word.length, 'focus')
  const { steps, rest } = divide(word, g)
  let skipped = 0
  const xor = m.grid('xor', [[...g].map(() => null), [...g], [...g].map(() => null)], { title: 'One subtraction', rowHeads: ['bits', 'G', '⊕'] })
  xor.s.dense = true
  return {
    row, rest,
    play: () => {
      for (const s of steps) {
        if (!s.takes) { skipped++; continue }
        m.calm(false)
        unbox(row, 'g')
        ;[...s.left].forEach((b, i) => row.set(s.at + i, b))
        box(row, 'g', s.at, s.at + n, 'active')
        ;[...s.top].forEach((b, i) => xor.set(0, i, b).set(2, i, s.left[i]))
        ;[...g].forEach((b, i) => xor.mark(2, i, b === '1' ? 'active' : null))
        m.step(`Take G away at bit ${s.at + 1}`, `${skipped ? `The first bit left must be a 1, so G moves ${plural(skipped, 'place')} further. ` : ''}${s.top} ⊕ ${g} = ${s.left}. There is no borrow and no carry, only XOR.`)
        skipped = 0
      }
      m.calm(false)
      unbox(row, 'g')
      paint(row, word.length - degreeOf(g), word.length, 'done')
    },
  }
}

function crcSteps(message: string, g: string): Lesson {
  const r = degreeOf(g)
  const m = motion({ id: 'link-crc', eyebrow: 'CRC', title: 'Work out the check bits' })
  const { frame } = crc(message, g)
  const d = divisionOn(m, message + '0'.repeat(r), g, 'Message, then room for the check', r)
  m.step(`Make room: ${plural(r, 'zero')}`, `G = ${g} is ${polynomial(g)}. Its degree is ${r}, one less than its number of bits, so ${plural(r, 'zero')} go behind the message.`)
  d.play()
  m.step(`The remainder is ${d.rest}`, `Nothing is left in front, so G cannot be taken away again. The last ${plural(r, 'bit')} are the remainder, with its leading zeros.`)
  ;[...frame].forEach((b, i) => d.row.set(i, b))
  m.step('Send message and remainder', `The zeros gave the remainder ${d.rest}. With ${d.rest} in their place it cancels itself, so the whole frame divides by G with nothing left.`, { result: frame })
  return m.done()
}

function crcCheckSteps(message: string, g: string, wrong: number[]): Lesson {
  const { frame } = crc(message, g)
  const got = flip(frame, wrong.map((p) => p - 1))
  const m = motion({ id: 'link-crc-check', eyebrow: 'CRC', title: 'The receiver divides again' })
  const d = divisionOn(m, got, g, 'What arrives', 0)
  for (const p of wrong) d.row.mark(p - 1, 'error')
  m.step(wrong.length ? `${plural(wrong.length, 'bit')} flipped on the way` : 'The frame arrives whole', `${frame} was sent${wrong.length ? `; bit ${list(wrong)} changed` : ''}. The receiver knows only G = ${g} and the bits it got. It divides all of them.`)
  d.play()
  const e = [...frame].map((_, i) => (wrong.includes(i + 1) ? '1' : '0')).join('')
  if (d.rest.includes('1')) m.step(`Remainder ${d.rest}: refused`, 'It is not zero, so something changed on the way. The frame is dropped. The remainder does not say what the data was.', { result: 'refused' })
  else if (!wrong.length) m.step('Remainder 0: accepted', 'That is how the sender built it. The receiver cuts the check bits off and hands the message up.', { result: 'accepted' })
  else m.step('Remainder 0, and yet damaged', `The error pattern ${e} is itself a multiple of G. Only then does an error slip through: the frame divides, the pattern divides, so their XOR does too.`, { result: 'missed' })
  return m.done()
}

/* ----------------------------------------------------------------- Hamming */

/** Places 0 to 15 in a square, 4 to a row: each check bit then looks after two whole rows or two whole columns. */
const GROUPS: Record<number, { cols?: number[]; rows?: number[]; say: string }> = {
  1: { cols: [1, 3], say: 'the odd places' },
  2: { cols: [2, 3], say: 'places 2, 3, 6, 7 …' },
  4: { rows: [1, 3], say: 'places 4 to 7 and 12 on' },
  8: { rows: [2, 3], say: 'places 8 and on' },
}
function square(m: ReturnType<typeof motion>, n: number, value: (p: number) => string | null) {
  const rows = Math.floor(n / 4) + 1
  const g = m.grid('g', Array.from({ length: rows }, (_, r) => [0, 1, 2, 3].map((c) => (r * 4 + c >= 1 && r * 4 + c <= n ? value(r * 4 + c) : null))), { title: 'Places, four to a row' })
  for (let p = 1; p <= n; p++) g.corner(p >> 2, p & 3, String(p))
  const light = (check: number) => {
    const { cols, rows: rs } = GROUPS[check]
    cols?.forEach((c, i) => g.region(`k${i}`, 0, c, rows - 1, c, 'active'))
    rs?.filter((r) => r < rows).forEach((r, i) => g.region(`k${i}`, r, 0, r, 3, 'active'))
  }
  const dark = () => ['k0', 'k1'].forEach((id) => g.unregion(id))
  return { g, light, dark, set: (p: number, v: string | null) => g.set(p >> 2, p & 3, v), mark: (p: number, tone: Parameters<typeof m.mark>[1]) => g.mark(p >> 2, p & 3, tone) }
}
const isCheck = (p: number) => (p & (p - 1)) === 0

function hammingSteps(data: string): Lesson {
  const { word, groups } = hammingEncode(data)
  const m = motion({ id: 'link-hamming', eyebrow: 'Hamming code', title: 'Place the check bits' })
  const s = square(m, word.length, (p) => (isCheck(p) ? null : word[p - 1]))
  const r = checkBits(data.length)
  for (const { check } of groups) s.mark(check, 'focus')
  m.step('Data goes round the powers of 2', `${plural(data.length, 'data bit')} and ${plural(r, 'check bit')} make ${plural(word.length, 'place')}. Places ${list(groups.map((x) => x.check))} wait for the check bits; the data fills the others in order.`)
  for (const x of groups) {
    s.dark()
    m.calm(false)
    s.light(x.check)
    const bit = word[x.check - 1]
    const others = x.places.filter((p) => p !== x.check && word[p - 1] === '1')
    s.set(x.check, bit)
    s.mark(x.check, 'active')
    m.step(`Check bit ${x.check} is ${bit}`, `It looks after ${GROUPS[x.check].say}: all whose number has a ${x.check} in it when written as a sum of powers of 2. They hold ${plural(others.length, '1')}, so ${bit} makes it even.`)
  }
  s.dark()
  m.calm(false)
  for (const x of groups) s.mark(x.check, 'done')
  m.step('Every group is even', `From place 1 on, the word is ${word}. A paper may print the highest place first: ${[...word].reverse().join('')}. Read the question for the order.`, { result: word })
  return m.done()
}

function repairSteps(data: string, wrong: number[]): Lesson {
  const { word } = hammingEncode(data)
  const got = flip(word, wrong.map((p) => p - 1))
  const { groups, place } = hammingCheck(got)
  const m = motion({ id: 'link-repair', eyebrow: 'Hamming code', title: 'The failed groups name the place' })
  const s = square(m, word.length, (p) => got[p - 1])
  m.step('A word arrives', 'Every group should hold an even number of 1s. The receiver counts each one again.')
  let sum = 0
  m.set({ place: 0 })
  for (const x of groups) {
    s.dark()
    s.light(x.check)
    const odd = x.ones % 2 === 1
    if (odd) sum += x.check
    m.set({ place: sum })
    m.step(`Group ${x.check}: ${plural(x.ones, '1')}, ${odd ? 'odd' : 'even'}`, odd ? `Something in this group is wrong. Add ${x.check}: the place is now ${sum}.` : `Nothing to add. If a single bit is wrong, it is not in this group.`)
  }
  s.dark()
  if (!place) m.step('The sum is 0', wrong.length ? 'The receiver sees a good word, although bits have changed. Three or more errors can do that.' : 'All groups are even. The word is taken as it is.', { result: 'accepted' })
  else if (place > word.length) m.step(`There is no place ${place}`, 'One wrong bit can never give this number, so more than one bit is wrong. It cannot be repaired.', { result: 'refused' })
  else {
    s.set(place, got[place - 1] === '1' ? '0' : '1')
    s.mark(place, wrong.length === 1 ? 'done' : 'error')
    m.step(`Flip place ${place}`, wrong.length === 1 ? `Only place ${place} belongs to exactly the groups that failed. Flipped back, the word is ${word}.` : `The receiver flips an innocent bit: places ${list(wrong)} were wrong. With distance 3 the code can repair one error or notice two, not both.`, { result: wrong.length === 1 ? `place ${place} repaired` : 'wrong repair' })
  }
  return m.done()
}

/* ------------------------------------------------------------------- views */

const flips = (tries: string[], label = 'Flip these places'): Control => ({ kind: 'text', key: 'wrong', label, tries, max: 16, empty: 'none' })

interface Pair { a: string; b: string }
interface Block { rows: string[]; wrong: string[] }
interface Words { words: string[]; bits?: 4 | 8 | 16 }
interface Crc { messages: string[]; generators: string[]; wrong?: string[] }
interface Ham { data: string[]; wrong?: string[] }

export const views: Views = {
  stuffing: view<Stuffing>({
    controls: (d) => [
      { kind: 'text', key: 'bits', label: 'Your own bits', tries: d.tries, max: 28 },
      ...(d.flags ? [{ kind: 'choice', key: 'flag', label: 'Flag', options: d.flags.map((f) => [f, f] as [string, string]) } as Control] : []),
    ],
    make: (d, i) => stuffing(bitsOf(i.bits, 'Your bits', 24), i.flag ?? '01111110', !!d.receive),
  }),
  distance: view<Pair>({
    controls: (d) => [
      { kind: 'text', key: 'a', label: 'First word', tries: [d.a], max: 7 },
      { kind: 'text', key: 'b', label: 'Second word', tries: [d.b], max: 7 },
    ],
    make: (_, i) => distanceSteps(bitsOf(i.a, 'First word', 6), bitsOf(i.b, 'Second word', 6)),
  }),
  twoWay: view<Block>({
    controls: (d) => [flips(d.wrong, 'Flip these bits (counted row by row)')],
    make: (d, i) => twoWaySteps(d.rows, placesOf(i.wrong, (d.rows.length + 1) * (d.rows[0].length + 1))),
  }),
  checksum: view<Words>({
    controls: (d) => [{ kind: 'text', key: 'words', label: d.bits === 4 ? 'Words of 4 bits' : 'Words in hexadecimal', tries: d.words, max: 40 }],
    make: (d, i) => {
      const bits = d.bits ?? 16
      const words = i.words.trim().split(/[\s,]+/).map((w) => (/^[0-9a-f]+$/i.test(w) ? parseInt(w, bits === 4 ? 2 : 16) : NaN))
      if (words.some((w) => !(w >= 0 && w < 2 ** bits))) throw new Error(bits === 4 ? 'Write words of 4 bits with spaces between them.' : `Write hexadecimal words of at most ${bits / 4} digits.`)
      if (words.length < 2 || words.length > 6) throw new Error('Use 2 to 6 words.')
      return checksumSteps(words, bits)
    },
  }),
  crc: view<Crc>({
    controls: (d) => [
      { kind: 'text', key: 'message', label: 'Message', tries: d.messages, max: 12 },
      { kind: 'text', key: 'g', label: 'Generator', tries: d.generators, max: 6 },
      ...(d.wrong ? [flips(d.wrong)] : []),
    ],
    make: (d, i) => {
      const message = bitsOf(i.message, 'Message', 10)
      const g = bitsOf(i.g, 'Generator', 6, 2)
      if (g[0] !== '1') throw new Error('The generator must start with a 1.')
      return d.wrong ? crcCheckSteps(message, g, placesOf(i.wrong, message.length + g.length - 1)) : crcSteps(message, g)
    },
  }),
  hamming: view<Ham>({
    controls: (d) => [{ kind: 'text', key: 'data', label: 'Data bits', tries: d.data, max: 12 }, ...(d.wrong ? [flips(d.wrong)] : [])],
    make: (d, i) => {
      const data = bitsOf(i.data, 'Data', 11)
      return d.wrong ? repairSteps(data, placesOf(i.wrong, data.length + checkBits(data.length), 'place')) : hammingSteps(data)
    },
  }),
}
