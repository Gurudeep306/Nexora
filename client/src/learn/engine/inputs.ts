import type { Algorithm, Inputs } from './types'

/** Parse the learner's text inputs into typed values, with friendly errors. */
export function parseInputs(algo: Algorithm, raw: Record<string, string>): { inputs?: Inputs; error?: string } {
  const out: Inputs = {}
  for (const f of algo.inputs) {
    const text = (raw[f.name] ?? f.default).trim()
    if (f.type === 'array') {
      const parts = text.split(/[\s,]+/).filter(Boolean)
      const nums = parts.map(Number)
      if (!parts.length) return { error: `${f.label}: enter at least one number.` }
      if (nums.some((n) => !Number.isFinite(n))) return { error: `${f.label}: use numbers separated by spaces or commas.` }
      if (f.maxLen && nums.length > f.maxLen) return { error: `${f.label}: at most ${f.maxLen} values keep the animation readable.` }
      if (f.min != null && nums.some((n) => n < f.min!)) return { error: `${f.label}: values must be at least ${f.min}.` }
      if (f.max != null && nums.some((n) => n > f.max!)) return { error: `${f.label}: values must be at most ${f.max}.` }
      out[f.name] = nums
    } else if (f.type === 'number') {
      const n = Number(text)
      if (text === '' || !Number.isFinite(n)) return { error: `${f.label} must be a number.` }
      if (f.min != null && n < f.min) return { error: `${f.label} must be at least ${f.min}.` }
      if (f.max != null && n > f.max) return { error: `${f.label} must be at most ${f.max}.` }
      out[f.name] = n
    } else out[f.name] = text
  }
  return { inputs: out }
}
