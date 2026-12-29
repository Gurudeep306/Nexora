/* A small memory: the address opens one box; read shows its word, write puts another one in. And how much n address wires can hold. */
import { view } from '../../compiler/view.ts'
import type { Panel } from '../../network/picture.ts'
import { computer, type BoardPanel, type Drawing, type Tone } from '../picture.ts'

type B = 0 | 1
const ROW = 3.5
const COL = [16.4, 19.8, 23.2, 26.6]
const RAM: Drawing = {
  cols: 32.4, rows: 31.4,
  parts: [
    { id: 'in', shape: 'text', at: [8, 1.6, 7.6, 2.8], name: 'word in' }, { id: 'on', shape: 'text', at: [16.4, 27.6, 13, 2], name: 'word out' },
    ...COL.map((x, j) => ({ id: `d${3 - j}`, shape: 'switch' as const, at: [x, 1.6, 2.8, 2.8] as [number, number, number, number] })),
    ...COL.map((x, j) => ({ id: `q${3 - j}`, shape: 'lamp' as const, at: [x, 24.6, 2.8, 2.8] as [number, number, number, number] })),
    { id: 'A1', shape: 'switch', at: [2.4, 9.8, 2.8, 2.8], name: 'A1' }, { id: 'A0', shape: 'switch', at: [2.4, 16.8, 2.8, 2.8], name: 'A0' },
    { id: 'dec', shape: 'box', at: [6.8, 8, 4.6, 13.6], name: 'opens', short: 'opens', hue: 'control' },
    { id: 'mem', shape: 'group', at: [12.8, 7.4, 17.8, 15] },
    ...[0, 1, 2, 3].map((k) => ({ id: `m${k}`, shape: 'reg' as const, at: [13.6, 8.2 + k * ROW, 16.2, 3] as [number, number, number, number], name: `box ${k}`, hue: 'memory' as const })),
    { id: 'write', shape: 'switch', at: [5.2, 24.6, 2.8, 2.8], name: 'write' }, { id: 'tick', shape: 'box', at: [1.2, 28.4, 6.8, 2.8], name: 'tick', hue: 'control' },
  ],
  wires: [
    ...COL.map((x, j) => ({ id: `wd${3 - j}`, pts: [[x + 1.4, 4.4], [x + 1.4, 7.4]] as [number, number][] })),
    ...COL.map((x, j) => ({ id: `wq${3 - j}`, pts: [[x + 1.4, 22.4], [x + 1.4, 24.6]] as [number, number][] })),
    { id: 'a1', pts: [[5.2, 11.2], [6.8, 11.2]] }, { id: 'a0', pts: [[5.2, 18.2], [6.8, 18.2]] },
    ...[0, 1, 2, 3].map((k) => ({ id: `l${k}`, pts: [[11.4, 9.7 + k * ROW], [13.6, 9.7 + k * ROW]] as [number, number][] })),
    { id: 'w', pts: [[8, 26], [13.4, 26], [13.4, 22.4]] }, { id: 't', pts: [[8, 29.8], [15, 29.8], [15, 22.4]] },
  ],
}
const bin = (v: number, n = 4) => v.toString(2).padStart(n, '0')

/** The words after one tick. */
export const stored = (mem: number[], addr: number, write: boolean, word: number) => mem.map((v, k) => (write && k === addr ? word : v))

