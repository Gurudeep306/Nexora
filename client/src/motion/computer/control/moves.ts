/* Moves between registers, written as a list; and moves placed on clock cycles. */
import { view, type Views } from '../../compiler/view.ts'
import type { Panel } from '../../network/picture.ts'
import { computer, type BoardPart, type BoardWire, type Drawing, type PipePanel, type Tone } from '../picture.ts'
import { choice, part, plural, wire } from '../alu/common.ts'
import { schedule, type Job } from '../rules/control.ts'

/** One move: `MAR ← PC`, `MDR ← M[MAR]`, `M[MAR] ← MDR`, `PC ← PC + 1`. */
interface Move { to: string; from: string[]; op?: string; text: string }
const NAME = /^[A-Za-z][A-Za-z0-9]*$/
const at = (t: string) => /^M\[\s*(\w+)\s*\]$/.exec(t)?.[1]
export function parse(line: string): Move[] {
  return line.split(';').map((x) => x.trim()).filter(Boolean).map((t) => {
    const [to, src, ...rest] = t.split(/←|<-|=/).map((x) => x.trim())
    if (!to || !src || rest.length) throw new Error(`“${t}” is not a move. Write it like this: MAR <- PC.`)
    const m = /^(.+?)\s*([+−-])\s*(.+)$/.exec(src)
    const from = m ? [m[1].trim(), m[3].trim()] : [src]
    for (const f of [to, ...from]) if (!NAME.test(f) && !at(f) && !/^\d+$/.test(f)) throw new Error(`“${f}” is not a register, a number or M[register].`)
    return { to, from, op: m ? (m[2] === '-' ? '−' : m[2]) : undefined, text: `${to} ← ${m ? `${from[0]} ${m[2] === '-' ? '−' : m[2]} ${from[1]}` : src}` }
  })
}
type Values = Record<string, string>
/** Does all moves of one step at once: every source is read before anything is written. */
export function apply(moves: Move[], regs: Values, mem: Values): { regs: Values; mem: Values; got: string[]; cells: (string | undefined)[] } {
  const cells: (string | undefined)[] = []
  const read = (t: string): string => {
    const a = at(t)
    if (a) {
      if (!Object.hasOwn(regs, a)) throw new Error(`There is no register ${a} here.`)
      cells.push(regs[a])
      if (!Object.hasOwn(mem, regs[a])) throw new Error(`${a} holds ${regs[a] || 'nothing'}, and that is no address in this small memory.`)
      return mem[regs[a]]
    }
    if (/^\d+$/.test(t)) return t
    if (!Object.hasOwn(regs, t)) throw new Error(`There is no register ${t} here. There are ${Object.keys(regs).join(', ')}.`)
    return regs[t]
  }
  const got = moves.map((m) => {
    const v = m.from.map(read)
    if (!m.op) return v[0]
    if (v.some((x) => !/^\d+$/.test(x))) throw new Error(`${m.text} needs two numbers, but “${v.find((x) => !/^\d+$/.test(x))}” is none.`)
    return String(m.op === '+' ? Number(v[0]) + Number(v[1]) : Number(v[0]) - Number(v[1]))
  })
  const [r, w] = [{ ...regs }, { ...mem }]
  const to = new Set<string>()
  moves.forEach((m, i) => {
    if (to.has(m.to)) throw new Error(`${m.to} would get two values in one step.`)
    to.add(m.to)
    const a = at(m.to)
    if (a) {
      if (!Object.hasOwn(mem, regs[a])) throw new Error(`${a} holds ${regs[a] || 'nothing'}, and that is no address in this small memory.`)
      cells.push(regs[a])
      w[regs[a]] = got[i]
    } else if (!Object.hasOwn(r, m.to)) throw new Error(`There is no register ${m.to} here. There are ${Object.keys(regs).join(', ')}.`)
    else r[m.to] = got[i]
  })
  return { regs: r, mem: w, got, cells }
}

