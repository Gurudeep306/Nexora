/* Chapter 11, lesson 3: a store between two reads, and counting what reuse saves. */
import { motion } from '../../record.ts'
import type { Lesson } from '../../model.ts'
import type { Control, Input } from '../view.ts'

export interface Alias {
  /** The array, or with `names`, plain variables that pointers point to. */
  cells: number[]
  names?: string[]
  /** The words for the first read, the store and the second read; {v} is the number stored on top of x. */
  read: string
  store: string
  again: string
  /** The two indexes or pointers, and where they start. */
  i: string
  j: string
  at: [number, number]
  /** What is stored: x plus this. */
  plus: number
}

export const aliasControls = (d: Alias): Control[] => [
  { kind: 'number', key: 'i', label: d.i, min: 0, max: d.cells.length - 1, value: d.at[0] },
  { kind: 'number', key: 'j', label: d.j, min: 0, max: d.cells.length - 1, value: d.at[1] },
]

/** Two places slide together: when they meet, the store changes the value that was to be reused. */
export function alias(d: Alias, input: Input): Lesson {
  const [i, j] = [Number(input.i), Number(input.j)]
  const m = motion({ id: 'blocks-alias', eyebrow: 'Safe or not?', title: 'A store between two reads' })
  const A = m.array('a', d.cells, d.names ? { index: d.names } : { title: 'a' })
  const L = m.listing('code', [d.read, d.store, d.again])
  const S = m.scope('v', {})
  const x = d.cells[i]
  const first = d.read.split(' = ')[0]
  const second = d.again.split(' = ')[0]
  m.point(d.i, A.at(i))
  m.point(d.j, A.at(j))
  m.mark(L.at(0), 'group1')
  m.mark(A.at(i), 'named')
  S.set(first, x)
  m.step('The first read', `${d.read} gives ${x}. The compiler would like to use ${first} again instead of reading twice.`)
  S.settle()
  m.calm(false)
  m.mark(L.at(1), 'group1')
  A.set(j, x + d.plus)
  m.mark(A.at(j), 'active')
  const same = i === j
  const now = same ? x + d.plus : x
  m.step(same ? 'The store hits the same place' : 'The store goes somewhere else', same && !d.plus ? `${d.i} and ${d.j} name one place here, and it gets the value it had.` : same ? `${d.i} and ${d.j} name one place here, so its value is now ${now}, while ${first} still holds ${x}.` : `${d.i} and ${d.j} name two places, so the value that was read is untouched.`)
  m.calm(false)
  m.mark(L.at(2), 'group1')
  S.set(`${second} read`, now)
  S.set(`${second} reused`, x)
  if (same && !d.plus) m.step('The same answer, even here', `The store puts ${x} where ${x} already was. So reusing ${first} is right for every ${d.i} and ${d.j}.`, { result: 'safe' })
  else m.step(same ? 'Two different answers' : 'The same answer, this time', same ? `Reading again gives ${now}, reusing ${first} gives ${x}. So the change is wrong.` : `Both ways give ${x}. But the compiler must be right for every ${d.i} and ${d.j}, so set them equal.`, { result: same ? 'not safe' : 'same here' })
  return m.done()
}

export interface CountLine {
  code: string
  /** Runs once, in every turn, or in the other branch of an if (not counted beside its twin). */
  runs: 'once' | 'turn' | 'other'
}
export interface Saved {
  before: CountLine[]
  after: CountLine[]
  /** What is counted: a name and the text that stands for one of them. */
  count: { name: string; sign: string }[]
  turns: string[]
}

export const savedControls = (d: Saved): Control[] => [{ kind: 'text', key: 'n', label: 'Number of turns', tries: d.turns, max: 4 }]

const times = (code: string, sign: string) => code.split(sign).length - 1
export const total = (lines: CountLine[], sign: string, n: number) => lines.reduce((s, l) => s + (l.runs === 'other' ? 0 : times(l.code, sign) * (l.runs === 'turn' ? n : 1)), 0)

const count = (n: number, what: string) => `${n} ${n === 1 ? what.replace(/s$/, '') : what}`

/** Loads and additions counted in two versions of a loop. */
export function saved(d: Saved, input: Input): Lesson {
  const n = Number(input.n)
  if (!Number.isInteger(n) || n < 0 || n > 9999) throw new Error('Give a whole number of turns from 0 to 9999.')
  const m = motion({ id: 'blocks-saved', eyebrow: 'Count the work', title: 'Before and after' })
  const sides = [['Before', d.before], ['After', d.after]] as const
  const boxes = sides.map(([title, lines]) => {
    const L = m.listing(title, lines.map((l) => l.code), { title })
    const ids = lines.map((_, k) => L.at(k))
    const inLoop = lines.findIndex((l) => l.runs !== 'once')
    if (inLoop > 0) {
      L.cut(ids[0], 'once')
      L.cut(ids[inLoop], `${n} turns`)
    } else if (inLoop === 0) L.cut(ids[0], `${n} turns`)
    return { L, ids, lines, title }
  })
  m.step('What runs once, what runs every turn', `The loop makes ${n} turns. A line above it counts once, a line inside it ${n} times.${d.before.some((l) => l.runs === 'other') ? ' Of the two branches only one runs in a turn.' : ''}`)
  const sums: Record<string, number> = {}
  for (const c of d.count)
    for (const b of boxes) {
      m.calm(false)
      for (const x of boxes) x.ids.forEach((id) => x.L.beside(id, null))
      let once = 0
      let turn = 0
      b.lines.forEach((l, k) => {
        const q = times(l.code, c.sign)
        if (!q) return
        if (l.runs === 'other') return void b.L.beside(b.ids[k], 'or this')
        m.mark(b.ids[k], 'group1')
        b.L.beside(b.ids[k], l.runs === 'turn' ? `${q} × ${n}` : String(q))
        if (l.runs === 'turn') turn += q
        else once += q
      })
      const t = once + turn * n
      sums[`${c.name} ${b.title}`] = t
      m.set({ [`${c.name} ${b.title.toLowerCase()}`]: t })
      const last = b === boxes[1]
      m.step(`${b.title}: ${count(t, c.name)}`, `${once} once${turn ? ` and ${turn} in every turn: ${once} + ${turn} × ${n} = ${t}` : ', none in the loop'}.`, last ? { result: `${count(sums[`${c.name} Before`] - t, c.name)} saved` } : {})
    }
  return m.done()
}
