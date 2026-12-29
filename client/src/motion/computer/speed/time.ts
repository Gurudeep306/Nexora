/* The time of a program: instructions times cycles times the length of a cycle; a mix of instructions; two machines; waiting for memory. */
import { view } from '../../compiler/view.ts'
import type { LaneBar, LanesPanel, Panel, TablePanel } from '../../network/picture.ts'
import { computer } from '../picture.ts'

const now = 'now' as const
/** At most three places, without zeros at the end. */
export const num = (v: number, places = 3) => String(Number(v.toFixed(places)))

interface Machine { name: string; n: number; cpi: number; ghz: number }
/** Nanoseconds for n instructions. */
export const time = (m: Pick<Machine, 'n' | 'cpi' | 'ghz'>) => (m.n * m.cpi) / m.ghz

/* ------------------------------------------------------ one bar of time */

export const bar = view<{ n: number; cpi: number; ghz: number; most: { n: number; cpi: number; ghz: number } }>({
  controls: (d) => [
    { kind: 'number', key: 'n', label: 'instructions', min: 1, max: d.most.n, value: d.n },
    { kind: 'number', key: 'cpi', label: 'cycles for each', min: 1, max: d.most.cpi, value: d.cpi },
    { kind: 'number', key: 'ghz', label: 'clock in GHz', min: 1, max: d.most.ghz, value: d.ghz },
  ],
  make: (d, input) => {
    const [n, cpi, ghz] = [Number(input.n ?? d.n), Number(input.cpi ?? d.cpi), Number(input.ghz ?? d.ghz)]
    const cyc = 1 / ghz
    const span = d.most.n * d.most.cpi
    const c = computer('The time of a program')
    const show = (cycles: number, instr: number): Panel[] => [{
      id: 't', kind: 'lanes', span, unit: 'ns',
      rows: [{ id: 'clock', name: 'cycles' }, { id: 'prog', name: 'program' }],
      bars: [
        ...Array.from({ length: cycles }, (_, i): LaneBar => ({ id: `c${i}`, row: 'clock', from: i * cyc, to: (i + 1) * cyc, name: String(i + 1), short: '', tone: 'seen' })),
        ...Array.from({ length: instr }, (_, i): LaneBar => ({ id: `i${i}`, row: 'prog', from: i * cpi * cyc, to: (i + 1) * cpi * cyc, name: `instr. ${i + 1}`, short: String(i + 1), tone: i === instr - 1 ? now : 'done' })),
      ],
    }]
    c.step(`One cycle takes ${num(cyc)} ns`, `${ghz} GHz means ${ghz === 1 ? 'one' : ghz} thousand million cycles a second. So one of them takes 1 ÷ ${ghz} = ${num(cyc)} ns.`, show(1, 0))
    c.step(`One instruction takes ${cpi} ${cpi === 1 ? 'cycle' : 'cycles'}`, `${cpi} · ${num(cyc)} = ${num(cpi * cyc)} ns. This number of cycles is called CPI: cycles per instruction.`, show(cpi, 1))
    if (n > 2) c.step('The next one begins behind it', 'In this simple machine an instruction starts only when the one before is finished.', show(2 * cpi, 2))
    c.step(`All ${n} together: ${num(time({ n, cpi, ghz }))} ns`, `${n} instructions of ${cpi} are ${n * cpi} cycles. Divide by the clock, and you have the time.`, show(n * cpi, n), { result: `${n} · ${cpi} ÷ ${ghz} = ${num(time({ n, cpi, ghz }))} ns` })
    return c.done()
  },
})

/* ------------------------------------------------------ a mix of instructions */

