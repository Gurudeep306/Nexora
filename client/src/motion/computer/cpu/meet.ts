/* Meeting the computer: it grows part by part, each because the one before could not do something; and one word read in every way. */
import { view, type Task } from '../../compiler/view.ts'
import type { BitsPanel, Panel } from '../../network/picture.ts'
import { NARROW, ROWS, SHOWN, WIDE } from '../boards/computer.ts'
import { computer, type BoardPanel } from '../picture.ts'
import { assemble, decode, OPS, signed, text } from '../rules/n16.ts'

/* ------------------------------------------------------ part by part */

const REGS = ['regs', ...SHOWN.map((r) => `r${r}`)]
const MEM = ['memory', ...Array.from({ length: ROWS }, (_, i) => `m${i}`)]
/** What comes with each step, and which part it is about. */
const GROW: { shows: string[]; now: string; title: string; why: string }[] = [
  { shows: ['alu'], now: 'alu', title: 'The ALU calculates', why: 'Adders and other circuits in one block: two numbers in, one out. But like every gate it forgets at once. Where do the two numbers wait, and where does the result go?' },
  { shows: [...REGS, 'regs-alu-a', 'regs-alu-b', 'alu-regs'], now: 'regs', title: 'Registers keep the numbers in work', why: 'Two go out to the ALU, the result comes back. That is enough for a small sum. But there are only a few of them, and a photo has millions of numbers.' },
  { shows: [...MEM, 'mar', 'mdr', 'address', 'data', 'mdr-regs'], now: 'memory', title: 'Memory keeps all the rest', why: 'A long row of numbered boxes. MAR says which box, MDR takes the word. Now there is plenty of room, but still nobody says what is to be done.' },
  { shows: ['ir', 'ctl', 'mdr-ir', 'ir-ctl', 'command', 'ir-mar'], now: 'ctl', title: 'The control unit gives the orders', why: 'The orders are kept in memory too, as numbers. One of them comes into IR, and the control unit switches on the parts that it needs. It calculates nothing itself.' },
  { shows: ['pc', 'inc', 'pc-mar', 'pc-inc', 'inc-pc', 'ir-pc'], now: 'pc', title: 'PC knows which order is next', why: 'One order alone is no program. PC holds the address of the next one and counts on by itself. It is the register with an adder that you built.' },
  { shows: ['screen', 'join', 'data-screen'], now: 'screen', title: 'Devices reach the world outside', why: 'Until now nobody could see a result or type a number. Screen, keyboard and disk hang on the same wires as the memory.' },
  { shows: ['cpu'], now: 'cpu', title: 'All this is one chip', why: 'What calculates and gives orders sits together and is called the processor, or CPU. Memory and devices are outside, and the wires between them are the buses.' },
]
export const grow = view<{ lines: string[] }>({
  make: (d) => {
    const p = assemble(d.lines.join('\n'))
    const c = computer('A computer grows')
    const born = new Map(GROW.flatMap((g, i) => g.shows.map((id): [string, number] => [id, i])))
    const everything = [...WIDE.parts, ...WIDE.wires].map((x) => x.id)
    const memory = Object.fromEntries(Array.from({ length: ROWS }, (_, a) => [`m${a}`, a < p.words.length ? p.source[a] : '0']))
    GROW.forEach((g, i) => {
      const here = (id: string) => (born.get(id) ?? 0) <= i
      const taps = Object.fromEntries(everything.filter((id) => here(id) && WIDE.parts.some((x) => x.id === id && x.shape !== 'dot' && x.shape !== 'group')).map((id) => [id, { step: born.get(id)!, label: GROW[born.get(id)!].title }]))
      const board: BoardPanel = {
        id: 'cpu', kind: 'board', wide: WIDE, narrow: NARROW, taps, tones: { [g.now]: 'now' }, hide: everything.filter((id) => !here(id)),
        values: { ...(here('memory') ? memory : {}), ...(here('ir') ? { ir: p.source[0], ctl: '' } : {}), ...(here('pc') ? { pc: '1', mar: '' } : {}) },
      }
      c.step(g.title, g.why, [board])
    })
    return c.done()
  },
})

/* ------------------------------------------------------ who does it? */

