/* Signals over one clock that runs to the right. The present moment is a window: what lies after it is not seen yet. */
import { textWidth } from '../../layout.ts'
import { line, type Item, type Layout, type Pt } from '../../network/panels/item.ts'
import type { Signal, WavePanel } from '../picture.ts'

const H = 22
const ROW = 34
const small = (t: string) => textWidth(t, 11.5, false, 600)

export const layout: Layout<WavePanel> = (steps, width) => {
  const s0 = steps[0]
  const signals = [...new Map(steps.flatMap((s) => s.signals).map((g) => [g.id, g])).values()]
  const names = Math.max(...signals.map((g) => small(g.name))) + 12
  const beside = names <= width * 0.3
  const left = beside ? names : 2
  const w = width - left - 4
  const X = (t: number) => left + (Math.min(t, s0.span) / s0.span) * w
  const marks = steps.some((s) => s.marks?.length)
  const row = ROW + (beside ? 0 : 15)
  const top = (i: number) => (marks ? 20 : 2) + i * row + (beside ? 0 : 15)
  const h = top(signals.length - 1) + H + 6
  const cut = new Set<string>()
  const draw = (g: Signal, y: number): { d: string; words: { x: number; t: string }[] } => {
    const [hi, lo] = [y + 1, y + H - 1]
    if (g.kind === 'clock') {
      const p = g.period ?? 1
      const pts: Pt[] = [[X(0), lo]]
      for (let t = 0; t < s0.span - 1e-9; t += p) pts.push([X(t), hi], [X(t + p / 2), hi], [X(t + p / 2), lo], [X(Math.min(s0.span, t + p)), lo])
      return { d: line(...pts), words: [] }
    }
    const ps = g.points ?? []
    if (g.kind === 'bit') {
      const pts: Pt[] = []
      ps.forEach(([t, v], i) => {
        const y1 = v === '1' ? hi : lo
        pts.push([X(t), y1], [X(ps[i + 1]?.[0] ?? s0.span), y1])
      })
      return { d: line(...pts), words: [] }
    }
    const words: { x: number; t: string }[] = []
    const d = ps.map(([t, v], i) => {
      const [a, z] = [X(t), X(ps[i + 1]?.[0] ?? s0.span)]
      if (!v) return line([a, (hi + lo) / 2], [z, (hi + lo) / 2])
      const e = Math.min(4, (z - a) / 4)
      if (textWidth(v, 11.5, true, 600) + 8 <= z - a) words.push({ x: (a + z) / 2, t: v })
      else cut.add(v)
      return `${line([a, (hi + lo) / 2], [a + e, hi], [z - e, hi], [z, (hi + lo) / 2], [z - e, lo], [a + e, lo])}Z`
    }).join('')
    return { d, words }
  }
  // First, so that what does not fit is known before the steps are handed over.
  const drawn = steps.map((s) => s.signals.map((g) => draw(g, top(signals.findIndex((x) => x.id === g.id)))))
  return {
    need: 220, h, cut: [...cut],
    steps: steps.map((s, i) => {
      const end = s.now === undefined ? width : X(s.now) + 1
      const out: Item[] = [{ k: 'window', id: 'clock', x: 0, y: 0, w: end, h }]
      s.signals.forEach((g, j) => {
        const y = top(signals.findIndex((x) => x.id === g.id))
        const { d, words } = drawn[i][j]
        out.push({ k: 'text', id: `s.${g.id}.name`, cls: 'nt-row-n', t: g.name, tone: g.tone, ...(beside ? { x: left - 12, y: y + H / 2, anchor: 'end' as const } : { x: left, y: y - 8 }) })
        out.push({ k: 'path', id: `s.${g.id}`, cls: g.kind === 'bus' ? 'cu-wave cu-wave-bus' : 'cu-wave', d, tone: g.tone, clip: 'clock' })
        words.forEach((q, n) => { if (q.x <= end) out.push({ k: 'text', id: `s.${g.id}.${n}`, cls: 'cu-value', x: q.x, y: y + H / 2, t: q.t, anchor: 'middle', tone: g.tone }) })
      })
      for (const m of s.marks ?? []) {
        const half = small(m.label) / 2
        out.push({ k: 'path', id: `m.${m.id}`, cls: 'nt-mark-line', d: line([X(m.at), 16], [X(m.at), h - 2]), tone: m.tone })
        out.push({ k: 'text', id: `m.${m.id}.t`, cls: 'nt-mark-t', x: Math.max(half, Math.min(width - half, X(m.at))), y: 7, t: m.label, anchor: 'middle', tone: m.tone })
      }
      return out
    }),
  }
}