/** Registers at the left, memory at the right, a wire of its own for each way that is used. */
function draw(regs: string[], cells: string[], ways: [string, string][]): Drawing {
  const h = 3.7
  const y = (list: string[], i: number, n: number) => 0.4 + i * h + ((n - list.length) * h) / 2
  const n = Math.max(regs.length, cells.length)
  const W = cells.length ? 9.6 : 12
  const parts: BoardPart[] = [
    ...regs.map((r, i) => part(r, 'reg', [0, y(regs, i, n), W, 3], { name: r, hue: 'register' })),
    ...cells.map((a, i) => part(`m${a}`, 'reg', [23.6 - W, y(cells, i, n), W, 3], { name: a, hue: 'memory' })),
  ]
  const lane = (k: number) => (cells.length ? W + 0.7 + (k * 3.2) / Math.max(1, ways.length - 1 || 1) : W + 1.4 + k * (9 / Math.max(3, ways.length)))
  const wires: BoardWire[] = ways.map(([a, b], k) => {
    const end = (id: string, off: number): [number, number] => { const p = parts.find((q) => q.id === id)!; return [p.at[0] ? p.at[0] : W, p.at[1] + 1.5 + off] }
    // Two ways at one part leave it at different heights.
    const nth = (id: string) => ways.slice(0, k).filter((w) => w.includes(id)).length
    const total = (id: string) => ways.filter((w) => w.includes(id)).length
    const off = (id: string) => (total(id) < 2 ? 0 : (nth(id) / (total(id) - 1) - 0.5) * 2)
    const [p, q] = [end(a, off(a)), end(b, off(b))]
    return wire(`${a}-${b}`, p[1] === q[1] ? [p, q] : [p, [lane(k), p[1]], [lane(k), q[1]], q], { arrow: 'end' })
  })
  return { cols: 23.6, rows: n * h, parts, wires }
}

