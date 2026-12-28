/* What every cache figure shares: the names in the picture, the reader's lists, and words. */
import type { Control, Input } from '../../compiler/view.ts'
import type { BitsPanel, Tone } from '../../network/picture.ts'
import type { Policy } from '../rules/cache.ts'

/** Who is who. A story puts people and things here; the machine's own names stand below. */
export interface Names { who: string; cache: string; memory: string; block: string; set: string; ask: string }
export const MACHINE: Names = { who: 'Processor', cache: 'Cache', memory: 'Memory', block: 'block', set: 'set', ask: 'asks for' }

export const POLICY: Record<Policy, string> = { lru: 'LRU', fifo: 'FIFO', opt: 'Optimal' }
export const plural = (n: number, one: string, many = `${one}${/(s|x|ch)$/.test(one) ? 'es' : 's'}`) => `${n} ${n === 1 ? one : many}`
export const size = (n: number, unit = 'B') => (n >= 2 ** 30 ? `${n / 2 ** 30} G${unit}` : n >= 2 ** 20 ? `${n / 2 ** 20} M${unit}` : n >= 1024 ? `${n / 1024} K${unit}` : unit === 'B' ? `${n} bytes` : `${n} words`)
export const cap = (s: string) => s[0].toUpperCase() + s.slice(1)

/** "3, 5, 2" or "R 3, W 5". */
export function numbers(src: string, most: number, top = 9999, things: string[] = []): number[] {
  const out = src.split(/[\s,;]+/).filter(Boolean).map((t) => {
    const at = things.findIndex((x) => x.toLowerCase() === t.toLowerCase())
    if (at >= 0) return at
    if (things.length) throw new Error(`“${t}” is not here. There are: ${things.join(', ')}.`)
    if (!/^\d+$/.test(t)) throw new Error(`“${t}” is not a number. Write numbers with commas between them, such as: 3, 5, 3.`)
    if (Number(t) > top) throw new Error(`${t} is too large for this picture; the largest is ${top}.`)
    return Number(t)
  })
  if (!out.length) throw new Error('Write at least one number.')
  if (out.length > most) throw new Error(`This picture has room for ${most} numbers; there are ${out.length}.`)
  return out
}

export const pickOne = (key: string, label: string, options: [string, string][], value?: string): Control => ({ kind: 'choice', key, label, options, value: value ?? options[0][0] })
export const waysControl = (options: number[], value: number, lines: number): Control =>
  pickOne('ways', 'Lines in a set', options.map((w): [string, string] => [String(w), w === 1 ? '1 (direct)' : w === lines ? `${w} (all)` : String(w)]), String(value))
export const policyControl = (options: Policy[], value: Policy): Control => pickOne('policy', 'Who goes', options.map((p): [string, string] => [p, POLICY[p]]), value)
export const int = (input: Input, key: string, other: number) => (input[key] === undefined ? other : Number(input[key]))

/** After how many cells a row breaks on a phone, so that the longest of them still fits. */
export const fold = (names: string[]) => Math.max(2, Math.min(7, Math.floor(230 / Math.max(14, Math.max(...names.map((n) => n.length)) * 7.4 + 5))))

/** The list so far, with a letter under each access. */
export function strip(names: string[], marks: (string | undefined)[], now: number, o: { id?: string; title?: string; asks?: string; says?: string; good?: string[] } = {}): BitsPanel {
  const good = o.good ?? ['H']
  const tone = (i: number): Tone | undefined => (i === now ? 'now' : i < now ? 'seen' : undefined)
  return {
    id: o.id ?? 'list', kind: 'bits', title: o.title, wrap: fold(names),
    rows: [
      { id: 'ask', name: o.asks ?? 'asked', cells: names.map((v, i) => ({ v, tone: tone(i) })) },
      { id: 'say', name: o.says ?? 'hit or miss', cells: names.map((_, i) => ({ v: i <= now ? (marks[i] ?? '') : '', tone: i > now ? undefined : good.includes(marks[i] ?? '') ? 'done' : 'bad' })) },
    ],
  }
}
