/* A small program from an exam question, run line by line. What happens is worked out by ../rules/toy.ts. */
import { view, type Control } from '../../compiler/view.ts'
import type { BitsPanel, TablePanel, Tone } from '../../network/picture.ts'
import { plural } from '../formats/common.ts'
import { computer, type MemoryPanel, type NetLesson } from '../picture.ts'
import { read, runToy, type Code, type Ran, type Setup } from '../rules/toy.ts'

interface Program { name: string; lines: string[] }
interface Data {
  programs: Program[]
  regs: Record<string, number>
  mem?: Record<string, number>
  bits?: number
  /** Registers the reader can set. */
  set?: Record<string, { min: number; max: number; label?: string; step?: number }>
  /** Columns of the table; all registers and the last memory change when left out. */
  watch?: string[]
  /** Shown in the first step. */
  say?: string
}
const MOST = 12

const setup = (d: Data, input: Record<string, string>): Setup => ({
  regs: { ...d.regs, ...Object.fromEntries(Object.keys(d.set ?? {}).map((r) => [r, Number(input[r])])) },
  mem: Object.fromEntries(Object.entries(d.mem ?? {}).map(([a, v]) => [Number(a), v])), bits: d.bits,
})
const controls = (d: Data): Control[] => [
  { kind: 'lines', key: 'program', label: 'Program', max: 400, tries: d.programs },
  ...Object.entries(d.set ?? {}).map(([key, s]): Control => ({ kind: 'number', key, label: s.label ?? `${key} at the start`, min: s.min, max: s.max, step: s.step, value: d.regs[key] })),
]

/** The program with an arrow at the line that is running. */
function listing(code: Code, at: number, tone: Tone = 'now'): MemoryPanel {
  if (code.lines.length > 13 || code.lines.some((l) => l.text.length > 22)) throw new Error('The picture has room for 13 lines of at most 22 characters.')
  return { id: 'code', kind: 'memory', cells: code.lines.map((l, i) => ({ addr: String(i + 1), v: l.text, tone: i === at ? tone : undefined })), pointers: at >= 0 && at < code.lines.length ? [{ id: 'pc', name: '', at: String(at + 1), tone }] : [] }
}

const why = (r: Ran, op: string, args: string[]): string => {
  const c = r.changes.filter((x) => x.place !== 'carry')
  if (r.taken !== undefined) return op === 'JMP' ? 'This jump does not ask anything.' : `It looks at the flags that the last calculation left. ${r.taken ? 'The condition holds, so it jumps.' : 'The condition does not hold, so the program goes on with the next line.'}`
  if (r.compared) return `${r.compared[0]} and ${r.compared[1]} are ${r.compared[0] === r.compared[1] ? 'equal, so the zero flag is 1' : 'not equal, so the zero flag is 0'}. No register changes.`
  if (op === 'HALT') return 'The program is over. What the registers and the memory hold now is the answer.'
  if (op === 'RRC') return `The last bit falls into the carry, and the old carry comes in at the other end.`
  if (r.writes) return `A trip to memory: ${c.at(-1)!.place.replace(/M\[(\d+)\]/, 'address $1')} now holds ${c.at(-1)!.value}. The registers keep their values.`
  if (r.reads) return `A trip to memory brings a number, and ${args[0]} becomes ${c.at(-1)!.value}.${c.length > 1 ? ` ${c[0].place} has moved on to ${c[0].value}.` : ''}`
  return c.length ? `${c.map((x) => `${x.place} becomes ${x.value}`).join(', ')}. Nothing else changes, so nothing else is written down.` : 'Nothing changes.'
}

