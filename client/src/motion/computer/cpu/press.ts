/* One key press through the whole computer: the wires under the keys, the way to memory, the letter as dots, the place of a dot. */
import { view } from '../../compiler/view.ts'
import type { BitsPanel, Panel } from '../../network/picture.ts'
import { computer, type BoardPart, type BoardWire, type Drawing } from '../picture.ts'
import { KNOWN, rowsOf } from '../rules/font.ts'

const now = 'now' as const

/** The number a keyboard sends for a letter or a digit: 4 for A, 5 for B … (the USB list of keys). */
export const keyNumber = (ch: string) => (/[a-z]/i.test(ch) ? ch.toUpperCase().charCodeAt(0) - 65 + 4 : ch === '0' ? 39 : 29 + Number(ch))

/* ------------------------------------------------------ wires under the keys */

const [KX, KY, DY] = [8.4, 6.4, 5]
function keyboard(rows: string[]): Drawing {
  const parts: BoardPart[] = []
  const wires: BoardWire[] = []
  const n = rows[0].length
  // A keypad of three columns stands in a folded example.
  const DX = n > 3 ? 6 : 5
  for (let c = 0; c < n; c++) {
    wires.push({ id: `c${c}`, pts: [[KX + c * DX - 0.8, 3.8], [KX + c * DX - 0.8, KY + rows.length * DY - 1]] })
    parts.push({ id: `C${c}`, shape: 'lamp', at: [KX + c * DX - 2.2, 1, 2.8, 2.8] }, { id: `M${c}`, shape: 'text', name: String(c + 1), at: [KX + c * DX + 0.8, 1.4, 1.4, 2] })
  }
  rows.forEach((row, r) => {
    const y = KY + r * DY + 3.7
    wires.push({ id: `r${r}`, pts: [[KX + n * DX - 1.6, y], [4.4, y]] })
    parts.push({ id: `R${r}`, shape: 'lamp', at: [1.6, y - 1.4, 2.8, 2.8] }, { id: `N${r}`, shape: 'text', name: 'ABCDEF'[r], at: [0, y - 1, 1.4, 2] })
    ;[...row].forEach((ch, c) => parts.push({ id: `k${ch}`, shape: 'box', name: ch, hue: 'io', at: [KX + c * DX, KY + r * DY, 3.8, 3] }))
  })
  return { cols: KX + n * DX - 1, rows: KY + rows.length * DY + 0.4, parts, wires }
}
export const keys = view<{ rows: string[]; key: string }>({
  controls: (d) => [{ kind: 'tap', key: 'key', label: 'Key', options: d.rows.flatMap((r) => [...r]), value: d.key }],
  make: (d, input) => {
    const key = input.key ?? d.key
    const row = d.rows.findIndex((r) => r.includes(key))
    const col = d.rows[row].indexOf(key)
    const wide = keyboard(d.rows)
    const taps = Object.fromEntries(d.rows.flatMap((r) => [...r]).map((k) => [`k${k}`, { set: { key: 'key', value: k }, label: `Press ${k}` }]))
    const c = computer('Which key is down?')
    const show = (at: number): Panel[] => {
      const bits: Record<string, 0 | 1> = {}
      const values: Record<string, string> = {}
      d.rows[0].split('').forEach((_, i) => { bits[`c${i}`] = i === at ? 1 : 0; values[`C${i}`] = i === at ? '1' : '0' })
      d.rows.forEach((_, r) => { const v = r === row && at === col ? 1 : 0; bits[`r${r}`] = v; values[`R${r}`] = String(v) })
      return [{ id: 'k', kind: 'board', wide, bits, values, tones: { [`k${key}`]: now }, taps }]
    }
    c.step(`${key} is held down`, `Under each key two wires cross: one runs down, one runs across. The key presses them together. Nothing in it knows that it is called ${key}.`, show(-1))
    for (let i = 0; i <= col; i++)
      c.step(`Column ${i + 1} gets a 1`, i < col ? 'All rows stay 0. So no key of this column is down.' : `Row ${'ABCDEF'[row]} answers with 1: only at this crossing can the 1 have passed over.`, show(i), i === col ? { result: `Column ${i + 1}, row ${'ABCDEF'[row]}: the keyboard sends the number ${keyNumber(key)}` } : {})
    return c.done()
  },
})

