/*
  The first acts of the big scene of one link: a letter is packed into a frame at
  R1, and unpacked at R2, once whole and once damaged. The same letter, generator
  and flag run through both. Panels (../picture.ts) over ../rules/errors.ts.
*/
import { view, type Views } from '../../compiler/view.ts'
import { net, type BitRow, type BitsPanel, type FormulaPanel, type MapPacket, type MapPanel, type NetLesson, type Tone } from '../picture.ts'
import { crc, divide, flip, lastOut, stuff, unstuff } from '../rules/errors.ts'
import { LINKS, world } from '../world.ts'

const FLAG = '01111110'
const G = '1011'
const R = G.length - 1
const LINK = LINKS.find((l) => l.a === 'r1' && l.b === 'r2')!

const map = (packets: MapPacket[] = [], notes: { r1?: string; r2?: string } = {}): MapPanel => world({ only: ['r1', 'r2'], packets, notes, links: { 'r1>r2': { label: `${LINK.mbps} Mbps · ${LINK.ms} ms` } } })
const sum = (tex: string, tone?: Tone): FormulaPanel => ({ id: 'sum', kind: 'formula', lines: [{ id: 'f', tex, tone }] })
const bitsPanel = (rows: BitRow[], ranges: BitsPanel['ranges'] = []): BitsPanel => ({ id: 'bits', kind: 'bits', rows, ranges, wrap: 16 })
/** Bits that keep their name `id0`, `id1` … from step to step, so they move and do not jump. */
const cells = (bits: string, id: string, tone?: (i: number) => Tone | undefined) => [...bits].map((v, i) => ({ id: `${id}${i}`, v, tone: tone?.(i) }))

/** The one printable character of a try, and its eight bits. */
function letterOf(text: string) {
  const c = text.trim()
  const code = c.charCodeAt(0)
  if (c.length !== 1 || code > 126 || code < 33) throw new Error('Type one letter, digit or sign.')
  return { c, bits: code.toString(2).padStart(8, '0') }
}
function framed(bits: string) {
  const check = crc(bits, G).rest
  const body = bits + check
  const wire = lastOut(stuff(body, FLAG))
  return { check, body, wire, added: addedTo(wire) }
}
/** Which places of the wire hold a 0 that was put in. */
const addedTo = (wire: string) => new Set(unstuff(wire, FLAG).flatMap((s, k) => (s.does === 'drop' ? [k] : [])))
const addedIn = (body: string) => [...addedTo(lastOut(stuff(body, FLAG)))].join()

/**
 * Bits that may turn round while the added 0s stay the ones they were. (Elsewhere the damage
 * also breaks the stuffing: true, but another story.) `one`: a single data bit. `hidden`: the
 * smallest multiple of the generator, which the division cannot see.
 */
function damaged(body: string, how: string): number[] {
  const last = 2 ** body.length
  const errors = how === 'one' ? Array.from({ length: 8 }, (_, i) => 1 << (i + R)) : Array.from({ length: last - 1 }, (_, e) => e + 1).filter((e) => !divide(e.toString(2).padStart(body.length, '0'), G).rest.includes('1'))
  const places = (e: number) => [...e.toString(2).padStart(body.length, '0')].flatMap((b, i) => (b === '1' ? [i] : []))
  const fits = errors.map(places).filter((x) => addedIn(flip(body, x)) === addedIn(body))
  if (!fits.length) throw new Error('In this letter the damage would break the added 0s as well. Try another one.')
  return fits.reduce((a, b) => (b.length < a.length ? b : a))
}