interface Kind { name: string; short?: string; cpi: number; count: number }
export const average = (ks: Kind[]) => ks.reduce((s, k) => s + k.cpi * k.count, 0) / ks.reduce((s, k) => s + k.count, 0)
export const mix = view<{ kinds: Kind[]; change: number; most: number; unit?: string }>({
  controls: (d) => [{ kind: 'number', key: 'cpi', label: `cycles for ${d.kinds[d.change].name}`, min: 1, max: d.most, value: d.kinds[d.change].cpi }],
  make: (d, input) => {
    const ks = d.kinds.map((k, i) => (i === d.change ? { ...k, cpi: Number(input.cpi ?? k.cpi) } : k))
    const total = ks.reduce((s, k) => s + k.cpi * k.count, 0)
    const count = ks.reduce((s, k) => s + k.count, 0)
    const span = d.kinds.reduce((s, k, i) => s + (i === d.change ? d.most : k.cpi) * k.count, 0)
    const c = computer('A mix of instructions')
    const show = (upTo: number): Panel[] => {
      let at = 0
      return [
        { id: 't', kind: 'table', cols: ['kind', 'how many', 'cycles each', 'cycles'], rows: ks.map((k, i) => ({ id: `k${i}`, cells: [k.name, num(k.count), String(k.cpi), i < upTo ? num(k.cpi * k.count) : ''], tone: i === upTo - 1 ? now : undefined })) } satisfies TablePanel,
        { id: 'b', kind: 'lanes', span, unit: d.unit ?? 'cycles', rows: [{ id: 'r', name: '' }], bars: ks.slice(0, upTo).map((k, i): LaneBar => { const from = at; at += k.cpi * k.count; return { id: `b${i}`, row: 'r', from, to: at, name: k.name, short: k.short ?? '', tone: i === upTo - 1 ? now : 'done' } }) } satisfies LanesPanel,
      ]
    }
    ks.forEach((k, i) => c.step(`${k.name}: ${num(k.count)} · ${k.cpi} = ${num(k.cpi * k.count)}`, i ? 'The next piece is laid beside it.' : 'Each kind has its own number of cycles, so each is counted by itself.', show(i + 1)))
    c.step(`Together ${num(total)} cycles`, `The ${num(count)} instructions are not equally long. On average one takes ${num(total)} ÷ ${num(count)} cycles.`, show(ks.length + 1), { result: `CPI = ${num(average(ks))}` })
    return c.done()
  },
})

/* ------------------------------------------------------ two machines */

export const race = view<{ a: Machine; b: Machine; most: { cpi: number; ghz: number }; /** The slowest clock the reader can set. */ least?: number }>({
  controls: (d) => [
    { kind: 'number', key: 'cpi', label: `CPI of ${d.b.name}`, min: 1, max: d.most.cpi, value: d.b.cpi },
    { kind: 'number', key: 'ghz', label: `GHz of ${d.b.name}`, min: d.least ?? 1, max: d.most.ghz, value: d.b.ghz },
  ],
  make: (d, input) => {
    const ms = [d.a, { ...d.b, cpi: Number(input.cpi ?? d.b.cpi), ghz: Number(input.ghz ?? d.b.ghz) }]
    const [ta, tb] = ms.map(time)
    const span = Math.max(ta, (d.b.n * d.most.cpi) / (d.least ?? 1))
    const c = computer('Two machines, one program')
    const show = (k: number): Panel[] => [
      { id: 't', kind: 'table', cols: ['', 'instructions', 'CPI', 'GHz', 'ns'], rows: ms.map((m, i) => ({ id: `m${i}`, cells: [m.name, String(m.n), num(m.cpi), num(m.ghz), i < k ? num(time(m), 2) : ''], tone: i === k - 1 ? now : undefined })) },
      { id: 'b', kind: 'lanes', span, unit: 'ns', rows: ms.map((m, i) => ({ id: `m${i}`, name: m.name })), bars: ms.slice(0, k).map((m, i): LaneBar => ({ id: `b${i}`, row: `m${i}`, from: 0, to: time(m), name: `${num(time(m), 2)} ns`, short: num(time(m), 2), tone: k > 2 ? (time(m) === Math.min(ta, tb) ? 'done' : 'seen') : i === k - 1 ? now : 'seen' })) },
    ]
    ms.forEach((m, i) => c.step(`${m.name}: ${m.n} · ${num(m.cpi)} ÷ ${num(m.ghz)} = ${num(time(m), 2)} ns`, i ? 'The same program. The bar lies on the same ruler, so both can be compared.' : 'Instructions times cycles, divided by the clock.', show(i + 1)))
    const [fast, slow] = ta <= tb ? [0, 1] : [1, 0]
    c.step(ta === tb ? 'Both are equally fast' : `${ms[fast].name} is faster`, ta === tb ? 'What one wins with its clock, it loses with its cycles.' : `Divide the longer time by the shorter one: ${num([ta, tb][slow], 2)} ÷ ${num([ta, tb][fast], 2)}.`, show(3), ta === tb ? { result: 'Speedup 1' } : { result: `${num([ta, tb][slow] / [ta, tb][fast], 2)} times as fast` })
    return c.done()
  },
})