/* ------------------------------------------------------ the whole way */

const PLACES = { program: 12, handler: 40, text: 200, font: 600, pixels: 4000 }
const PARTS: (Omit<BoardPart, 'at'> & { wide: BoardPart['at']; narrow: BoardPart['at'] })[] = [
  { id: 'cpu', shape: 'group', name: 'Processor', wide: [19, 0.2, 18, 15.4], narrow: [0.2, 9, 31.6, 10.2] },
  { id: 'mem', shape: 'group', name: 'Memory', hue: 'memory', wide: [44, 0.2, 17.8, 23.4], narrow: [0.2, 23.4, 31.6, 13] },
  { id: 'key', shape: 'box', name: 'Keyboard', hue: 'io', wide: [0.2, 2.2, 12.6, 5], narrow: [0.2, 0.2, 15, 4.6] },
  { id: 'pc', shape: 'reg', name: 'PC', hue: 'register', wide: [20.4, 3, 15.2, 3], narrow: [1, 11.6, 14.6, 3] },
  { id: 'old', shape: 'reg', name: 'old PC', hue: 'register', wide: [20.4, 7, 15.2, 3], narrow: [16.4, 11.6, 14.6, 3] },
  { id: 'r1', shape: 'reg', name: 'R1', hue: 'register', wide: [20.4, 11, 15.2, 3], narrow: [1, 15.2, 14.6, 3] },
  ...['program', 'handler', 'letters', 'text', 'font', 'pixels'].map((id, i) => ({ id, shape: 'reg' as const, name: id, hue: 'memory' as const, wide: [45, 2.8 + i * 3.4, 15.8, 3] as BoardPart['at'], narrow: [1 + Math.floor(i / 3) * 15.4, 25.8 + (i % 3) * 3.4, 14.6, 3] as BoardPart['at'] })),
  { id: 'scr', shape: 'box', name: 'Screen', hue: 'io', wide: [19, 18.6, 18, 5], narrow: [0.2, 41, 15, 4.6] },
]
const WIRES: { id: string; arrow: 'end' | 'both'; bus?: boolean; name?: string; wide: BoardWire['pts']; narrow: BoardWire['pts']; w?: [number, number]; n?: [number, number] }[] = [
  { id: 'call', arrow: 'end', name: 'call', wide: [[12.8, 3.4], [19, 3.4]], narrow: [[3, 4.8], [3, 9]], w: [15.9, 1.8], n: [5.6, 7] },
  { id: 'num', arrow: 'end', name: 'number', wide: [[12.8, 6], [19, 6]], narrow: [[10, 4.8], [10, 9]], w: [15.9, 7.6], n: [13.8, 7] },
  { id: 'bus', arrow: 'both', bus: true, wide: [[37, 8.5], [44, 8.5]], narrow: [[16, 19.2], [16, 23.4]] },
  { id: 'dots', arrow: 'end', bus: true, wide: [[44, 21.2], [37, 21.2]], narrow: [[8, 36.4], [8, 41]] },
]
const draw = (kind: 'wide' | 'narrow'): Drawing => ({
  cols: kind === 'wide' ? 62 : 32, rows: kind === 'wide' ? 24 : 46,
  parts: PARTS.map(({ wide, narrow, ...p }) => ({ ...p, at: kind === 'wide' ? wide : narrow })),
  wires: WIRES.map(({ wide, narrow, w, n, ...x }) => ({ ...x, pts: kind === 'wide' ? wide : narrow, nameAt: kind === 'wide' ? w : n })),
})
const [WIDE, NARROW] = [draw('wide'), draw('narrow')]

