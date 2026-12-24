/*
  One link, chapter 2: characters on a serial line, the receiver's clock, line
  codes, frames of bytes, HDLC and PPP, codewords and the balls round them, the
  number of check bits, and what a CRC or a checksum catches. Panels
  (../picture.ts) over the rules in ../rules/errors.ts.
*/
import { view, type Control, type Views } from '../../compiler/view.ts'
import { net, type BitsPanel, type Cell, type FormulaPanel, type NetLesson, type PlotPanel, type TablePanel, type Tone, type UnitPanel } from '../picture.ts'
import { TO_SERVER, world, type Name } from '../world.ts'
import { byteStuff, character, checkBits, checksum, closest, crc, flip, isBits, missed, moves, polynomial, waveform, type LineCode } from '../rules/errors.ts'

const tidy = (n: number, d = 2) => String(Number(n.toFixed(d)))
const many = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`
const range = (n: number) => Array.from({ length: n }, (_, i) => i)
const formula = (...lines: [id: string, tex: string, tone?: Tone][]): FormulaPanel => ({ id: 'sum', kind: 'formula', lines: lines.map(([id, tex, tone]) => ({ id, tex, tone })) })
const bitsOf = (text: string, what: string, most: number, least = 1) => {
  const s = text.replace(/\s+/g, '')
  if (!isBits(s)) throw new Error(`${what}: write only 0 and 1.`)
  if (s.length < least || s.length > most) throw new Error(`${what}: use ${least} to ${most} bits.`)
  return s
}
const num = (key: string, label: string, min: number, max: number, value: number, step?: number): Control => ({ kind: 'number', key, label, min, max, value, ...(step ? { step } : {}) }) as Control

/* ---------------------------------------------------- one character, serial */

type Parity = 'none' | 'even' | 'odd'
function serialScene(data: string, parity: Parity, start: number, stop: number, baud: number): NetLesson {
  const c = character(data, { start, parity, stop })
  const n = net('One character on a serial line')
  const parts = ([['start', c.start], ['data', c.data], ['parity', c.parity], ['stop', c.stop]] as const).filter((x) => x[1])
  const total = parts.reduce((s, p) => s + p[1].length, 0)
  const row = (upto: number, now: number): BitsPanel => {
    let from = 0
    const cells: Cell[] = []
    const ranges: NonNullable<BitsPanel['ranges']> = []
    parts.slice(0, upto).forEach(([name, v], i) => {
      ;[...v].forEach((b, k) => cells.push({ id: `${name}${k}`, v: b, tone: i === now ? 'now' : name === 'data' ? 'done' : 'seen' }))
      ranges.push({ id: name, row: 'r', from, to: from + v.length - 1, label: name, side: i % 2 ? 'under' : 'over' })
      from += v.length
    })
    return { id: 'line', kind: 'bits', rows: [{ id: 'r', cells }], ranges }
  }
  const why: Record<string, [string, string]> = {
    start: ['A start bit goes first', 'The resting line is at 1, so a fall to 0 can only mean one thing: a character begins now. The receiver starts its clock at this edge.'],
    data: [`Then ${many(data.length, 'data bit')}`, 'These are the only bits that carry information. All others are the price of sending one character by itself.'],
    parity: [`${parity === 'odd' ? 'Odd' : 'Even'} parity: ${c.parity}`, `The data has ${many([...data].filter((b) => b === '1').length, 'one')}. The parity bit makes the number of 1s ${parity}, so one wrong bit is noticed.`],
    stop: [`${many(stop, 'stop bit')}`, 'The line goes back to 1. That is the rest from which the next start bit can fall.'],
  }
  parts.forEach(([name, v], i) => {
    const so = parts.slice(0, i + 1).map((p) => p[1].length)
    n.step(why[name][0], why[name][1], [row(i + 1, i), formula(['f', `${so.slice(0, -1).join(' + ')}${so.length > 1 ? ' + ' : ''}\\now{${v.length}}${so.length > 1 ? ` = ${so.reduce((a, b) => a + b)}` : ''}\\ \\text{bits}`])])
  })
  const rate = baud / total
  n.step(`${tidy(rate)} characters a second`, `The line carries ${baud} bits a second, and each character uses ${total} of them, not ${data.length}.`, [row(parts.length, -1), formula(['f', String.raw`\dfrac{${baud}}{\now{${total}}} = ${tidy(rate)}\ \text{characters/s}`, 'done'], ['u', String.raw`\text{useful share: } \dfrac{${data.length}}{${total}} = ${tidy((100 * data.length) / total, 1)}\%`])], { result: `${tidy(rate)} per second` })
  return n.done()
}

/* ------------------------------------------------------ the receiver's clock */

/** A level line for a plot, from halves of bit cells. */
function trace(wave: [number, number][], lift = 0, size = 1): [number, number][] {
  return wave.flat().flatMap((v, i): [number, number][] => [[i / 2, lift + v * size], [(i + 1) / 2, lift + v * size]])
}

function clockScene(data: string, drift: number): NetLesson {
  const n = net('A clock that runs a little fast or slow')
  const bits = `0${data}1`
  const step = 1 + drift / 100
  const samples = range(bits.length).map((i) => (i + 0.5) * step)
  const read = samples.map((t) => bits[Math.min(bits.length - 1, Math.floor(t))])
  const wrong = samples.findIndex((t, i) => Math.floor(t) !== i)
  const plot = (upto: number, bad = false): PlotPanel => ({
    id: 'wave', kind: 'plot',
    x: { label: 'bit', min: 0, max: bits.length, ticks: range(bits.length + 1) }, y: { label: 'level', min: 0, max: 1, ticks: [0, 1] },
    lines: [{ id: 'w', points: trace([...bits].map((b) => [Number(b), Number(b)])) }],
    points: samples.slice(0, upto).filter((t) => t <= bits.length).map((t, i) => ({ id: `s${i}`, x: t, y: Number(read[i]), tone: Math.floor(t) !== i ? ('bad' as const) : i === upto - 1 && !bad ? ('now' as const) : ('done' as const) })),
  })
  n.step('The start edge sets the clock', 'Sender and receiver share no clock. The fall from 1 to 0 tells the receiver when the first bit begins. It looks half a bit later, in the middle of the start bit.', [plot(1)])
  n.step('Then once per bit', `From there it looks after every bit time of its own clock. This clock is off by ${Math.abs(drift)}%, so each look comes ${tidy(Math.abs(drift) / 100, 3)} bit ${drift < 0 ? 'earlier' : 'later'} than the one before should allow.`, [plot(Math.ceil(bits.length / 2))])
  n.step(wrong < 0 ? 'At the end it still hits the right bit' : `Bit ${wrong + 1} is read wrongly`, wrong < 0 ? `After ${bits.length} bits the error has grown to ${tidy((Math.abs(drift) / 100) * (bits.length - 0.5))} bit. Less than half a bit is harmless.` : 'The small errors have added up to more than half a bit. The receiver looks into a neighbouring bit.', [plot(bits.length, true)], { result: wrong < 0 ? 'read rightly' : 'read wrongly' })
  n.step('The next start bit repairs it', 'Every character brings a new edge, and the error starts again from 0. That is all start and stop bits do: they keep the receiver in step. They find no errors and carry no data.', [plot(1)])
  return n.done()
}

/* -------------------------------------------------------------- line codes */

export const CODES: Record<Exclude<LineCode, 'thomas'>, { name: string; short: string; rule: string; levels: number }> = {
  nrz: { name: 'NRZ', short: 'NRZ', rule: 'A 1 is high, a 0 is low, for the whole bit. In a long run of equal bits nothing moves, so the receiver’s clock has nothing to hold on to.', levels: 1 },
  nrzi: { name: 'NRZ-I', short: 'NRZ-I', rule: 'A 1 is a change at the start of the bit, a 0 is no change. Runs of 1s are safe now. Runs of 0s are still flat, so 4B/5B breaks them up first.', levels: 1 },
  rz: { name: 'RZ', short: 'RZ', rule: 'Up for a 1, down for a 0, and back to zero in the middle. Every bit has an edge for the clock. The price: two signals for each bit and three levels.', levels: 2 },
  ami: { name: 'AMI', short: 'AMI', rule: 'A 0 is no voltage. The 1s take turns: up, down, up. So the average is zero and the signal passes through transformers. Long runs of 0s are still flat.', levels: 1 },
  manchester: { name: 'Manchester', short: 'Manch.', rule: 'Always a move in the middle: up for a 1, down for a 0 (Ethernet’s way; some books turn it round). The clock is in the signal. The price: twice the baud.', levels: 2 },
  differential: { name: 'Differential Manchester', short: 'Diff.', rule: 'Always a move in the middle, for the clock. The data is at the start of the bit: a move there is a 0, no move is a 1. Swapped wires change nothing.', levels: 2 },
}
type Code = keyof typeof CODES
/** The line rests low, so that the first 1 of NRZ-I and AMI goes up. */
const drawn = (bits: string, code: Code) => waveform(bits, code, code === 'nrzi' || code === 'ami' ? -1 : 1)
/** The level before the first bit, for the codes where a change at its start counts. */
const RESTS: Partial<Record<Code, number>> = { nrzi: -1, ami: 0, differential: 1 }
const line = (bits: string, code: Code, upto: number, lift = 0): [number, number][] => [...(RESTS[code] === undefined ? [] : [[0, lift + RESTS[code]] as [number, number]]), ...trace(drawn(bits, code).slice(0, upto), lift)]
const edges = (bits: string, code: Code) => moves(drawn(bits, code)).length + (RESTS[code] !== undefined && drawn(bits, code)[0][0] !== RESTS[code] ? 1 : 0)
/** Why the line moves, or rests, at this bit. */
function reason(code: Code, bits: string, i: number): string {
  const one = bits[i] === '1'
  const sign = [...bits.slice(0, i + 1)].filter((b) => b === '1').length % 2 ? 'positive' : 'negative'
  const say: Record<Code, string> = {
    nrz: one ? 'A 1 is the high level for the whole bit.' : 'A 0 is the low level for the whole bit.',
    nrzi: one ? 'A 1: the level changes at the start of the bit.' : 'A 0: nothing changes, whatever the level is.',
    rz: one ? 'A 1: up, and back to zero in the middle.' : 'A 0: down, and back to zero in the middle.',
    ami: one ? `A 1 takes the other sign than the 1 before it, so it is ${sign}.` : 'A 0 has no voltage.',
    manchester: one ? 'A 1: from low to high in the middle.' : 'A 0: from high to low in the middle.',
    differential: one ? 'A 1: no edge at the start. The edge in the middle is for the clock.' : 'A 0: an edge at the start, and one more in the middle for the clock.',
  }
  return say[code]
}
/** One code alone is drawn bit by bit. */
function oneCode(n: ReturnType<typeof net>, bits: string, code: Code, heads: BitsPanel): NetLesson {
  const at = (upto: number, now: number): [BitsPanel, PlotPanel] => [
    { ...heads, rows: [{ ...heads.rows[0], cells: heads.rows[0].cells.map((c, i) => ({ ...c, tone: i === now ? ('now' as const) : i < upto ? ('done' as const) : undefined })) }] },
    { id: 'waves', kind: 'plot', x: { label: 'bit', min: 0, max: bits.length, ticks: range(bits.length + 1) }, y: { label: '', min: -1.4, max: 1.4, ticks: [] }, lines: [{ id: code, name: CODES[code].short, points: line(bits, code, upto), tone: 'now' }] },
  ]
  const each = bits.length > 7 ? 2 : 1
  for (let i = 0; i < bits.length; i += each) {
    const last = Math.min(bits.length, i + each) - 1
    n.step(last > i ? `Bits ${i + 1} and ${last + 1}: ${bits.slice(i, last + 1)}` : `Bit ${i + 1}: ${bits[i]}`, last > i && bits[i] !== bits[last] ? `${reason(code, bits, i)} ${reason(code, bits, last)}` : reason(code, bits, last), at(last + 1, last))
  }
  n.step(CODES[code].name, CODES[code].rule, at(bits.length, -1), { result: many(edges(bits, code), 'edge') })
  return n.done()
}

function codesScene(bits: string, codes: Code[]): NetLesson {
  const n = net('The same bits, different signals')
  const lift = (i: number) => (codes.length - 1 - i) * 3
  const heads: BitsPanel = { id: 'bits', kind: 'bits', rows: [{ id: 'b', name: 'bits', cells: [...bits].map((v, i) => ({ id: `b${i}`, v })) }] }
  if (codes.length === 1) return oneCode(n, bits, codes[0], heads)
  const plot = (upto: number, now: number): PlotPanel => ({
    id: 'waves', kind: 'plot',
    x: { label: 'bit', min: 0, max: bits.length, ticks: range(bits.length + 1) }, y: { label: '', min: -1.4, max: lift(0) + 1.4, ticks: [] },
    lines: codes.slice(0, upto).map((c, i) => ({ id: c, name: CODES[c].short, points: line(bits, c, bits.length, lift(i)), tone: i === now ? ('now' as const) : undefined })),
  })
  const table = (upto: number): TablePanel => ({ id: 't', kind: 'table', cols: ['Code', 'Edges', 'Baud'], rows: codes.map((c, i) => ({ id: c, cells: i < upto ? [CODES[c].name, String(edges(bits, c)), CODES[c].levels === 2 ? '2 × bit rate' : 'bit rate'] : [CODES[c].name, '', ''], tone: i === upto - 1 ? ('now' as const) : undefined })) })
  codes.forEach((c, i) => n.step(CODES[c].name, CODES[c].rule, [heads, plot(i + 1, i), table(i + 1)]))
  n.step('Edges cost signals', 'An edge in every bit keeps the clock, but it needs two signals for one bit. The baud counts signals a second, the bit rate counts bits.', [heads, plot(codes.length, -1), table(codes.length)])
  return n.done()
}

/* ----------------------------------------------- codewords for a flat code */

/** All 5-bit words; those with too many 0s in front or behind are struck out. NRZ-I shows a 0 as no change, so runs of 0s must stay short. */
function strikeScene(front: number, back: number): NetLesson {
  const n = net('Which 5-bit words may be used?')
  const words = range(32).map((x) => x.toString(2).padStart(5, '0'))
  const badFront = (w: string) => w.startsWith('0'.repeat(front + 1))
  const badBack = (w: string) => w.endsWith('0'.repeat(back + 1))
  const show = (tone: (w: string) => Tone | undefined): BitsPanel => ({ id: 'w', kind: 'bits', rows: range(8).map((r) => ({ id: `r${r}`, cells: words.slice(r * 4, r * 4 + 4).map((w) => ({ id: w, v: w, tone: tone(w) })) })) })
  const [a, b] = [words.filter(badFront).length, words.filter(badBack).length]
  const both = words.filter((w) => badFront(w) && badBack(w)).length
  const left = 32 - a - b + both
  const kept = words.filter((w) => !badFront(w) && !badBack(w))
  const longest = Math.max(0, ...kept.flatMap((x) => kept.map((y) => Math.max(...(x + y).split('1').map((z) => z.length)))))
  n.step('32 words of 5 bits', 'Only 16 are needed, one for each group of 4 data bits. So the sender can leave out the words that make long runs of 0s.', [show(() => undefined)])
  n.step(`Too many 0s in front: ${many(a, 'word')}`, `At most ${front} may stand in front. With ${front + 1} of the 5 bits fixed, ${4 - front} are free: 2 to the ${4 - front} words.`, [show((w) => (badFront(w) ? 'bad' : undefined))])
  n.step(`Too many 0s behind: ${many(b, 'word')}`, `At most ${back} may stand behind. ${both ? `${many(both, 'word')} of these had been struck out before, so do not count ${both === 1 ? 'it' : 'them'} twice.` : 'None of these had been struck out before.'}`, [show((w) => (badBack(w) ? 'bad' : badFront(w) ? 'gone' : undefined))])
  n.step(`${left} words are left`, `Put any two of them side by side: there are never more than ${longest} zeros in a row. ${left >= 16 ? 'That is enough for the 16 groups.' : 'That is too few for the 16 groups.'}`, [show((w) => (badFront(w) || badBack(w) ? 'gone' : 'done')), formula(['f', `32 - ${a} - ${b} + ${both} = \\now{${left}}`])], { result: `${left} words` })
  return n.done()
}

/* ------------------------------------------------------- frames made of bytes */

const cellsOf = (list: string[], id: string, tone: (x: string, i: number) => Tone | undefined): Cell[] => list.map((v, i) => ({ id: `${id}${i}`, v, tone: tone(v, i) }))
function bytesScene(data: string[]): NetLesson {
  const n = net('Escape what looks like a flag')
  const sent = byteStuff(data, 'F', 'E')
  const extra = sent.length - data.length
  const special = (x: string) => x === 'F' || x === 'E'
  const line = (id: string, name: string, cells: Cell[]) => ({ id, name, cells })
  const framed = ['F', ...data, 'F']
  const full = ['F', ...sent, 'F']
  // Which bytes of the stuffed row were added.
  const added = new Set<number>()
  let k = 1
  for (const b of data) { if (special(b)) added.add(k++); k++ }
  const early = framed.indexOf('F', 1)
  const row1 = line('d', 'data', cellsOf(data, 'd', (x) => (special(x) ? 'now' : undefined)))
  n.step('Some data bytes look special', `The flag F marks both ends of a frame. The data may hold any byte, so also F, and E, the escape byte.`, [{ id: 'l', kind: 'bits', rows: [row1] }])
  n.step(early < framed.length - 1 ? 'Without help the frame ends too early' : 'Here plain flags would do', early < framed.length - 1 ? 'The receiver takes the first F in the data for the end of the frame. The rest is garbage to it.' : 'No data byte is an F. But the sender must be ready for every case.', [{ id: 'l', kind: 'bits', rows: [row1, line('p', 'plain', cellsOf(framed, 'p', (x, i) => (i === early && early < framed.length - 1 ? 'bad' : x === 'F' && (i === 0 || i === framed.length - 1) ? 'done' : i > early ? 'gone' : undefined)))] }])
  n.step(extra ? 'An E before every F and every E' : 'Nothing to escape', extra ? 'The E says: the next byte is data, whatever it looks like. An E in the data needs one too, or it would swallow the byte behind it.' : 'The data goes out as it is, between two flags.', [{ id: 'l', kind: 'bits', rows: [row1, line('p', 'sent', cellsOf(full, 's', (_, i) => (added.has(i) ? 'now' : i === 0 || i === full.length - 1 ? 'done' : undefined)))] }])
  n.step('The receiver takes the E away', `It drops each E and keeps the byte behind it without a look. ${many(extra, 'byte')} were added to ${data.length}. At worst every byte is special and the data doubles.`, [{ id: 'l', kind: 'bits', rows: [row1, line('p', 'read', cellsOf(full, 's', (_, i) => (added.has(i) ? 'gone' : i === 0 || i === full.length - 1 ? 'gone' : 'done')))] }], { result: `${data.length} + ${extra} bytes` })
  return n.done()
}

function countScene(sizes: number[], broken: number, says: number): NetLesson {
  const n = net('A length in front of each frame')
  const stream: { v: string; head: boolean; frame: number }[] = sizes.flatMap((s, f) => range(s).map((i) => ({ v: i ? String.fromCharCode(97 + ((sizes.slice(0, f).reduce((a, b) => a + b - 1, 0) + i - 1) % 26)) : String(s), head: i === 0, frame: f })))
  const cuts = (values: string[]) => {
    const out: [number, number][] = []
    for (let at = 0; at < values.length; ) {
      const len = Number(values[at])
      if (!(len > 0)) { out.push([at, values.length - 1]); break }
      out.push([at, Math.min(values.length - 1, at + len - 1)])
      at += len
    }
    return out
  }
  const good = stream.map((x) => x.v)
  const place = sizes.slice(0, broken).reduce((a, b) => a + b, 0)
  const bad = good.map((v, i) => (i === place ? String(says) : v))
  const show = (values: string[], ranges: [number, number][], tone: (i: number) => Tone | undefined): BitsPanel => ({ id: 'l', kind: 'bits', rows: [{ id: 'r', cells: values.map((v, i) => ({ id: `c${i}`, v, tone: tone(i) })) }], ranges: ranges.map(([from, to], i) => ({ id: `f${i}`, row: 'r', from, to, label: `frame ${i + 1}`, side: i % 2 ? 'under' : 'over' })) })
  n.step('The first byte is the length', 'It counts itself. The receiver reads it, takes that many bytes, and the next byte must be the next length.', [show(good, cuts(good), (i) => (stream[i].head ? 'seen' : undefined))])
  n.step(`One length is damaged: ${sizes[broken]} becomes ${says}`, 'A single wrong bit can do this. Nothing else in the stream has changed.', [show(bad, cuts(good), (i) => (i === place ? 'bad' : stream[i].head ? 'seen' : undefined))])
  const cut = cuts(bad)
  n.step('Every later frame is cut wrongly', 'The receiver now takes data bytes for lengths. It cannot find its way back, because nothing in the stream marks a beginning. That is why real links use flags.', [show(bad, cut.slice(0, 5), (i) => (i >= place && !cut.every(([a]) => a !== i) ? 'bad' : i < place ? 'done' : undefined))])
  return n.done()
}

function linksScene(): NetLesson {
  const n = net('HDLC and PPP, field over field')
  const seg = (x: [string, string, string, number][], now?: string): UnitPanel['rows'][number]['segs'] => x.map(([id, name, note, size]) => ({ id, layer: id === 'da' ? 'network' : 'link', name, note, size, tone: id === now ? 'now' : undefined }))
  const h: [string, string, string, number][] = [['f1', 'Flag', '1 B', 1], ['ad', 'Addr', '1 B', 1], ['co', 'Ctrl', '1 B', 1], ['da', 'Data', 'any', 3], ['fc', 'FCS', '2 B', 1.4], ['f2', 'Flag', '1 B', 1]]
  const p: [string, string, string, number][] = [['f1', 'Flag', '1 B', 1], ['ad', 'FF', '1 B', 1], ['co', '03', '1 B', 1], ['pr', 'Proto', '2 B', 1.4], ['da', 'Data', '≤ 1500 B', 2.6], ['fc', 'FCS', '2 B', 1.4], ['f2', 'Flag', '1 B', 1]]
  const u = (rows: UnitPanel['rows']): UnitPanel => ({ id: 'u', kind: 'unit', rows })
  const H = (now?: string) => ({ id: 'h', name: 'HDLC', segs: seg(h, now) })
  const kinds = (now?: string): TablePanel => ({ id: 't', kind: 'table', cols: ['Starts', 'Kind', 'Does'], rows: [['i', '0', 'I', 'data'], ['s', '10', 'S', 'ACK, reject'], ['u', '11', 'U', 'set up, end']].map(([id, ...cells]) => ({ id, cells, tone: id === now ? ('now' as const) : undefined })) })
  const P = (now?: string) => ({ id: 'p', name: 'PPP', segs: seg(p, now) })
  n.step('HDLC: flags at both ends', 'Both flags are 01111110. HDLC works on bits, so it keeps the flag out of the data with bit stuffing.', [u([H('f1')]), kinds()])
  n.step('One control field, three kinds of frame', 'Its first bits say which kind this is. I-frames carry data and two numbers, N(S) and N(R): a sliding window with the ACK riding along.', [u([H('co')]), kinds('i')])
  n.step('FCS: a CRC at the end', 'It covers address, control and data. A frame with a wrong CRC is thrown away. HDLC may ask for it again with an S-frame.', [u([H('fc')]), kinds('s')])
  const same: TablePanel = { id: 't', kind: 'table', cols: ['', 'HDLC', 'PPP'], rows: [{ id: 'i', cells: ['stuffs', 'bits', 'bytes'] }, { id: 's', cells: ['repeats lost', 'yes', 'no'] }, { id: 'u', cells: ['names the cargo', 'no', 'yes'], tone: 'now' }] }
  n.step('PPP adds one field', 'Address and control never change here: FF and 03. New is the protocol field. It says what the data is: 0021 is IPv4, C021 is LCP, which sets the link up.', [u([H(), P('pr')]), same])
  n.step('PPP stuffs bytes and repeats nothing', 'It puts 7D before a special byte and flips one bit of it: 7E goes out as 7D 5E. A damaged frame is dropped, and a higher layer must care.', [u([H(), P('f1')]), { ...same, rows: same.rows.map((r) => ({ ...r, tone: r.id === 's' ? ('now' as const) : undefined })) }])
  return n.done()
}

/* -------------------------------------------------- codewords and the balls */

function ballsScene(words: string[]): NetLesson {
  if (new Set(words.map((w) => w.length)).size !== 1) throw new Error('All codewords need the same length.')
  if (new Set(words).size !== words.length || words.length < 2) throw new Error('Give at least two different codewords.')
  const { d, pair } = closest(words)
  const [a, b] = pair
  const n = net('How much room is between two codewords?')
  const places = [...a].flatMap((x, i) => (x === b[i] ? [] : [i]))
  const walk = range(d + 1).map((k) => flip(a, places.slice(0, k)))
  const t = Math.floor((d - 1) / 2)
  const two = (now?: true): BitsPanel => ({ id: 'w', kind: 'bits', rows: [{ id: 'a', name: 'one', cells: [...a].map((v, i) => ({ id: `a${i}`, v, tone: places.includes(i) && now ? 'now' : undefined })) }, { id: 'b', name: 'other', cells: [...b].map((v, i) => ({ id: `b${i}`, v, tone: places.includes(i) && now ? 'now' : undefined })) }] })
  const road = (tone: (i: number) => Tone | undefined, ranges: BitsPanel['ranges'] = []): BitsPanel => ({ id: 'road', kind: 'bits', title: 'Wrong bits so far', rows: [{ id: 'r', cells: walk.map((_, i) => ({ id: `r${i}`, v: String(i), tone: tone(i) })) }], ranges })
  const ends = (i: number): Tone | undefined => (i === 0 || i === d ? 'done' : undefined)
  const pairs = (words.length * (words.length - 1)) / 2
  n.step(`The closest pair is ${d} apart`, `Of ${many(pairs, 'pair')} this one differs in the fewest places. The smallest distance is the distance d of the code, because errors take the shortest way.`, [two(true), road(ends)])
  n.step(`${many(d, 'wrong bit')} lead from one to the other`, `Flip the ${d === 1 ? 'place' : `${d} places`} one by one. At 0 and at ${d} stands a codeword. Between them are words that nobody sends.`, [two(true), road((i) => (i === 0 || i === d ? 'done' : 'seen'))])
  n.step(d > 1 ? `Up to ${many(d - 1, 'error')} are noticed` : 'Not even one error is noticed', d > 1 ? `With at most ${d - 1} the word cannot have reached another codeword, so the receiver sees that it is none. ${d} errors can end on a codeword and pass.` : 'One wrong bit can already make another codeword.', [two(), road((i) => (i === d ? 'bad' : i === 0 ? 'done' : 'now'), d > 1 ? [{ id: 'det', row: 'r', from: 1, to: d - 1, label: 'noticed', side: 'over' }] : []), formula(['f', String.raw`d \ge t + 1 \ \Rightarrow\ t = d - 1 = ${d - 1}`])])
  n.step(t ? `Up to ${many(t, 'error')} ${t === 1 ? 'is' : 'are'} repaired` : 'None is repaired', t ? `The receiver takes the nearest codeword. That is the right one only while the two groups of near words do not touch${d % 2 === 0 ? ', and the middle word belongs to neither' : ''}.` : `A word with one error is as near to the other codeword as to the right one, so the receiver can only guess.`, [two(), road((i) => (i <= t ? 'done' : i >= d - t ? 'seen' : 'bad'), t ? [{ id: 'l', row: 'r', from: 0, to: t, label: 'near one', side: 'over' }, { id: 'r', row: 'r', from: d - t, to: d, label: 'near other', side: 'under' }] : []), formula(['f', String.raw`d \ge 2t + 1 \ \Rightarrow\ t = \left\lfloor \dfrac{d - 1}{2} \right\rfloor = ${t}`])], { result: `d = ${d}` })
  const s = d - t - 1
  if (t && s > t) n.step(`Repair ${t} and still notice ${s}`, `A word with ${s} errors is ${d - s} away from the other codeword. That is more than ${t}, so nobody repairs it to the wrong word: the receiver sees that ${s === t + 1 ? s : `${t + 1} to ${s}`} bits are wrong.`, [two(), road((i) => (i <= t ? 'done' : i <= s ? 'now' : 'seen'), [{ id: 'l', row: 'r', from: 0, to: t, label: 'repair', side: 'over' }, { id: 'det', row: 'r', from: t + 1, to: s, label: 'notice', side: 'under' }]), formula(['f', String.raw`d \ge t + s + 1 = ${t} + ${s} + 1`])], { result: `d = ${d}` })
  return n.done()
}

/* ------------------------------------------------------ how many check bits */

function checkBitsScene(m: number): NetLesson {
  const r = checkBits(m)
  const n = net('Name every place with check bits')
  const show = (k: number): BitsPanel => {
    const size = 2 ** k
    const need = m + k + 1
    const perRow = 8
    return { id: 'n', kind: 'bits', title: `${2 ** k} answers`, rows: range(Math.ceil(size / perRow)).map((q) => ({ id: `q${q}`, cells: range(Math.min(perRow, size - q * perRow)).map((i) => { const x = q * perRow + i; return { id: `x${x}`, v: x === 0 ? 'ok' : x < need ? String(x) : '–', tone: x === 0 ? 'done' as const : x < need ? 'seen' as const : 'gone' as const } }) })) }
  }
  const from = Math.max(1, r - 2)
  n.step('Each check says yes or no', 'All checks together give one answer. With r checks there are 2ʳ different answers.', [show(from), formula(['f', String.raw`\now{2^r}\ \text{answers}`])])
  for (let k = from; k <= r; k++) {
    const need = m + k + 1
    n.step(`r = ${k}: ${2 ** k} answers, ${need} needed`, `One answer must mean “no error”. Each of the ${m} + ${k} places needs one of its own, the check bits too. ${2 ** k >= need ? (2 ** k === need ? 'It fits exactly.' : `${2 ** k - need} are left over.`) : `${need - 2 ** k} are missing.`}`, [show(k), formula(['f', String.raw`2^{${k}} = ${2 ** k} ${2 ** k >= need ? String.raw`\ge` : '<'} ${m} + ${k} + 1 = ${need}`, 2 ** k >= need ? 'done' : 'bad'])])
  }
  n.step(`${many(m, 'data bit')} need ${many(r, 'check bit')}`, `Try r = 1, 2, 3 … and stop at the first that fits. The check bits count as places too: forgetting them is the usual mistake.`, [show(r), formula(['f', String.raw`\now{2^r \ge m + r + 1}`])], { result: `r = ${r}` })
  return n.done()
}

/* ----------------------------------------------- what the checks do not see */

function catchScene(g: string): NetLesson {
  const n = net('Which errors slip through?')
  const len = 10
  const x = missed(g, len)
  const r = g.length - 1
  const even = [...g].filter((b) => b === '1').length % 2 === 0
  const rows: [string, { all: number; missed: number }][] = []
  const table = (now: number): TablePanel => ({ id: 't', kind: 'table', cols: ['Errors', 'Patterns', 'Missed'], rows: rows.map(([a, v], i) => ({ id: `r${i}`, cells: [a, String(v.all), String(v.missed)], tone: i === now ? 'now' : v.missed ? 'bad' : 'done' })) })
  const add = (name: string, v: { all: number; missed: number }, title: string, why: string, tex: string) => { rows.push([name, v]); n.step(title, why, [table(rows.length - 1), formula(['f', tex])]) }
  const P = polynomial(g)
  add('1 bit', x.one, x.one.missed ? 'Single errors pass' : 'A single error never passes', `All patterns in a frame of ${len} bits were divided by G = ${P}. One wrong bit is xⁱ, a single term. ${g.at(-1) === '1' && r ? 'A G with two terms or more never divides it.' : 'This G is a single power of x at heart, so some pass.'}`, String.raw`E = x^i`)
  add('2 bits', x.two, x.two.missed ? 'Two errors can pass' : 'Two errors do not pass here', `Two wrong bits are xⁱ times (xᵏ + 1). They pass when G divides xᵏ + 1, for the distance k between them.`, String.raw`E = x^i\,(x^k + 1)`)
  add('odd number', x.odd, x.odd.missed ? 'Odd numbers can pass' : 'No odd number passes', even ? 'G has an even number of terms, so x + 1 divides it. Then every multiple of G has an even number of terms too, and an odd pattern is none.' : 'G has an odd number of terms, so x + 1 does not divide it. G itself is an odd error pattern that passes.', String.raw`(x + 1) \mid G`)
  add(`burst ≤ ${r}`, x.short, x.short.missed ? 'Short bursts can pass' : `No burst up to ${r} passes`, `A burst runs from the first wrong bit to the last. Up to ${r} bits it is shorter than G, so ${g.at(-1) === '1' ? 'it cannot be a multiple' : 'only a G that ends in 1 is sure to catch it'}.`, String.raw`\text{length} \le r = ${r}`)
  add(`burst ${r + 1}`, x.next, 'As long as G: one passes', `Of all bursts with ${r + 1} bits only G itself slips through. First and last bit are 1, the other ${r - 1} are free: one in ${2 ** (r - 1)}.`, String.raw`\text{missed: } \dfrac{1}{2^{r-1}} = \dfrac{1}{${2 ** (r - 1)}}`)
  return n.done()
}

function checksScene(words: string[], a: number, b: number): NetLesson {
  const n = net('The same error, two checks')
  const val = (w: string[]) => w.map((x) => parseInt(x, 2))
  const G = '10011'
  const hex = (w: string[]) => w.map((x) => parseInt(x, 2).toString(16).toUpperCase())
  const sum = (w: string[]) => checksum(val(w), 8).check.toString(16).toUpperCase().padStart(2, '0')
  const rem = (w: string[]) => crc(w.join(''), G).rest
  const swapped = words.map((w, i) => (i === a ? words[b] : i === b ? words[a] : w))
  const burst = words.map((w, i) => (i === 0 ? flip(w, [3]) : w))
  const row = (id: string, name: string, w: string[], tone?: Tone) => ({ id, cells: [name, hex(w).join(' '), sum(w), rem(w)], tone })
  const table = (rows: TablePanel['rows']): TablePanel => ({ id: 't', kind: 'table', cols: ['', 'Words', 'Sum', 'CRC'], rows })
  n.step('Protect the same words twice', 'Once with an 8-bit Internet checksum, once with a CRC. Both values travel along with the data.', [table([row('s', 'sent', words, 'now')])])
  n.step('One bit flips: both notice', 'Neither value fits the data any more.', [table([row('s', 'sent', words, 'done'), row('b', '1 bit', burst, 'now')])])
  n.step('Two words change places', 'A sum does not depend on the order, so the checksum stays the same. In a division every bit has its place, so the CRC changes.', [table([row('s', 'sent', words, 'done'), row('b', '1 bit', burst), row('w', 'swapped', swapped, 'now')])], { result: `checksum ${sum(words) === sum(swapped) ? 'blind' : 'sees it'}, CRC ${rem(words) === rem(swapped) ? 'blind' : 'sees it'}` })
  n.step('So who uses which?', 'A network card divides in hardware as the bits pass, so frames carry a CRC. IP, UDP and TCP are worked out by software, and a sum is quick there.', [{ id: 't', kind: 'table', cols: ['', 'Unit', 'Sum', 'CRC'], rows: [{ id: 's', cells: ['Ethernet', 'frame', '', '32 bits'], tone: 'now' }, { id: 'b', cells: ['IPv4', 'header', '16 bits', ''] }, { id: 'w', cells: ['TCP, UDP', 'segment', '16 bits', ''] }] }])
  return n.done()
}

/** One segment from host to host: which check is made anew where. */
function hopsScene(): NetLesson {
  const n = net('Who works out which check, and how often?')
  const made = { crc: 1, ip: 1, tcp: 1 }
  const table = (now: boolean): TablePanel => ({ id: 't', kind: 'table', cols: ['Check', 'Covers', 'Made'], rows: ([['crc', 'CRC', 'frame'], ['ip', 'IPv4', 'IP header'], ['tcp', 'TCP', 'segment']] as const).map(([id, name, covers]) => ({ id, cells: [name, covers, `${made[id]} ×`], tone: now && id !== 'tcp' ? ('seen' as const) : undefined })) })
  const map = (at: Name) => world({ only: TO_SERVER, packets: [{ id: 'p', at, name: 'frame', tone: 'now' }] })
  n.step('The laptop makes all three', 'TCP adds up its segment, IP its header, and the network card divides the whole frame.', [map('laptop'), table(false)])
  n.step('The switch changes nothing', 'It checks the CRC and passes the same frame on. Nothing in it is new, so nothing is worked out again.', [map('switch'), table(false)])
  for (const [r, name] of [['home', 'The home router'], ['r1', 'R1'], ['r2', 'R2']] as [Name, string][]) {
    made.crc++
    made.ip++
    n.step(`${name} makes two anew`, `It lowers the TTL, so the IPv4 checksum changes. The packet leaves in a new frame, so the CRC is new too. ${r === 'home' ? 'With address translation (NAT) it would have to correct the TCP checksum as well.' : 'The segment inside is not touched.'}`, [map(r), table(true)])
  }
  n.step('The server tests all three', 'Only the TCP checksum has come the whole way. It is the one that can notice damage done inside a router.', [map('server'), table(false)], { result: `${made.crc}, ${made.ip}, ${made.tcp}` })
  return n.done()
}

/* ------------------------------------------------------------------- views */

export const views: Views = {
  serial: view<{ data: string; parity: Parity; start: number; stop: number; baud: number }>({
    controls: (d) => [
      { kind: 'text', key: 'data', label: 'Data bits', tries: [d.data], max: 9 },
      { kind: 'choice', key: 'parity', label: 'Parity', options: [['none', 'none'], ['even', 'even'], ['odd', 'odd']], value: d.parity },
      num('start', 'Start bits', 1, 2, d.start), num('stop', 'Stop bits', 1, 2, d.stop), num('baud', 'Baud', 300, 9600, d.baud, 300),
    ],
    make: (_, i) => serialScene(bitsOf(i.data, 'Data', 8, 5), i.parity as Parity, Number(i.start), Number(i.stop), Number(i.baud)),
  }),
  clock: view<{ data: string; drift: number }>({
    controls: (d) => [num('drift', 'Receiver’s clock, % off', -8, 8, d.drift)],
    make: (d, i) => clockScene(d.data, Number(i.drift)),
  }),
  codes: view<{ bits: string[]; codes: Code[] }>({
    controls: (d) => [{ kind: 'text', key: 'bits', label: 'Your own bits', tries: d.bits, max: 10 }],
    make: (d, i) => codesScene(bitsOf(i.bits, 'Your bits', 10), d.codes),
  }),
  strike: view<{ front: number; back: number }>({
    controls: (d) => [num('front', 'Zeros allowed in front', 0, 3, d.front), num('back', 'Zeros allowed behind', 0, 3, d.back)],
    make: (_, i) => strikeScene(Number(i.front), Number(i.back)),
  }),
  bytes: view<{ tries: string[] }>({
    controls: (d) => [{ kind: 'text', key: 'data', label: 'Data bytes', tries: d.tries, max: 16 }],
    make: (_, i) => {
      const data = i.data.toUpperCase().match(/[A-Z]/g) ?? []
      if (!data.length || data.length > 5) throw new Error('Use 1 to 5 letters. F is the flag and E is the escape byte.')
      return bytesScene(data)
    },
  }),
  count: view<{ sizes: number[]; broken: number; says: number }>({
    controls: (d) => [num('says', 'Damaged length', 1, 7, d.says)],
    make: (d, i) => countScene(d.sizes, d.broken, Number(i.says)),
  }),
  links: view<object>({ make: linksScene }),
  balls: view<{ codes: { name: string; words: string[] }[] }>({
    controls: (d) => [{ kind: 'lines', key: 'words', label: 'Codewords, one per line', tries: d.codes.map((c) => ({ name: c.name, lines: c.words })), max: 90 }],
    make: (_, i) => ballsScene(i.words.split('\n').map((w) => w.trim()).filter(Boolean).map((w) => bitsOf(w, 'A codeword', 8))),
  }),
  checkBits: view<{ data: number }>({
    controls: (d) => [num('m', 'Data bits', 1, 26, d.data)],
    make: (_, i) => checkBitsScene(Number(i.m)),
  }),
  catches: view<{ generators: string[] }>({
    controls: (d) => [{ kind: 'text', key: 'g', label: 'Generator', tries: d.generators, max: 6 }],
    make: (_, i) => {
      const g = bitsOf(i.g, 'Generator', 6, 3)
      if (g[0] !== '1' || g.at(-1) !== '1') throw new Error('A useful generator starts and ends with a 1.')
      return catchScene(g)
    },
  }),
  hops: view<object>({ make: hopsScene }),
  checks: view<{ words: string[] }>({ make: (d) => checksScene(d.words, 0, 1) }),
}
