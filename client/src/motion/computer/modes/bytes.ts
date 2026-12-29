/* Bits that are tested, bytes that are laid into memory, instructions that get addresses. The numbers come from ../rules/modes.ts. */
import { view } from '../../compiler/view.ts'
import type { BitsPanel, Tone } from '../../network/picture.ts'
import { formula, plural } from '../formats/common.ts'
import { computer, type BoardPanel, type Drawing, type MemoryPanel } from '../picture.ts'
import { bytesOf, maskOf, numberOf, type Mask } from '../rules/modes.ts'

const BITS = 8
interface Test { value: string; pos: number; how: Mask; ways?: Mask[] }
const WAY: Record<Mask, string> = { one: '1 << pos', ones: 'all ones >> pos', pos: 'pos itself', low: '0xF' }
const bin = (v: number) => v.toString(2).padStart(BITS, '0')

export const mask = view<Test>({
  controls: (d) => [
    { kind: 'text', key: 'value', label: 'Register, 8 bits', tries: [d.value, '11111111', '00000001'].filter((v, i, a) => a.indexOf(v) === i), max: BITS },
    { kind: 'number', key: 'pos', label: 'Bit to test', min: 0, max: BITS - 1, value: d.pos },
    ...((d.ways ?? []).length > 1 ? [{ kind: 'choice' as const, key: 'how', label: 'Mask', options: d.ways!.map((w): [string, string] => [w, WAY[w]]), value: d.how }] : []),
  ],
  make: (d, input) => {
    if (!/^[01]{1,8}$/.test(input.value)) throw new Error('Write up to eight bits, 0 or 1.')
    const v = parseInt(input.value, 2)
    const pos = Number(input.pos)
    const how = (input.how ?? d.how) as Mask
    const m = maskOf(how, pos, BITS)
    const both = v & m
    const want = (v >> pos) & 1
    const c = computer('Testing one bit')
    const row = (id: string, name: string, n: number, tone: (bit: number) => Tone | undefined, rule = false): BitsPanel['rows'][number] => ({ id, name, rule, cells: [...bin(n)].map((x, i) => ({ v: x, tone: tone(BITS - 1 - i) })) })
    const show = (n: number): BitsPanel => ({
      id: 'bits', kind: 'bits', heads: Array.from({ length: BITS }, (_, i) => String(BITS - 1 - i)),
      rows: [row('reg', 'reg', v, (b) => (b === pos ? 'now' : undefined)), ...(n > 0 ? [row('mask', 'mask', m, (b) => ((m >> b) & 1 ? (n === 1 ? 'now' : 'seen') : undefined))] : []), ...(n > 1 ? [row('temp', 'temp', both, (b) => ((both >> b) & 1 ? 'done' : 'gone'), true)] : [])],
    })
    c.step(`Is bit ${pos} of the register 1?`, 'Bits are counted from the right, and the first one is bit 0. A jump can only ask whether a whole register is 0, so the other seven bits must go away first.', [show(0)])
    c.step(`The mask: ${WAY[how]}`, { one: `A single 1, moved ${pos} place${pos === 1 ? '' : 's'} to the left. It stands exactly over the bit we ask for.`, ones: `All ones, moved ${pos} to the right. Ones are left at every place from 0 to ${BITS - 1 - pos}.`, pos: `The number ${pos} written in bits. It is a place, not a mask, so its ones stand at places that have nothing to do with the question.`, low: 'Ones at the places 0 to 3, whatever bit was asked for.' }[how], [show(1)])
    c.step(`AND leaves ${both ? 'something' : 'nothing'}`, 'AND keeps a bit where the mask has a 1, and writes 0 everywhere else.', [show(2)], { result: `temp = ${both}` })
    const right = how === 'one'
    const ok = Number(both !== 0) === want
    c.step(both ? 'Not zero: jump' : 'Zero: no jump', right ? `This is right for every register: temp is not zero exactly when bit ${pos} is 1.` : ok ? `Right this time, but by luck. The mask also looks at ${how === 'pos' && !m ? 'nothing at all' : 'other bits, or misses the one we want'}. Try another register or another bit.` : `Wrong: bit ${pos} is ${want}. The mask looked at other bits.`, [show(2)], { result: right ? `Bit ${pos} is ${want}` : ok ? 'Right by luck' : 'Wrong answer' })
    return c.done()
  },
})