const dots = (ch: string, upTo: number, o: { id?: string; title?: string; names?: (y: number) => string; ink?: boolean } = {}): BitsPanel => ({
  id: o.id ?? 'dots', kind: 'bits', title: o.title,
  rows: rowsOf(ch).map((b, y) => ({ id: `y${y}`, name: o.names?.(y), cells: [...b.toString(2).padStart(8, '0')].map((v) => ({ v: y < upTo && !o.ink ? v : '', tone: y < upTo && v === '1' ? now : undefined })) })),
})
const one = (s: string | undefined, first: string) => {
  const ch = (s ?? first).trim()
  if (!KNOWN.includes(ch)) throw new Error('Type one letter from A to Z, small or large, or a digit.')
  return ch
}
export const press = view<{ tries: string[] }>({
  controls: (d) => [{ kind: 'text', key: 'ch', label: 'Your key', tries: d.tries, max: 1 }],
  make: (d, input) => {
    const ch = one(input.ch, d.tries[0])
    const [sent, code] = [keyNumber(ch), ch.charCodeAt(0)]
    const c = computer('One key press')
    const v: Record<string, string> = { program: `at ${PLACES.program}`, handler: `at ${PLACES.handler}`, text: '', font: 'all letters', letters: 'a list', pixels: '', pc: String(PLACES.program), old: '', r1: '7', key: '', scr: '' }
    let lit = 0
    const go = (title: string, why: string, set: Record<string, string>, tones: Record<string, 'now' | 'seen' | 'done'>, token?: [name: string, wire: string], result?: string) => {
      Object.assign(v, set)
      c.step(title, why, [
        { id: 'b', kind: 'board', wide: WIDE, narrow: NARROW, values: { ...v }, tones, tokens: token ? [{ id: `t${title}`, name: token[0], via: [token[1]] }] : [] },
        dots(ch, lit, { title: 'on the screen', ink: true }),
      ], { result })
    }
    go(`The keyboard finds key ${sent}`, `It has scanned its wires and knows the place of the key. That is number ${sent} in the list of keys. Which letter is printed on it, it does not know.`, { key: `key ${sent}` }, { key: now })
    go('The keyboard calls', `The processor is busy with your program at ${PLACES.program}. A signal on one wire asks it to look up. This is an interrupt.`, {}, { key: 'seen', pc: now }, ['!', 'call'])
    go('The processor puts its work aside', `PC goes to a safe place, so that the way back is not lost. Then PC gets ${PLACES.handler}, the start of a small program for the keyboard: the handler.`, { old: String(PLACES.program), pc: String(PLACES.handler) }, { old: 'done', pc: now })
    go('The handler fetches the number', `A LOAD from the address of the keyboard. For the processor the keyboard is only one more box. R1 held something else, so the handler has saved that first.`, { r1: String(sent) }, { r1: now }, [String(sent), 'num'])
    go(`A list turns ${sent} into ${code}`, `${code} is the agreed number of “${ch}”${/[A-Z]/.test(ch) ? ', because Shift is down too' : ''}. With another list the same key would be another letter. That is how you change the language of a keyboard.`, { r1: String(code), letters: `${sent} → ${code}` }, { letters: now, r1: 'seen' }, [String(code), '-bus'])
    go(`${code} goes into the text`, 'A STORE. Your text is nothing but a row of such numbers.', { text: String(code) }, { text: now }, [String(code), 'bus'])
    go('Back to work', `PC gets ${PLACES.program} again, and R1 its old value. Your program goes on as if nothing had happened.`, { pc: String(PLACES.program), old: '', r1: '7' }, { pc: now })
    go(`The font is asked for ${code}`, `Your program must draw the text anew. For each letter the font holds eight bytes. Those of ${code} begin at ${PLACES.font} + ${code} · 8 = ${PLACES.font + code * 8}.`, { font: `at ${PLACES.font + code * 8}` }, { font: now }, ['8 bytes', '-bus'])
    go('The dots go into the picture memory', 'A part of memory holds the whole picture, dot by dot. Eight bytes are copied to the right place in it.', { pixels: '8 bytes' }, { pixels: now, font: 'seen' }, ['8 bytes', 'bus'])
    lit = 8
    go(`“${ch}” appears`, 'The screen reads the picture memory over and over, often 60 times a second. At its next turn the new dots are there.', { scr: `“${ch}”` }, { scr: now }, ['dots', 'dots'], `Key ${sent}, letter ${code}, eight bytes, and at last “${ch}”`)
    return c.done()
  },
})

