/* Small helpers of the memory and disk figures. */
import type { Panel } from '../../network/picture.ts'
import type { Tone } from '../picture.ts'

export const tidy = (v: number, n = 2) => +v.toFixed(n)
export const formula = (...tex: string[]): Panel => ({ id: 'f', kind: 'formula', lines: tex.map((t, i) => ({ id: `l${i}`, tex: t })) })
export const count = (v: number) => v.toLocaleString('en-IN')
/** 16384 as "16K": memory counts in powers of two. */
export const size = (n: number) => (n >= 2 ** 30 && n % 2 ** 30 === 0 ? `${n / 2 ** 30}G` : n >= 2 ** 20 && n % 2 ** 20 === 0 ? `${n / 2 ** 20}M` : n >= 1024 && n % 1024 === 0 ? `${n / 1024}K` : String(n))
/** 4096 is “4 KB”. */
export const bytes = (n: number) => { const u = Math.min(4, Math.floor(Math.log2(n) / 10)); return `${tidy(n / 2 ** (10 * u), 2)} ${['B', 'KB', 'MB', 'GB', 'TB'][u]}` }
export const s = (n: number, word: string) => `${count(n)} ${word}${n === 1 ? '' : 's'}`
export const now = (on: boolean, other?: Tone): Tone | undefined => (on ? 'now' : other)
/** Even marks along a line from 0 to `max`. */
export const marks = (max: number, n = 5) => {
  const raw = max / n
  const p = 10 ** Math.floor(Math.log10(raw))
  const by = [1, 2, 5, 10].map((k) => k * p).find((k) => k >= raw - 1e-9)!
  return Array.from({ length: Math.floor(max / by + 1e-9) + 1 }, (_, i) => ({ at: i * by, label: String(tidy(i * by, 4)) }))
}
/** "1 cycle", "6 cycles", "10 ns". */
export const amount = (n: number, unit: string) => `${n} ${n === 1 && unit === 'cycles' ? 'cycle' : unit}`