export const ram = view<{ mem: number[]; addr: string; word: string; write: '0' | '1' }>({
  controls: (v) => [
    ...['A1', 'A0'].map((key, j) => ({ kind: 'tap' as const, key, label: `Address wire ${key}`, options: ['0', '1'], value: v.addr[j] })),
    ...[...v.word].map((b, j) => ({ kind: 'tap' as const, key: `d${3 - j}`, label: `Word in, place ${2 ** (3 - j)}`, options: ['0', '1'], value: b })),
    { kind: 'tap', key: 'write', label: 'write', options: ['0', '1'], value: v.write }, { kind: 'tap', key: 'mem', label: 'what the boxes hold', options: [v.mem.join(','), '15,15,15,15'], value: v.mem.join(',') },
  ],
  problems: (v) => (v.mem.length === 4 && v.mem.every((x) => x >= 0 && x < 16) && /^[01]{2}$/.test(v.addr) && /^[01]{4}$/.test(v.word) ? [] : ['four words from 0 to 15, an address of 2 bits and a word of 4']),
  make: (v, input) => {
    const mem = (input.mem ?? v.mem.join(',')).split(',').map(Number)
    const a = [input.A1 ?? v.addr[0], input.A0 ?? v.addr[1]]
    const at = parseInt(a.join(''), 2)
    const word = [3, 2, 1, 0].map((i) => input[`d${i}`] ?? v.word[3 - i]).join('')
    const write = (input.write ?? v.write) === '1'
    const after = stored(mem, at, write, parseInt(word, 2))
    const flip = (key: string, val: string, label: string) => ({ set: { key, value: val === '1' ? '0' : '1' }, label: `${label} is ${val}. Tap to change it.` })
    const taps: BoardPanel['taps'] = {
      A1: flip('A1', a[0], 'A1'), A0: flip('A0', a[1], 'A0'), write: flip('write', write ? '1' : '0', 'write'),
      ...Object.fromEntries([3, 2, 1, 0].map((i) => [`d${i}`, flip(`d${i}`, word[3 - i], `The bit worth ${2 ** i}`)])),
      tick: { set: { key: 'mem', value: after.join(',') }, label: 'Let the clock tick once' },
    }
    const c = computer('Four boxes')
    const board = (m: number[], o: { line?: boolean; out?: boolean; tick?: boolean; tones?: Record<string, Tone> }): BoardPanel => ({
      id: 'ram', kind: 'board', wide: RAM, taps, tones: o.tones ?? {},
      values: {
        A1: a[0], A0: a[1], write: write ? '1' : '0', ...Object.fromEntries(m.map((x, k) => [`m${k}`, `${bin(x)} = ${x}`])),
        ...Object.fromEntries([3, 2, 1, 0].flatMap((i) => [[`d${i}`, word[3 - i]], ...(o.out ? [[`q${i}`, bin(m[at])[3 - i]]] : [])])),
      },
      bits: {
        a1: Number(a[0]) as B, a0: Number(a[1]) as B, w: write ? 1 : 0, t: o.tick ? 1 : 0,
        ...Object.fromEntries([0, 1, 2, 3].map((k) => [`l${k}`, o.line ? ((k === at ? 1 : 0) as B) : ('x' as const)])),
        ...Object.fromEntries([3, 2, 1, 0].flatMap((i) => [[`wd${i}`, Number(word[3 - i]) as B], [`wq${i}`, o.out ? (Number(bin(m[at])[3 - i]) as B) : ('x' as const)]])),
      },
    })
    c.step(`The address is ${a.join('')}, that is ${at}`, 'It comes in on two wires. The boxes themselves do not know their numbers. A small circuit has to find the right one.', [board(mem, {})])
    c.step(`Box ${at} is opened`, 'Four wires lead to the four boxes, and exactly one of them is 1. The other three boxes notice nothing.', [board(mem, { line: true, tones: { dec: 'now', [`m${at}`]: 'now' } })])
    if (!write) c.step(`Read: ${mem[at]} comes out`, `write is 0, so the box only shows its word. It still holds ${mem[at]} afterwards. What stands at “word in” does not matter.`, [board(mem, { line: true, out: true, tones: { [`m${at}`]: 'now' } })], { result: `box ${at} gives ${bin(mem[at])}` })
    else {
      c.step(`Not yet: it still holds ${mem[at]}`, `write is 1, so box ${at} will listen. But like every register it waits for the tick.`, [board(mem, { line: true, out: true, tones: { write: 'now' } })])
      c.step(`Tick: box ${at} takes ${after[at]}`, `The word ${word} goes in, and what stood there before is gone for ever. The other boxes keep theirs.`, [board(after, { line: true, out: true, tick: true, tones: { tick: 'seen', [`m${at}`]: 'now' } })], { result: `box ${at} = ${after[at]}. Tap “tick” to keep it` })
    }
    return c.done()
  },
})

const K = 1024
/** 65536 as 64 K, 16384 bytes as 16 KB. */
export const short = (v: number) => (v >= K * K && v % (K * K) === 0 ? `${v / K / K} M` : v >= K && v % K === 0 ? `${v / K} K` : String(v))
export const size = view<{ n: number; w: number; widths?: number[] }>({
  controls: (d) => [
    { kind: 'number', key: 'n', label: 'address wires', min: 2, max: 20, value: d.n },
    ...(d.widths ? [{ kind: 'choice' as const, key: 'w', label: 'bits in a box', options: d.widths.map((x): [string, string] => [String(x), String(x)]), value: String(d.w) }] : []),
  ],
  make: (d, input) => {
    const [n, w] = [Number(input.n ?? d.n), Number(input.w ?? d.w)]
    const boxes = 2 ** n
    const c = computer('How much fits in')
    const mem = (tone?: Tone): Panel => ({ id: 'm', kind: 'memory', cells: [['0', 1], ['1', 1], ['2', 1], ['…', 0], [String(boxes - 1), 1]].map(([addr, real]) => ({ addr: String(addr), v: real ? `${w} bits` : '', tone: addr === '…' ? undefined : tone })) })
    const f = (lines: [string, string][]): Panel => ({ id: 'f', kind: 'formula', lines: lines.map(([id, tex], i) => ({ id, tex, tone: i === lines.length - 1 ? 'now' : undefined })) })
    const one: [string, string] = ['b', `2^{${n}} = ${boxes}\\text{ boxes}`]
    const two: [string, string] = ['t', `2^{${n}} \\times ${w} = ${short(boxes * w).replace(/ (.)/, '\\,\\text{$1}')}\\text{ bits}`]
    const bytes = (boxes * w) / 8
    const tex = (v: number) => short(v).replace(/ (.)/, '\\,\\text{$1}')
    c.step(`${n} address wires, ${short(boxes)} boxes`, `Every added wire doubles the number of addresses. The first one is 0, so the last one is ${boxes - 1}.`, [mem('now'), f([one])])
    c.step(`Each box holds ${w} bits`, 'The width of a box has nothing to do with the address. It says how many wires carry the word.', [mem(), f([one, two])])
    c.step(`Together ${short(bytes)}${/\d$/.test(short(bytes)) ? ' bytes' : 'B'}`, 'Eight bits are one byte.', [mem(), f([one, two, ['y', `${tex(boxes * w)} \\div 8 = ${tex(bytes)}${/\d$/.test(short(bytes)) ? '\\text{ bytes}' : '\\text{B}'}`]])], { result: `${n} wires × ${w} bits: ${short(bytes)}${/\d$/.test(short(bytes)) ? ' bytes' : 'B'}` })
    return c.done()
  },
})