/* ------------------------------------------------------ from a number to dots */

export const glyph = view<{ tries: string[]; base: number }>({
  controls: (d) => [{ kind: 'text', key: 'ch', label: 'Your letter', tries: d.tries, max: 1 }],
  make: (d, input) => {
    const ch = one(input.ch, d.tries[0])
    const code = ch.charCodeAt(0)
    const at = d.base + code * 8
    const bytes = rowsOf(ch)
    const c = computer('A letter made of dots')
    const names = (y: number) => String(at + y)
    const y = bytes.findIndex((b) => b)
    const show = (upTo: number, ink = false) => [dots(ch, upTo, { names, ink })]
    c.step(`“${ch}” is ${code}`, `Every letter takes 8 bytes. The font begins at ${d.base} with number 0, so ${code} begins at ${d.base} + ${code} · 8 = ${at}.`, show(0))
    c.step(`Byte ${at + y} is ${bytes[y]}`, `${bytes[y]} in bits is ${bytes[y].toString(2).padStart(8, '0')}. Each 1 is a dot, each 0 stays empty. This is one row of the letter.`, show(y + 1))
    c.step('Four rows are there', 'Can you already see which letter it will be?', show(4))
    c.step('All eight bytes', 'The numbers are finished. Now look at them from a little further away.', show(8))
    c.step('Only the dots', 'The screen shows no numbers, only light and dark. The rest is done by your eyes.', show(8, true), { result: `64 dots in 8 bytes are “${ch}”` })
    return c.done()
  },
})

/* ------------------------------------------------------ where a dot stands */

export const pixel = view<{ w: number; h: number; x: number; y: number; bytes?: number }>({
  controls: (d) => [
    { kind: 'number', key: 'x', label: 'column x', min: 0, max: d.w - 1, value: d.x },
    { kind: 'number', key: 'y', label: 'row y', min: 0, max: d.h - 1, value: d.y },
  ],
  make: (d, input) => {
    const [x, y, b] = [Number(input.x ?? d.x), Number(input.y ?? d.y), d.bytes ?? 1]
    const c = computer('Where does a dot stand?')
    const show = (k: number): Panel[] => [{
      id: 'g', kind: 'bits', heads: Array.from({ length: d.w }, (_, i) => String(i)),
      rows: Array.from({ length: d.h }, (_, r) => ({ id: `r${r}`, name: String(r), cells: Array.from({ length: d.w }, (_, i) => ({ v: String((r * d.w + i) * b), tone: k > 1 && r === y && i === x ? now : (k > 0 && r < y) || (k > 1 && r === y && i < x) ? ('seen' as const) : undefined })) })),
    }]
    const unit = b === 1 ? '' : ` Each dot takes ${b} bytes.`
    c.step(`A picture of ${d.w} by ${d.h} dots`, `Memory has no rows, only one long line of boxes. So the rows of the picture stand behind each other.${unit}`, show(0))
    c.step(`${y} whole ${y === 1 ? 'row' : 'rows'} before it`, `Rows are counted from 0. So ${y} · ${d.w} = ${y * d.w} dots come first.`, show(1))
    c.step(`${x} more in its own row`, `${y * d.w} + ${x} = ${y * d.w + x} dots stand before it.`, show(2), { result: b === 1 ? `address = ${y} · ${d.w} + ${x} = ${y * d.w + x}` : `address = (${y} · ${d.w} + ${x}) · ${b} = ${(y * d.w + x) * b}` })
    return c.done()
  },
})
