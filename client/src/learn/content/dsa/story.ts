import { trace } from '../../engine/tracer'
import type { Algorithm, InputField } from '../../engine/types'

type Trace = Parameters<Parameters<typeof trace>[0]>[0]
type Values = Record<string, unknown>

/** A whole number from an input, refused with a clear message outside lo … hi. */
export function whole(v: unknown, lo: number, hi: number, what = 'a number') {
  const x = Number(v)
  if (!Number.isInteger(x) || x < lo || x > hi) throw new Error(`Use ${what} from ${lo} to ${hi}.`)
  return x
}

/** A list of whole numbers from an input, with its length and values checked. */
export function wholes(v: unknown, lo: number, hi: number, min: number, max: number) {
  const a = (Array.isArray(v) ? v : String(v ?? '').split(/[\s,]+/).filter(Boolean)).map(Number)
  if (a.length < min || a.length > max) throw new Error(`Use ${min} to ${max} numbers.`)
  if (a.some((x) => !Number.isInteger(x) || x < lo || x > hi)) throw new Error(`Use whole numbers from ${lo} to ${hi}.`)
  return a
}

export const num = (name: string, label: string, value: number, min: number, max: number): InputField => ({ name, label: `${label} (${min} to ${max})`, type: 'number', default: String(value), min, max })

/**
 * An animation of the everyday problem behind a lesson (docs/teaching/FLOW.md §5).
 * `plain` is the method in everyday words, one entry per line: [step, line].
 */
export function story(s: {
  id: string
  title: string
  blurb: string
  inputs: InputField[]
  plain: [step: string, line: string][]
  legend?: Algorithm['legend']
  random?: Algorithm['random']
  /** Tight spacing, for a picture with several parts that would be too tall for a phone. */
  snug?: boolean
  play: (t: Trace, v: Values) => void
}): Algorithm {
  return {
    id: s.id,
    title: s.title,
    blurb: s.blurb,
    story: true,
    inputs: s.inputs,
    legend: s.legend,
    random: s.random,
    code: { pseudo: `\n${s.plain.map(([step, line]) => `${line}  // @${step}`).join('\n')}` },
    run: (v) => trace((t) => s.play(t, v as Values), s.snug ? { snug: true } : undefined),
  }
}

/** 13 → ¹³, for powers inside a step's line. */
export const sup = (n: number) => String(n).replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)])