interface Order { value: string; bytes: number; order: 'big' | 'little'; start: number; other?: boolean }
/** The bytes of a word fall into their boxes. */
function drops(n: number, order: 'big' | 'little'): Drawing {
  const w = 5.2
  const cols = 23.6
  const left = (cols - n * (w + 0.8)) / 2 + 0.4
  const x = (i: number) => left + i * (w + 0.8)
  return {
    cols, rows: 19,
    parts: [
      ...Array.from({ length: n }, (_, i) => ({ id: `b${i}`, shape: 'box' as const, name: n === 2 ? ['high', 'low'][i] : i === 0 ? 'high' : i === n - 1 ? 'low' : ' ', hue: 'register' as const, at: [x(i), 0.2, w, 4.2] as [number, number, number, number] })),
      ...Array.from({ length: n }, (_, i) => ({ id: `m${i}`, shape: 'box' as const, name: `+${i}`, hue: 'memory' as const, at: [x(i), 14.6, w, 4.2] as [number, number, number, number] })),
    ],
    wires: Array.from({ length: n }, (_, i) => {
      const to = order === 'big' ? i : n - 1 - i
      // Each way turns at a height of its own.
      const y = 6 + i * 2
      return { id: `w${i}`, arrow: 'end' as const, pts: to === i ? [[x(i) + w / 2, 4.4], [x(i) + w / 2, 14.6]] : [[x(i) + w / 2, 4.4], [x(i) + w / 2, y], [x(to) + w / 2 + 0.7, y], [x(to) + w / 2 + 0.7, 14.6]] } as Drawing['wires'][number]
    }),
  }
}
export const endian = view<Order>({
  controls: (d) => [
    { kind: 'choice', key: 'order', label: 'Stored', options: [['big', 'big end first'], ['little', 'little end first']], value: d.order },
    { kind: 'text', key: 'value', label: `Number, ${d.bytes} bytes in hex`, tries: [d.value], max: d.bytes * 2 },
  ],
  make: (d, input) => {
    if (!new RegExp(`^[0-9A-Fa-f]{1,${d.bytes * 2}}$`).test(input.value)) throw new Error(`Write at most ${d.bytes * 2} hexadecimal digits, such as ${d.value}.`)
    const order = input.order as 'big' | 'little'
    const v = parseInt(input.value, 16)
    const hex = (b: number) => b.toString(16).toUpperCase().padStart(2, '0')
    const word = bytesOf(v, d.bytes, 'big').map(hex)
    const mem = bytesOf(v, d.bytes, order)
    const n = d.bytes
    const wide = drops(n, order)
    const c = computer('One word, byte by byte')
    const board = (done: number, now: number, all = false): BoardPanel => ({
      id: 'drop', kind: 'board', wide,
      values: { ...Object.fromEntries(word.map((b, i) => [`b${i}`, b])), ...Object.fromEntries(mem.map((b, i) => [`m${i}`, i < done ? hex(b) : ''])) },
      tones: all ? {} : { ...(now < n ? { [`b${order === 'big' ? now : n - 1 - now}`]: 'seen' as Tone, [`m${now}`]: 'now' as Tone, [`w${order === 'big' ? now : n - 1 - now}`]: 'now' as Tone } : {}) },
      tokens: now < n ? [{ id: `t${now}`, name: hex(mem[now]), via: [`w${order === 'big' ? now : n - 1 - now}`] }] : [],
    })
    c.step(`${word.join(' ')} is ${v}`, `Two hexadecimal digits are one byte. The first byte counts most, so it is the high one. Each box of memory takes one byte, and the boxes here begin at address ${d.start}.`, [board(0, n)])
    for (let i = 0; i < n; i++) c.step(`${hex(mem[i])} goes to ${d.start + i}`, i ? 'The next address gets the next byte, in the same direction.' : order === 'big' ? 'Big end first: the byte that counts most gets the lowest address. It is how we write numbers on paper.' : 'Little end first: the byte that counts least gets the lowest address.', [board(i + 1, i)])
    const wrong = numberOf(mem, order === 'big' ? 'little' : 'big')
    const digits = wrong.toString(16).toUpperCase().padStart(n * 2, '0')
    c.step('A machine of the other kind reads it', `It takes the same bytes from the same addresses, but believes that ${d.start} holds the ${order === 'big' ? 'low' : 'high'} byte. Nothing in memory says which order was meant.`, [board(n, n, true), formula(...(n === 2 ? [String.raw`\text{written: } 256 \times ${parseInt(word[0], 16)} + ${parseInt(word[1], 16)} = ${v}`, String.raw`\text{read: } 256 \times ${parseInt(word[1], 16)} + ${parseInt(word[0], 16)} = \now{${wrong}}`] : [String.raw`\text{read: } \now{\mathtt{${digits}}}`]))], { result: v === wrong ? 'The same number from both ends' : `${wrong} instead of ${v}` })
    return c.done()
  },
})