export const moves: Views = {
  /** A list of moves, played on registers and a small memory. */
  list: view<{ tries: { name: string; lines: string[] }[]; regs: Values; mem?: Values; says?: string[]; ends?: string; order?: boolean; own?: false }>({
    controls: (d) => (d.own === false ? [] : [{ kind: 'lines', key: 'list', label: 'One step a line, ; for two moves at once', tries: d.tries, max: 8 }]),
    make: (d, input) => {
      const lines = (input.list ?? d.tries[0].lines.join('\n')).split('\n').filter((x) => x.trim())
      if (!lines.length) throw new Error('Write at least one move, such as MAR <- PC.')
      const steps = lines.map(parse)
      const own = !d.tries.slice(0, 1).some((t) => t.lines.join('\n') === lines.join('\n'))
      const mem = d.mem ?? {}
      const runs: ReturnType<typeof apply>[] = []
      let failed = ''
      for (const s of steps) {
        const b = runs.at(-1) ?? { regs: d.regs, mem }
        try { runs.push(apply(s, b.regs, b.mem)) } catch (e) { failed = (e as Error).message; break }
      }
      const cells = Object.keys(mem).sort((a, b) => Number(a) - Number(b))
      const way = (m: Move, r: ReturnType<typeof apply>, before: Values): [string, string][] => {
        const id = (t: string) => { const a = at(t); return a ? `m${before[a]}` : t }
        void r
        return m.from.filter((f) => !/^\d+$/.test(f)).map((f): [string, string] => [id(f), id(m.to)]).filter(([a, b]) => a !== b)
      }
      const all = runs.map((r, k) => steps[k].flatMap((m) => way(m, r, k ? runs[k - 1].regs : d.regs)))
      const ways = [...new Map(all.flat().map((w) => [w.join('-'), w])).values()]
      const drawing = draw(Object.keys(d.regs), cells, ways)
      const p = (b: { regs: Values; mem: Values }, k: number): Panel[] => {
        const tones: Record<string, Tone> = {}
        const go = k >= 0 ? steps[k].flatMap((m, j) => way(m, runs[k], k ? runs[k - 1].regs : d.regs).map((w) => ({ w, v: runs[k].got[j] }))) : []
        for (const { w } of go) { tones[w[0]] ??= 'seen'; tones[w[1]] = 'now'; tones[w.join('-')] = 'now' }
        if (k >= 0) for (const m of steps[k]) if (!at(m.to)) tones[m.to] = 'now'
        return [
          { id: 'b', kind: 'board', wide: drawing, values: { ...b.regs, ...Object.fromEntries(cells.map((a) => [`m${a}`, b.mem[a]])) }, tones, tokens: go.map(({ w, v }, j) => ({ id: `t${j}`, name: v, via: [w.join('-')] })) },
          { id: 't', kind: 'table', beside: true, cols: ['Step', 'Moves'], rows: steps.map((s, j) => ({ id: `t${j}`, cells: [String(j + 1), s.map((m) => m.text).join('; ')], tone: j === k ? 'now' : j < k ? 'seen' : undefined })) },
        ]
      }
      const c = computer('A list of moves')
      c.step('Before the first step', 'The arrow ← means: is copied into. The source keeps its value.', p({ regs: d.regs, mem }, -1))
      runs.forEach((r, k) => {
        const said = !own ? d.says?.[k] : undefined
        const both = steps[k].length > 1 ? 'Both sources are read first, then both targets are written.' : ''
        c.step(steps[k].map((m) => m.text).join(', '), said ?? (both || steps[k].map((m, j) => `${m.to} is now ${r.got[j]}.`).join(' ')), p(r, k), k === runs.length - 1 && !failed ? { result: !own ? d.ends : Object.entries(r.regs).map(([a, v]) => `${a} ${v || 'empty'}`).join(', ') } : {})
      })
      if (failed) c.step('This step cannot be done', failed, p(runs.at(-1) ?? { regs: d.regs, mem }, -1), { result: 'Change the list and try again' })
      return c.done()
    },
  }),
  /** Moves on clock cycles, each as early as it can. */
  cycles: view<{ tries: { name: string; jobs: Job[]; says?: string[] }[]; does?: Record<string, string>; unit?: string }>({
    controls: (d) => (d.tries.length > 1 ? [choice('k', 'Compare', d.tries.map((t, i): [string, string] => [String(i), t.name]))] : []),
    make: (d, input) => {
      const t = d.tries[Number(input.k ?? 0)]
      const unit = d.unit ?? 'cycle'
      const at = schedule(t.jobs)
      const last = Math.max(...at.map((x) => x.end))
      const cycles = Math.max(...d.tries.map((x) => Math.max(...schedule(x.jobs).map((y) => y.end))))
      const hue = (u?: string) => (u === 'mem' ? 'memory' as const : u === 'alu' ? 'alu' as const : u ? 'register' as const : undefined)
      const p = (now: number): PipePanel => ({ id: 'p', kind: 'pipe', cycles, now, rows: t.jobs.map((j, i) => ({ id: j.id, name: j.name, cells: Array.from({ length: at[i].end - at[i].at + 1 }, (_, k) => at[i].at + k).filter((x) => x <= now).map((x) => ({ at: x, v: j.uses.map((u) => d.does?.[u] ?? u).join(' ') || '·', hue: hue(j.uses[0]), tone: x === now ? 'now' as const : undefined })) })) })
      const c = computer('Moves on the clock')
      for (let k = 1; k <= last; k++) {
        const go = t.jobs.filter((_, i) => at[i].at <= k && at[i].end >= k)
        const wait = t.jobs.filter((_, i) => at[i].at === k + 1)
        const held = wait[0] && (wait[0].after ?? []).some((a) => at[t.jobs.findIndex((j) => j.id === a)].end === k)
        c.step(`${unit[0].toUpperCase()}${unit.slice(1)} ${k}: ${go.map((j) => j.name).join(' and ')}`, t.says?.[k - 1] ?? (wait[0] ? (held ? `${wait[0].name} needs what is made here, so it comes next.` : `${wait[0].name} has to wait: the way is taken.`) : 'Nothing is left to do.'), [p(k)], k === last ? { result: `${plural(last, unit)} in all` } : {})
      }
      return c.done()
    },
  }),
}
