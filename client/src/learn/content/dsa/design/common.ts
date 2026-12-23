/* Design problems: small parsers shared by the animations. Every input is checked, so a bad one gives a plain message. */

/** Split "op a b, op c, …" into word lists. */
export const opsOf = (s: unknown, max: number, example: string): string[][] => {
  const parts = String(s)
    .split(/[,;\n]+/)
    .map((p) => p.trim())
    .filter(Boolean)
  if (!parts.length) throw new Error(`Give some operations, like: ${example}.`)
  if (parts.length > max) throw new Error(`At most ${max} operations.`)
  return parts.map((p) => p.split(/\s+/))
}

/** A whole number in [lo, hi], or a clear error naming the operation. */
export const intOf = (tok: string | undefined, what: string, lo: number, hi: number) => {
  const v = Number(tok)
  if (tok === undefined || !Number.isInteger(v) || v < lo || v > hi) throw new Error(`${what}: give a whole number in [${lo}, ${hi}].`)
  return v
}

/** A short lowercase word. */
export const wordOf = (tok: string | undefined, what: string, maxLen = 6) => {
  if (!tok || !/^[a-z]+$/.test(tok) || tok.length > maxLen) throw new Error(`${what}: give a lowercase word of 1 to ${maxLen} letters.`)
  return tok
}

export const badOp = (p: string[], usage: string) => new Error(`"${p.join(' ')}" is not an operation here. Use ${usage}.`)

/** Numbers from text or an array, each a whole number in [lo, hi]. */
export const ints = (x: unknown, name: string, lo: number, hi: number, maxLen = 12, minLen = 1) => {
  const a = (Array.isArray(x) ? x : String(x).split(/[\s,]+/).filter(Boolean)).map(Number)
  if (a.length < minLen) throw new Error(minLen === 1 ? `${name} must not be empty.` : `${name}: at least ${minLen} values.`)
  if (a.length > maxLen) throw new Error(`${name}: at most ${maxLen} values.`)
  for (const v of a) if (!Number.isInteger(v) || v < lo || v > hi) throw new Error(`${name}: every value must be a whole number in [${lo}, ${hi}].`)
  return a
}

export const num = (x: unknown, name: string, lo: number, hi: number) => {
  const v = Number(x)
  if (!Number.isInteger(v) || v < lo || v > hi) throw new Error(`${name} must be a whole number in [${lo}, ${hi}].`)
  return v
}

export const pick = <T>(a: T[]) => a[Math.floor(Math.random() * a.length)]