export function trace(d: Data, input: Record<string, string>): NetLesson {
  const code = read(input.program)
  const s = setup(d, input)
  const all = runToy(code, s, 2000)
  if (all.length >= 2000) throw new Error('This program does not stop. Check its jumps.')
  const regs = d.watch ?? Object.keys(all.at(-1)!.regs)
  if (regs.length > 4) throw new Error('The table has room for four registers.')
  const memory = all.some((r) => r.writes)
  const rows: TablePanel['rows'] = [{ id: 'start', cells: ['start', ...regs.map((r) => String(s.regs[r] ?? 0)), ...(memory ? [''] : [])] }]
  const c = computer(d.programs.find((p) => p.lines.join('\n') === input.program)?.name ?? 'Your program')
  const show = (at: number, tone?: Tone) => {
    const t: TablePanel = { id: 'log', kind: 'table', cols: ['line', ...regs, ...(memory ? ['memory'] : [])], rows: rows.map((r, i) => ({ ...r, tone: i === rows.length - 1 ? 'now' : undefined })), beside: true }
    return [listing(code, at, tone), t]
  }
  c.step('Write down what is known', `${d.say ? `${d.say} ` : ''}One column for each register. From now on we write only what changes.`, show(0, 'seen'))
  // The instructions one by one while they fit; then whole rounds of the loop; then only the end.
  const back = all.map((r, i) => (r.taken && all[i + 1] && all[i + 1].line <= r.line ? i : -1)).filter((i) => i >= 0)
  const fits = all.length <= MOST
  const first = fits ? all.length : Math.min(back[0] === undefined ? 5 : back[0] + 1, 8)
  const total = (n: number, k: 'reads' | 'writes') => all.slice(0, n).reduce((a, r) => a + r[k], 0)
  const note = (n: number) => {
    const t = total(n, 'reads') + total(n, 'writes')
    return t ? plural(t, 'data trip') + ' so far' : undefined
  }
  all.slice(0, first).forEach((r, i) => {
    const { op, args, text } = code.lines[r.line]
    const cell = (reg: string) => String(r.changes.findLast((x) => x.place === reg)?.value ?? '')
    const m = r.changes.find((x) => x.place.startsWith('M['))
    rows.push({ id: `s${i}`, cells: [String(r.line + 1), ...regs.map(cell), ...(memory ? [m ? `${m.place} = ${m.value}` : ''] : [])] })
    c.step(text.replace(/^\w+:\s*/, ''), why(r, op, args), show(r.line), { result: note(i + 1) })
  })
  if (!fits) {
    const ends = back.filter((i) => i >= first)
    const place = (from: number, to: number, name: string, id: string) => {
      const ms = all.slice(from, to).flatMap((r) => r.changes).filter((x) => x.place.startsWith('M['))
      const r = all[to - 1]
      rows.push({ id, cells: [name, ...regs.map((x) => String(r.regs[x] ?? 0)), ...(memory ? [ms.length ? `${ms.at(-1)!.place} = ${ms.at(-1)!.value}` : ''] : [])] })
    }
    const room = MOST - first
    const shown = ends.length <= room ? ends : [...ends.slice(0, Math.max(1, room - 1))]
    let from = first
    shown.forEach((e, k) => {
      place(from, e + 1, `round ${k + 2}`, `r${k}`)
      c.step(`Round ${k + 2} of the loop`, k ? 'The same lines, with other values. When the pattern is certain, stop writing and count.' : 'The first round was written line by line. Now one row for a whole round is enough, because the lines are the same.', show(all[e].line), { result: note(e + 1) })
      from = e + 1
    })
    place(from, all.length, 'end', 'end')
    c.step(ends.length > shown.length ? `… and so on, ${ends.length + (first ? 2 : 1)} rounds in all` : 'The last round falls through', 'In the last round the jump is not taken, and the program goes on behind the loop. This row is the answer.', show(all.at(-1)!.line), { result: note(all.length)?.replace(' so far', ' in all') })
  }
  return c.done()
}
export const traces = view<Data>({ controls, make: trace })

/* ---------------------------------------------------- the bits of one register */

interface BitData extends Data { /** The register whose bits are shown, and the one that counts. */ show: string; count: string; carry?: boolean; ring?: boolean }
export const bits = view<BitData>({
  controls,
  make: (d, input) => {
    const code = read(input.program)
    const s = setup(d, input)
    const n = d.bits ?? 8
    const all = runToy(code, s, 400)
    if (all.length >= 400) throw new Error('This program does not stop. Check its jumps.')
    const bin = (v: number) => [...v.toString(2).padStart(n, '0')]
    const c = computer(`The bits of ${d.show}`)
    const show = (v: number, carry: number, count: number, now?: 'carry' | 'last'): BitsPanel => ({
      id: 'bits', kind: 'bits',
      rows: [
        { id: 'reg', name: d.show, cells: bin(v).map((x, i) => ({ v: x, tone: i === n - 1 && now === 'last' ? 'now' : x === '1' ? 'seen' : undefined })) },
        ...(d.carry ? [{ id: 'carry', name: 'carry', cells: [{ v: String(carry), tone: (now === 'carry' ? 'now' : undefined) as Tone | undefined }] }] : []),
        { id: 'count', name: d.count, cells: [{ v: String(count), tone: 'done' as Tone }] },
      ],
    })
    const first = s.regs[d.show]
    c.step(`${d.show} = ${first}, in bits ${bin(first).join('')}`, `Do not follow the registers as numbers. Look at the bits: the loop does the same thing to the last one in every round.`, [show(first, s.carry ?? 0, s.regs[d.count] ?? 0, 'last')])
    // One step for each round: the shift that lets a bit go for good.
    let before = first
    let round = 0
    all.forEach((r, i) => {
      const end = r.taken && all[i + 1] && all[i + 1].line <= r.line
      if (!end) return
      round++
      const [v, k] = [r.regs[d.show], r.regs[d.count] ?? 0]
      const gone = before % 2
      if (round <= 9) c.step(`Round ${round}: a ${gone} falls out`, gone ? `The last bit was 1, so ${d.count} grows to ${k}. The other bits move one place to the right.` : `The last bit was 0, so ${d.count} stays ${k}. The other bits move one place to the right.`, [show(v, r.carry, k, d.carry ? 'carry' : 'last')], { result: `${d.count} = ${k}` })
      before = v
    })
    const last = all.at(-1)!
    const [v, k] = [last.regs[d.show], last.regs[d.count] ?? 0]
    const ones = bin(first).filter((x) => x === '1').length === k - (s.regs[d.count] ?? 0)
    c.step(ones ? `${d.count} = ${k}: as many as ${d.show} had ones` : `The end: ${d.count} = ${k}`, !ones ? 'The loop is over. Compare the count with the bits you began with.' : d.ring ? `${d.show} and the carry form a ring of ${n + 1} bits. After ${n} turns it is one turn short of where it began, so ${d.show} is not yet the old value.` : `Every bit fell out once. The loop ends when nothing but zeros is left, so it runs only as far as the highest 1.`, [show(v, last.carry, k)], { result: `${d.show} = ${v}, ${d.count} = ${k}` })
    return c.done()
  },
})