interface Who { ask: string; clue?: string; parts: string[]; jobs: { what: string; part: string; because: string }[] }
/** A job for each gap; the parts are the options. */
export const who = view<Who>({
  problems: (d) => (d.jobs.every((j) => d.parts.includes(j.part)) ? [] : ['each part of a job is one of the parts']),
  task: (d): Task => ({
    ask: d.ask,
    clue: d.clue,
    gaps: d.jobs.map((j, i) => ({ key: `j${i}`, label: j.what, options: d.parts })),
    answer: Object.fromEntries(d.jobs.map((j, i) => [`j${i}`, j.part])),
    check: (given) => {
      const wrong = d.jobs.find((j, i) => given[`j${i}`] !== j.part)
      return wrong ? { ok: false, say: `“${wrong.what}”: look again. ${wrong.because}` } : { ok: true, say: `Right. ${d.jobs[0].because}` }
    },
  }),
})

/* ------------------------------------------------------ one word, read in every way */

const FIELDS: Record<string, [name: string, bits: number][]> = {
  R: [['operation', 4], ['to', 3], ['from', 3], ['from', 3], ['unused', 3]], I: [['operation', 4], ['to', 3], ['from', 3], ['number', 6]], M: [['operation', 4], ['register', 3], ['plus', 3], ['address', 6]],
  B: [['operation', 4], ['one', 3], ['other', 3], ['distance', 6]], L: [['operation', 4], ['register', 3], ['number', 9]], J: [['operation', 4], ['address', 12]], S: [['operation', 4], ['unused', 3], ['register', 3], ['unused', 6]], N: [['operation', 4], ['unused', 12]],
}
/** The fields of a word of N16: name, first bit, last bit. */
export function fields(w: number): { name: string; from: number; to: number }[] {
  let at = 0
  return FIELDS[OPS[Math.floor(w / 4096)][1]].map(([name, n]) => ({ name, from: at, to: (at += n) - 1 }))
}
/** An instruction, a number, or 16 bits. */
export function readWord(src: string): number {
  const s = src.trim()
  const bits = s.replace(/\s/g, '')
  if (/^[01]{16}$/.test(bits)) return parseInt(bits, 2)
  return assemble(s).words[0]
}
export const word = view<{ tries: string[]; narrow?: boolean }>({
  controls: (d) => [{ kind: 'text', key: 'w', label: 'Your own word', tries: d.tries, max: 24 }],
  make: (d, input) => {
    const w = readWord(input.w ?? d.tries[0])
    const bits = w.toString(2).padStart(16, '0')
    const i = decode(w)
    const c = computer('One word, read in every way')
    const rows = [['n', 'as a number', String(w)], ['s', 'as a number with a sign', String(signed(w))], ['i', 'as an instruction', text(i)]]
    const show = (n: number, split: boolean): Panel[] => [
      {
        id: 'b', kind: 'bits', wrap: 8,
        rows: [{ id: 'w', cells: [...bits].map((v, k) => ({ v, tone: split && k < 4 ? 'now' as const : n === 2 && k === 0 ? 'now' as const : undefined })) }],
        ...(d.narrow ? {} : { group: 4 }),
      } satisfies BitsPanel,
      { id: 't', kind: 'table', cols: ['read', 'it says'], rows: rows.map(([id, name, v], k) => ({ id, cells: [name, k < n ? v : ''], tone: k === n - 1 ? 'now' as const : undefined })) },
    ]
    c.step('Sixteen bits in a box', 'This is all the memory knows. There is no mark on the box that says “number” or “instruction”.', show(0, false))
    c.step(`Read as a number: ${w}`, 'Each place has its worth: 1 at the right end, and twice as much with every step to the left.', show(1, false))
    c.step(`With a sign: ${signed(w)}`, w > 32767 ? 'The first bit is 1. Whoever counts with signs reads this word as a negative number.' : 'The first bit is 0, so nothing changes. If it were 1, the same bits would mean a negative number.', show(2, false))
    const cut = fields(w)
    c.step(`As an instruction: ${text(i)}`, `The first four bits are the operation code: ${bits.slice(0, 4)} is ${i.op}. The rest is cut into ${cut.slice(1).map((f) => `“${f.name}”`).join(', ')}.`, show(3, true))
    c.step('Who is right? The one who fetched it', 'If PC sent for the word, it lands in IR and is obeyed. If a LOAD sent for it, it lands in a register and is a number. The bits are the same.', show(3, false), { result: 'The way decides, not the word' })
    return c.done()
  },
})
