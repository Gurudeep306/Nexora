/*
  Computer Networks, rules of the session and presentation layers: going on after a break, the order of bytes,
  UTF-8 (RFC 3629), and making a text smaller and secret. No drawing here.
*/

/** Pages sent when a transfer of `pages` breaks once after `broke` pages, with a checkpoint after every `every` pages (0: none). */
export function resume(pages: number, broke: number, every: number) {
  const from = every ? Math.floor(broke / every) * every : 0
  return { from, again: broke - from, sent: broke + pages - from }
}

export type Order = 'big' | 'little'
/** The four bytes of a number as they lie in memory, lowest address first. */
export const store = (n: number, order: Order) => {
  const b = [24, 16, 8, 0].map((s) => Math.floor(n / 2 ** s) % 256)
  return order === 'big' ? b : b.reverse()
}
export const load = (bytes: number[], order: Order) => (order === 'big' ? bytes : [...bytes].reverse()).reduce((s, b) => s * 256 + b, 0)

/** The bytes of one character: how many it needs, and which bits of its number go where. */
export function utf8(code: number): { lead: string; bits: string }[] {
  const n = code < 0x80 ? 1 : code < 0x800 ? 2 : code < 0x10000 ? 3 : 4
  if (n === 1) return [{ lead: '0', bits: code.toString(2).padStart(7, '0') }]
  const free = [0, 0, 5, 4, 3][n]
  const all = code.toString(2).padStart(free + 6 * (n - 1), '0')
  return Array.from({ length: n }, (_, i) => (i ? { lead: '10', bits: all.slice(free + 6 * (i - 1), free + 6 * i) } : { lead: '1'.repeat(n) + '0', bits: all.slice(0, free) }))
}
export const bytesOf = (code: number) => utf8(code).map((b) => parseInt(b.lead + b.bits, 2))

/** Run-length coding: AAAB becomes 3A1B. */
export const pack = (text: string) => text.replace(/(.)\1*/gu, (run, c) => `${run.length}${c}`)
/** A small cipher for capitals: the key says how far each letter moves, and is used again and again. Digits move among digits. */
export function lock(text: string, key: number[]) {
  return [...text].map((c, i) => {
    const k = key[i % key.length]
    return /\d/.test(c) ? String((Number(c) + k) % 10) : String.fromCharCode(65 + ((c.charCodeAt(0) - 65 + k) % 26))
  }).join('')
}