interface Laid { code: { t: string; words: number }[]; start: number; bytes: number; by: 'byte' | 'word'; ask?: number }
export const layout = view<Laid>({
  controls: (d) => [
    { kind: 'choice', key: 'by', label: 'An address names a', options: [['byte', 'byte'], ['word', 'word']], value: d.by },
    { kind: 'number', key: 'start', label: 'Loaded at', min: 0, max: 2000, step: 100, value: d.start },
    { kind: 'choice', key: 'bytes', label: 'A word has', options: [['2', '2 bytes'], ['4', '4 bytes']], value: String(d.bytes) },
  ],
  make: (d, input) => {
    const start = Number(input.start)
    const size = input.by === 'byte' ? Number(input.bytes) : 1
    const words = d.code.flatMap((x, i) => Array.from({ length: x.words }, (_, k) => ({ i, k, t: k ? '…' : x.t })))
    const first = d.code.map((_, i) => words.findIndex((w) => w.i === i))
    const addr = (w: number) => start + w * size
    const c = computer('Where does each instruction stand?')
    const mem = (now: number, pc: number): MemoryPanel => ({
      id: 'm', kind: 'memory',
      cells: [...words.map((w, n) => ({ addr: String(addr(n)), v: w.i <= now ? w.t : '', tone: (w.i === now ? 'now' : w.i < now ? 'seen' : undefined) as Tone | undefined })), { addr: String(addr(words.length)), v: '' }],
      pointers: [{ id: 'pc', name: 'PC', at: String(addr(pc)), tone: 'done' }],
    })
    c.step(`The program begins at ${start}`, size === 1 ? 'Every address names a whole word. So one row is one address, and the addresses go up in ones.' : `Every address names one byte, and a word has ${size} of them. So the next word stands ${size} addresses further.`, [mem(-1, 0)])
    d.code.forEach((x, i) => {
      const [a, z] = [first[i], first[i] + x.words]
      c.step(`${x.t}: ${addr(a)}`, `It is ${plural(x.words, 'word')} long${size > 1 ? `, that is ${x.words * size} bytes` : ''}. After its fetch PC holds ${addr(z)}, where the next instruction begins.`, [mem(i, z)], { result: `${addr(a)} + ${x.words * size} = ${addr(z)}` })
    })
    const ask = d.ask ?? d.code.length - 1
    c.step(`While ${d.code[ask].t} runs, PC holds ${addr(first[ask] + d.code[ask].words)}`, 'An interrupt at this moment saves exactly this address: the place where the program goes on afterwards.', [mem(d.code.length - 1, first[ask] + d.code[ask].words)], { result: `Saved address: ${addr(first[ask] + d.code[ask].words)}` })
    return c.done()
  },
})
