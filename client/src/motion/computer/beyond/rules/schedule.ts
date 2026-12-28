/*
  Computer Organisation, beyond: the same few instructions on a machine that finishes one before the next, on a
  pipeline, on a wide one, and on one that runs them out of order. No drawing here. The model: an instruction is
  fetched, waits one cycle for decoding, is issued when its inputs are there, works `lat` cycles, and retires in the
  order of the program. Results are handed on at once. Registers are renamed, so only true needs hold anything back.
*/
export interface Instr {
  /** As the reader sees it: "r1 = load A". */
  text: string
  to?: string
  from: string[]
  lat: number
}
export interface Core {
  /** Instructions fetched, issued and retired in one cycle. */
  width: number
  order: 'one by one' | 'in order' | 'out of order'
  /** Instructions under way at once; only for 'out of order'. */
  window?: number
}
export interface Slot {
  fetch: number
  issue: number
  /** The first cycle in which another instruction can use the result. */
  done: number
  retire: number
  /** The instructions whose results it needs. */
  needs: number[]
}

/** For each instruction the earlier ones it truly needs: the last writer of each of its inputs. */
export function needs(code: Instr[]): number[][] {
  const last = new Map<string, number>()
  return code.map((ins, i) => {
    const out = [...new Set(ins.from.flatMap((r) => (last.has(r) ? [last.get(r)!] : [])))]
    if (ins.to) last.set(ins.to, i)
    return out
  })
}

/** Cycles count from 1. */
export function schedule(code: Instr[], core: Core): { slots: Slot[]; cycles: number } {
  if (core.width < 1 || (core.window ?? 1) < 1) throw new Error('A core needs a width and a window of 1 or more.')
  const need = needs(code)
  const slots: Slot[] = code.map((_, i) => ({ fetch: 0, issue: 0, done: 0, retire: 0, needs: need[i] }))
  if (core.order === 'one by one') {
    let free = 1
    code.forEach((ins, i) => {
      const s = slots[i]
      s.fetch = free
      s.issue = free + 2
      s.done = s.issue + ins.lat
      s.retire = s.done
      free = s.retire + 1
    })
    return { slots, cycles: slots.at(-1)?.retire ?? 0 }
  }
  const room = core.order === 'out of order' ? (core.window ?? Infinity) : Infinity
  let fetched = 0
  let retired = 0
  for (let c = 1; retired < code.length; c++) {
    if (c > 100_000) throw new Error('The schedule does not end.')
    for (let n = 0; n < core.width && retired < code.length; n++) {
      const s = slots[retired]
      if (!s.issue || s.done > c) break
      s.retire = c
      retired++
    }
    let issued = 0
    for (let i = retired; i < fetched && issued < core.width; i++) {
      const s = slots[i]
      if (s.issue) continue
      const ready = s.fetch + 2 <= c && need[i].every((j) => slots[j].issue && slots[j].done <= c)
      if (ready) {
        s.issue = c
        s.done = c + code[i].lat
        issued++
      } else if (core.order === 'in order') break
    }
    // An in-order machine stops fetching when what it fetched cannot move on: two groups wait at most.
    const waiting = slots.slice(retired, fetched).filter((s) => !s.issue).length
    const free = core.order === 'in order' ? 3 * core.width - waiting : room - (fetched - retired)
    for (let n = 0; n < Math.min(core.width, free) && fetched < code.length; n++) slots[fetched++].fetch = c
  }
  return { slots, cycles: slots.at(-1)?.retire ?? 0 }
}

/** No machine, however wide, is faster than the longest chain of needs. */
export function chain(code: Instr[]): number {
  const need = needs(code)
  const end: number[] = []
  code.forEach((ins, i) => end.push(ins.lat + Math.max(0, ...need[i].map((j) => end[j]))))
  return Math.max(0, ...end)
}

/* ---------------------------------------------------- guessing branches */

export type Guesser = 'always' | 'last time' | 'two bits' | 'history'
export interface Guess {
  taken: boolean
  guess: boolean
  right: boolean
  /** The counter used for this guess before it was updated: 0 and 1 say no, 2 and 3 say yes. */
  counter?: number
  /** The last outcomes, oldest first; only for 'history'. */
  past?: string
}
/** Runs a branch's outcomes ('1' taken) through a predictor. `history` keeps one two-bit counter for each past. */
export function guesses(outcomes: string, kind: Guesser, bits = 2): Guess[] {
  let last = true
  const table = new Map<string, number>()
  let past = '1'.repeat(bits)
  return [...outcomes].map((o) => {
    const taken = o === '1'
    const key = kind === 'history' ? past : ''
    const counter = table.get(key) ?? 2
    const guess = kind === 'always' ? true : kind === 'last time' ? last : counter >= 2
    table.set(key, taken ? Math.min(3, counter + 1) : Math.max(0, counter - 1))
    last = taken
    past = (past + o).slice(-bits)
    const counted = kind === 'two bits' || kind === 'history'
    return { taken, guess, right: guess === taken, counter: counted ? counter : undefined, past: kind === 'history' ? key : undefined }
  })
}