/* ------------------------------------------------------ waiting for memory */

export interface Stall { cpi: number; share: number; missI: number; missD: number; penalty: number }
/** Cycles for each instruction: work, waiting for instructions, waiting for data. Shares and misses in percent. */
export const stalls = (d: Stall): [work: number, instr: number, data: number] => [d.cpi, (d.missI * d.penalty) / 100, (d.share * d.missD * d.penalty) / 10000]
export const stall = view<Stall & { most: number }>({
  controls: (d) => [
    { kind: 'number', key: 'missD', label: 'data misses in %', min: 0, max: 20, step: 2, value: d.missD },
    { kind: 'number', key: 'penalty', label: 'cycles for a miss', min: 0, max: d.most, step: 10, value: d.penalty },
  ],
  make: (d, input) => {
    const m: Stall = { ...d, missD: Number(input.missD ?? d.missD), penalty: Number(input.penalty ?? d.penalty) }
    const [w, a, b] = stalls(m)
    const all = w + a + b
    const top = stalls({ ...d, missD: 20, penalty: d.most })
    const span = Math.ceil(top[0] + top[1] + top[2])
    const c = computer('Waiting for memory')
    const row = (id: string, name: string, how: string, v: number) => ({ id, name, how, v })
    const rows = [row('w', 'work', `100 · ${num(m.cpi)}`, w), row('i', 'instructions', `100 · ${num(m.missI)} % · ${m.penalty}`, a), row('d', 'data', `${m.share} · ${num(m.missD)} % · ${m.penalty}`, b)]
    const show = (k: number): Panel[] => {
      let at = 0
      return [
        { id: 't', kind: 'table', cols: ['', '100 instructions', 'cycles'], rows: rows.map((r, i) => ({ id: r.id, cells: [r.name, i < k ? r.how : '', i < k ? num(r.v * 100) : ''], tone: i === k - 1 ? now : undefined })) },
        { id: 'b', kind: 'lanes', span, unit: 'cycles', rows: [{ id: 'r', name: 'average' }], bars: rows.slice(0, k).flatMap((r, i): LaneBar[] => { const from = at; at += r.v; return r.v ? [{ id: r.id, row: 'r', from, to: at, name: i ? `wait ${num(r.v)}` : `work ${num(r.v)}`, short: num(r.v), tone: i ? 'bad' : 'done' }] : [] }) },
      ]
    }
    c.step(`The work itself: ${num(w)} cycles`, 'This is the CPI if every word were there at once. Take 100 instructions, then percent are whole numbers.', show(1))
    c.step(`Fetching: ${num(a)} more`, `Every instruction is fetched. ${num(m.missI)} of 100 are not in the cache, and each of them waits ${m.penalty} cycles.`, show(2))
    c.step(`Data: ${num(b)} more`, `Only ${m.share} of 100 instructions touch data, and ${num(m.missD)} % of those miss.`, show(3))
    c.step(`Together ${num(all)} cycles`, `Without a single miss it would be ${num(w)}. So the memory alone makes the program ${num(all / w, 2)} times as long.`, show(4), { result: `CPI = ${num(w)} + ${num(a)} + ${num(b)} = ${num(all)}` })
    return c.done()
  },
})
