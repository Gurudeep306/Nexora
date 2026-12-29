/* `n` pieces come from a device that needs `d` for each. The processor asks again and again, or is called, or lets a DMA controller do it. */
export type How = 'poll' | 'call' | 'dma'
export type Does = 'ask' | 'own' | 'handle' | 'copy' | 'setup' | 'steal'
export interface Span { row: 'cpu' | 'dev' | 'bus'; does: Does | 'make'; from: number; to: number; piece: number }
export const SETUP = 2
/** Copying one piece takes 1. `h`: what it costs to be interrupted and to come back. */
export function run(how: How, n: number, d: number, h: number): { spans: Span[]; end: number; spent: number } {
  const spans: Span[] = []
  const add = (row: Span['row'], does: Span['does'], from: number, long: number, piece: number) => { if (long > 0) spans.push({ row, does, from, to: from + long, piece }); return from + long }
  let t = 0
  if (how === 'dma') {
    t = add('cpu', 'setup', 0, SETUP, 0)
    let own = t
    for (let i = 0; i < n; i++) {
      t = add('dev', 'make', t, d, i)
      add('cpu', 'own', own, t - own, i)
      add('bus', 'copy', t, 1, i)
      own = add('cpu', 'steal', t, 1, i)
    }
    t = add('cpu', 'handle', own, h, n - 1)
  } else {
    for (let i = 0; i < n; i++) {
      add('cpu', how === 'poll' ? 'ask' : 'own', t, d, i)
      t = add('dev', 'make', t, d, i)
      if (how === 'call') t = add('cpu', 'handle', t, h, i)
      t = add('cpu', 'copy', t, 1, i)
    }
  }
  return { spans, end: t, spent: spans.filter((s) => s.row === 'cpu' && s.does !== 'own').reduce((a, s) => a + s.to - s.from, 0) }
}
