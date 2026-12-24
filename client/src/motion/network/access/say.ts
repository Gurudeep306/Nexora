/* Small words and numbers the figures of chapters 4 and 5 share. */

/** 3 decimals at most, and no trailing zeros. */
export const num = (v: number, digits = 3) => String(Number(v.toFixed(digits)))
export const and = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)
export const count = (n: number, one: string, many = `${one}s`) => `${num(n)} ${n === 1 ? one : many}`
/** Bits with bytes when they come out whole. */
export const bitsAndBytes = (bits: number) => `${num(bits, 1)} bits${Math.abs(bits / 8 - Math.round(bits / 8)) < 1e-9 ? ` = ${num(bits / 8)} bytes` : ''}`
/** A number for KaTeX: thousands in groups. */
export const tex = (v: number, digits = 3) => num(v, digits).replace(/\B(?=(\d{3})+(?!\d)(?!.*\.\d))/g, String.raw`\,`)
/** A number the reader has set, inside its limits. */
export function given(input: Record<string, string>, key: string, or: number): number {
  const v = input[key] === undefined ? or : Number(input[key])
  if (!Number.isFinite(v)) throw new Error('This needs a number')
  return v
}