function packScene(text: string): NetLesson {
  const { c, bits } = letterOf(text)
  const f = framed(bits)
  const n = net('A letter becomes a frame')
  const extra = f.added.size
  // The stuffed bits get names of their own; the others keep the ones they had.
  let at = 0
  const wire = [...f.wire].map((v, k) => (f.added.has(k) ? { id: `s${k}`, v, tone: 'now' as Tone } : { id: `b${at++}`, v, tone: 'done' as Tone }))
  const calm = wire.map((x) => ({ ...x, tone: 'done' as Tone }))
  n.step(`“${c}” is eight bits`, 'R1 has to hand one letter to R2. On the link there are only 0s and 1s. How does R2 know where they begin, and whether they are right?', [map([{ id: 'f', at: 'r1', name: c, tone: 'now' }]), bitsPanel([{ id: 'r', cells: cells(bits, 'b') }]), sum(String.raw`\text{8 data bits}`)])
  n.step('Add three check bits', `R1 divides by ${G} and appends the remainder ${f.check}. Now the whole word leaves the remainder 0.`, [map([{ id: 'f', at: 'r1', name: c, tone: 'now' }]), bitsPanel([{ id: 'r', cells: cells(f.body, 'b', (i) => (i < 8 ? 'done' : 'now')) }], [{ id: 'crc', row: 'r', from: 8, to: 10, label: 'CRC', side: 'under', tone: 'now' }]), sum(String.raw`\mathtt{${bits}000} \bmod \mathtt{${G}} = \now{\mathtt{${f.check}}}`)])
  n.step(extra ? 'A 0 after five 1s' : 'No five 1s in a row', extra ? `The flag has six 1s in a row, so the data must never have them. R1 puts in ${extra === 1 ? 'one 0' : `${extra} zeros`}, and R2 will take ${extra === 1 ? 'it' : 'them'} out.` : 'The flag has six 1s in a row. This word never comes near it, so nothing is put in.', [map([{ id: 'f', at: 'r1', name: c, tone: 'now' }]), bitsPanel([{ id: 'r', cells: wire }]), sum(String.raw`11 + ${extra} = ${11 + extra}\ \text{bits}`)])
  const whole = [...cells(FLAG, 'x', () => 'now'), ...calm, ...cells(FLAG, 'y', () => 'now')]
  const total = whole.length
  n.step('A flag at each end', `${FLAG} marks both ends. ${total} bits for one letter of 8: short frames are expensive.`, [map([{ id: 'f', at: 'r1', name: 'frame', tone: 'now' }]), bitsPanel([{ id: 'r', cells: whole }], [{ id: 'a', row: 'r', from: 0, to: 7, label: 'flag', side: 'over' }, { id: 'z', row: 'r', from: total - 8, to: total - 1, label: 'flag', side: 'under' }]), sum(String.raw`8 + ${f.wire.length} + 8 = ${total}\ \text{bits}`)])
  const tt = total / (LINK.mbps * 1000)
  n.step('Out on the link', `At ${LINK.mbps} Mbps the ${total} bits are out after ${Number((tt * 1000).toFixed(1))} µs, but the way to R2 takes ${LINK.ms} ms. Real frames are longer: from the third act on they have 10,000 bits and take 5 ms.`, [map([{ id: 'f', at: ['r1', 'r2', 0.5], name: 'frame', tone: 'now' }]), bitsPanel([{ id: 'r', cells: whole.map((x) => ({ ...x, tone: 'done' as Tone })) }]), sum(String.raw`T_t = \dfrac{L}{R} = \dfrac{${total}}{${LINK.mbps} \times 10^6}\ \text{s}`)], { result: `${total} bits` })
  return n.done()
}