/* --------------------------------------------------------- swapping with XOR */

interface Swap { a: number; b: number; programs: Program[] }
export const swap = view<Swap>({
  controls: (d) => [
    { kind: 'lines', key: 'program', label: 'Program', max: 120, tries: d.programs },
    { kind: 'number', key: 'a', label: 'a, in R1', min: 0, max: 15, value: d.a },
    { kind: 'number', key: 'b', label: 'b, in R2', min: 0, max: 15, value: d.b },
  ],
  make: (_, input) => {
    const [a, b] = [Number(input.a), Number(input.b)]
    const code = read(input.program)
    if (code.lines.length > 6 || code.lines.some((l) => l.op !== 'XOR' && l.op !== 'MOV')) throw new Error('Use at most six lines of XOR or MOV with R1, R2 and R3.')
    const all = runToy(code, { regs: { R1: a, R2: b }, bits: 4 })
    const third = 'R3' in all.at(-1)!.regs
    /** What a register holds, as the set of a and b that are in it: a pair cancels. */
    const holds: Record<string, Set<string>> = { R1: new Set(['a']), R2: new Set(['b']), R3: new Set() }
    const say = (r: string) => [...holds[r]].sort().join(' ⊕ ') || '0'
    const row = (r: string, v: number, tone?: Tone): BitsPanel['rows'][number] => ({ id: r, name: `${r} = ${say(r)}`, cells: [...v.toString(2).padStart(4, '0')].map((x) => ({ v: x, tone })) })
    const panel = (regs: Record<string, number>, now?: string): BitsPanel => ({ id: 'bits', kind: 'bits', rows: ['R1', 'R2', ...(third ? ['R3'] : [])].map((r) => row(r, regs[r] ?? 0, r === now ? 'now' : undefined)) })
    const c = computer('Two registers change places')
    c.step(`R1 holds ${a}, R2 holds ${b}`, 'A copy into the other register would wipe out what is there. XOR can mix both numbers so that nothing is lost.', [panel({ R1: a, R2: b })])
    all.forEach((r, i) => {
      const { op, args: [to, from], text } = code.lines[r.line]
      const old = say(to)
      if (op === 'MOV') holds[to] = new Set(holds[from])
      else for (const x of [...holds[from]]) holds[to] = holds[to].has(x) ? new Set([...holds[to]].filter((y) => y !== x)) : new Set([...holds[to], x])
      const lost = !['R1', 'R2', 'R3'].some((q) => holds[q].has('a')) || !['R1', 'R2', 'R3'].some((q) => holds[q].has('b')) || (!third && say('R1') === say('R2'))
      const done = i === all.length - 1
      const right = say('R1') === 'b' && say('R2') === 'a'
      c.step(text, op === 'MOV' ? `${to} gets a copy. ${old === '0' ? 'It was empty, so nothing is lost.' : lost ? `Its old value ${old} is gone for good.` : `Its old value ${old} is kept elsewhere.`}` : `${to} was ${old}. XOR with ${from} makes it ${say(to)}${/^[ab]$/.test(say(to)) ? ', because a number XORed with itself is 0 and drops out' : ', a mixture from which either number can be won back'}.`, [panel(r.regs, to)], done ? { result: right ? 'R1 and R2 have changed places' : `Not swapped: R1 = ${say('R1')}, R2 = ${say('R2')}` } : {})
    })
    return c.done()
  },
})
