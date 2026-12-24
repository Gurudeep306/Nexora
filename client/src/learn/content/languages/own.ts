/*
 * What the reader typed into an animation, exactly, or an error that says what
 * to type. The player shows the error in the picture's place, so a picture
 * never quietly shows something other than the input.
 */

/** A text of the asked shape. */
export function typed(v: unknown, shape: RegExp, say: string): string {
  const text = String(v ?? '').trim()
  if (!shape.test(text)) throw new Error(say)
  return text
}

/** One of a few words, in any case; it comes back as it is written in `all`. */
export function oneOf<T extends string>(v: unknown, all: readonly T[]): T {
  const text = String(v ?? '').trim().toLowerCase()
  const hit = all.find((x) => x.toLowerCase() === text)
  if (!hit) throw new Error(`Type ${all.slice(0, -1).join(', ')} or ${all[all.length - 1]}.`)
  return hit
}

/** A whole number from lo to hi. */
export function whole(v: unknown, lo: number, hi: number): number {
  const n = Number(v)
  if (!Number.isInteger(n) || n < lo || n > hi) throw new Error(`Type a whole number from ${lo} to ${hi}.`)
  return n
}

/** Whole numbers from lo to hi, as many as allowed: at least `least`, at most `most`. */
export function wholes(v: unknown, least: number, most: number, lo = -999, hi = 999): number[] {
  const a = Array.isArray(v) ? (v as number[]) : []
  const many = least === most ? `${most}` : `${least} to ${most}`
  if (a.length < least || a.length > most || a.some((n) => !Number.isInteger(n) || n < lo || n > hi))
    throw new Error(`Type ${many} whole number${most === 1 ? '' : 's'} from ${lo} to ${hi}.`)
  return [...a]
}