function unpackScene(text: string, damage: string): NetLesson {
  const { c, bits } = letterOf(text)
  const f = framed(bits)
  const n = net('Whole or damaged?')
  const bad = damage === 'none' ? [] : damaged(f.body, damage)
  const got = flip(f.body, bad)
  const rest = divide(got, G).rest
  const passes = !rest.includes('1')
  const wire = lastOut(stuff(got, FLAG))
  const out = addedTo(wire)
  const letter = String.fromCharCode(parseInt(got.slice(0, 8), 2))
  const shown = letter > ' ' && letter <= '~' ? `“${letter}”` : 'a wrong character'
  let at = 0
  const row = [...wire].map((v, k) => (out.has(k) ? { id: `s${k}`, v, tone: 'gone' as Tone } : { id: `b${at}`, v, tone: bad.includes(at++) ? ('bad' as Tone) : undefined }))
  n.step(bad.length ? 'Noise on the way' : 'The frame arrives', bad.length ? `${bad.length === 1 ? 'One bit has' : `${bad.length} bits have`} turned round. R2 does not know this. It has cut the bits out between the two flags.` : 'R2 has cut the bits out between the two flags. Can it trust them?', [map([{ id: 'f', at: bad.length ? ['r1', 'r2', 0.6] : 'r2', name: 'frame', tone: bad.length ? 'bad' : 'now' }]), bitsPanel([{ id: 'r', cells: row.map((x) => (x.tone === 'gone' ? { ...x, tone: undefined } : x)) }]), sum(String.raw`\text{${wire.length} bits between the flags}`)])
  n.step(out.size ? 'Take the extra 0s out' : 'Nothing to take out', out.size ? 'After five 1s a 0 is not data. R2 drops it without a look at the rest.' : 'There are no five 1s in a row, so every bit is a bit of the frame.', [map([{ id: 'f', at: 'r2', name: 'frame', tone: 'now' }]), bitsPanel([{ id: 'r', cells: row }]), sum(String.raw`${wire.length} - ${out.size} = 11\ \text{bits}`)])
  const word = cells(got, 'b', (i) => (bad.includes(i) ? 'bad' : i < 8 ? 'done' : 'seen'))
  n.step(passes ? 'Remainder 0' : `Remainder ${rest}`, passes ? (bad.length ? 'The wrong bits are a multiple of the generator, so the division comes out even. This is the error a CRC cannot see.' : 'The whole word divides by the generator, so R2 takes the frame.') : 'A frame that divides leaves 000. This one does not, so at least one bit is wrong.', [map([{ id: 'f', at: 'r2', name: 'frame', tone: passes && !bad.length ? 'done' : 'bad' }]), bitsPanel([{ id: 'r', cells: word }], [{ id: 'crc', row: 'r', from: 8, to: 10, label: 'CRC', side: 'under' }]), sum(String.raw`\mathtt{${got}} \bmod \mathtt{${G}} = \now{\mathtt{${rest.padStart(R, '0')}}}`, passes ? undefined : 'bad')])
  if (passes) n.step(bad.length ? `R2 hands up ${shown}` : `R2 hands up “${c}”`, bad.length ? `R1 sent “${c}”. Nobody notices. Longer generators make this rare: one long burst in 65,536 for a remainder of 16 bits.` : 'The check bits go, eight data bits stay. R2 answers with an ACK, a short frame that says: it is here.', [map([{ id: 'k', at: ['r2', 'r1', 0.5], name: 'ACK', tone: bad.length ? 'bad' : 'now' }]), bitsPanel([{ id: 'r', cells: word.slice(0, 8) }]), sum(String.raw`\mathtt{${got.slice(0, 8)}} \to \text{one letter}`, bad.length ? 'bad' : 'done')], { result: bad.length ? 'not noticed' : 'delivered' })
  else n.step('R2 drops it and says nothing', 'It cannot even trust the address in a damaged frame, so whom should it tell? R1 has to find out by itself. How, is the next act.', [map([], { r2: 'dropped' }), bitsPanel([{ id: 'r', cells: word.map((x) => ({ ...x, tone: 'gone' as Tone })) }]), sum(String.raw`\text{no ACK}`, 'bad')], { result: 'dropped' })
  return n.done()
}

const letters = (d: { letters: string[] }) => ({ kind: 'text' as const, key: 'c', label: 'Letter', tries: d.letters, max: 1 })
export const views: Views = {
  pack: view<{ letters: string[] }>({ controls: (d) => [letters(d)], make: (_, i) => packScene(i.c) }),
  unpack: view<{ letters: string[]; damage: string }>({
    controls: (d) => [letters(d), { kind: 'choice', key: 'e', label: 'Damage', options: [['none', 'none'], ['one', 'one bit'], ['hidden', 'hidden']], value: d.damage }],
    make: (_, i) => unpackScene(i.c, i.e),
  }),
}
