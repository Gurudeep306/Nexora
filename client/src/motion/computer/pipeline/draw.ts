/* What every picture of a pipeline shares: colours of the stages, cells of the space-time diagram, words for a waiting instruction. */
import type { PipePanel, Hue } from '../picture.ts'
import { total, type Instr, type Machine, type Row } from '../rules/pipeline.ts'

const HUES: Record<string, Hue> = { IF: 'io', FI: 'io', ID: 'control', DI: 'control', RD: 'control', OF: 'register', FO: 'register', RF: 'register', EX: 'alu', PO: 'alu', EI: 'alu', ME: 'memory', MA: 'memory', WB: 'register', WO: 'register' }
const TURN: Hue[] = ['io', 'control', 'alu', 'memory', 'register']
/** The colour of a stage: by its name, or by its place when the name says nothing. */
export const hueOf = (stages: string[], s: string): Hue => HUES[s] ?? TURN[stages.indexOf(s) % TURN.length]
/** One letter, where many cycles leave no room for two: F D E M W, or 1 2 3 4 for S1 to S4. */
const SHORT: Record<string, string> = { IF: 'F', FI: 'F', ID: 'D', DI: 'D', RD: 'D', OF: 'O', FO: 'O', EX: 'E', PO: 'P', EI: 'E', ME: 'M', MA: 'M', WB: 'W', WO: 'W' }
export const letter = (s: string, cycles: number) => (cycles > 12 ? (SHORT[s] ?? s.replace(/^S(?=\d)/, '')) : s)

export const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`
/** 3.333… → "3.33", 4 → "4". */
export const say = (v: number, digits = 2) => String(Number(v.toFixed(digits)))

/** Cycles in which it stands still: between two stages, never before its fetch. */
export const waits = (r: Row, m: Machine) => m.stages.slice(1).flatMap((s, k) => Array.from({ length: r.start[s] - r.end[m.stages[k]] - 1 }, (_, i) => r.end[m.stages[k]] + 1 + i))

/** The cells of one instruction up to the cycle `upto`; a cycle it waits in is a dashed one. */
export function cells(r: Row, m: Machine, o: { cycles: number; upto?: number; lit?: boolean }): PipePanel['rows'][number]['cells'] {
  const work = m.stages.flatMap((s) => Array.from({ length: r.end[s] - r.start[s] + 1 }, (_, i) => ({ at: r.start[s] + i, v: letter(s, o.cycles), hue: hueOf(m.stages, s), tone: undefined as 'now' | undefined })))
  const idle = waits(r, m).map((at) => ({ at, v: '–', tone: 'bad' as const }))
  return [...work, ...idle].filter((c) => c.at <= (o.upto ?? Infinity)).map((c) => (o.lit && c.at === o.upto ? { ...c, tone: c.tone ?? ('now' as const) } : c)).sort((a, b) => a.at - b.at)
}

export const rowName = (c: Instr, i: number) => (/^(I\d+|S\d+|Basket)/.test(c.text) ? c.text : `I${i + 1} ${c.text}`)

/** Why an instruction could not go on at once, in one or two sentences. */
export function reason(code: Instr[], rows: Row[], m: Machine, i: number): { title: string; why: string; arrow?: { from: [string, number]; to: [string, number] }; lost: number } {
  const r = rows[i]
  const c = code[i]
  // The wait that costs most; one for a value before one that only follows from it.
  const all = m.stages.flatMap((s, k) => {
    const w = r.why[s]
    const early = k ? r.end[m.stages[k - 1]] + 1 : i ? rows[i - 1].start[s] + 1 : 1
    return w ? [{ s, w, lost: r.start[s] - early }] : []
  })
  const rank = { value: 0, branch: 1, memory: 2, stage: 3 }
  const first = all.sort((a, b) => rank[a.w.cause] - rank[b.w.cause] || b.lost - a.lost)[0]
  const end = r.end[m.stages.at(-1)!]
  if (!first) {
    const long = m.stages.filter((s) => (c.cycles[s] ?? 1) > 1).map((s) => `${c.cycles[s]} cycles in ${s}`)
    return { title: `I${i + 1} goes through without waiting`, why: `Every stage is free when it arrives${c.reads.length ? ', and its registers are ready' : ''}. ${long.length ? `It works ${long.join(' and ')}. ` : ''}It leaves in cycle ${end}.`, lost: 0 }
  }
  const { s, w, lost } = first
  const from = `I${w.from + 1}`
  const n = plural(lost, 'cycle')
  const me = `I${i + 1}`
  if (w.cause === 'value') {
    const p = rows[w.from]
    if (m.forward) {
      const made = code[w.from].kind === 'load' && m.stages.includes(m.mem) ? m.mem : m.work
      return { title: `${me} still waits ${n} for ${w.reg}`, why: `${from} has ${w.reg} only at the end of ${made}, in cycle ${p.end[made]}. The short way can carry it to the next cycle, never to the same one. So the ${s} of ${me} starts in cycle ${r.start[s]}.`, arrow: { from: [`i${w.from}`, p.end[made]], to: [`i${i}`, r.start[s]] }, lost }
    }
    const how = m.split ? `It is written in the first half of cycle ${p.start[m.write]} and read in the second half.` : `It is written in cycle ${p.end[m.write]}, and can be read from the next cycle on.`
    return { title: `${me} waits ${n} for ${w.reg}`, why: `${me} reads ${w.reg}, and ${from} makes it. ${how} So the ${s} of ${me} cannot come before cycle ${r.start[s]}.`, arrow: { from: [`i${w.from}`, p.end[m.write]], to: [`i${i}`, r.start[s]] }, lost }
  }
  if (w.cause === 'memory') return { title: `${me} is fetched ${n} later`, why: `There is one memory for both. ${from} uses it for its data, so no instruction can be read from it in that cycle.`, lost }
  if (w.cause === 'branch') return { title: `${me} is fetched ${n} later`, why: `${from} is a branch. Which instruction comes next is known only after its ${m.decide}, in cycle ${rows[w.from].end[m.decide!]}. Until then nothing is fetched.`, lost }
  const held = m.buffers ? `${from} works in ${s} until cycle ${rows[w.from].end[s]}. ${me} has finished its stage and waits beside ${s}.` : `${from} is still in ${s} until cycle ${r.start[s] - 1}. The line keeps its order, so ${me} stands behind it.`
  return { title: `${me} waits ${n} for ${s}`, why: `${held} It leaves in cycle ${end}.`, lost }
}

/** A forwarded value that was in time: where it came from. */
export function handed(code: Instr[], rows: Row[], m: Machine, i: number) {
  if (!m.forward) return []
  return [...new Set(code[i].reads)].flatMap((reg) => {
    for (let j = i - 1; j >= 0; j--) if (code[j].writes === reg) {
      const made = code[j].kind === 'load' && m.stages.includes(m.mem) ? m.mem : m.work
      // Once it has been written before the registers are read, nobody has to hand it over.
      if (rows[j].start[m.write] <= rows[i].end[m.read] - (m.split ? 0 : 1) && m.read !== m.work) return []
      return [{ id: `${j}-${i}-${reg}`, reg, by: j, from: [`i${j}`, rows[j].end[made]] as [string, number], to: [`i${i}`, rows[i].start[m.work]] as [string, number] }]
    }
    return []
  })
}

export const ideal = (code: Instr[], m: Machine) => m.stages.length + code.length - 1
export { total }
