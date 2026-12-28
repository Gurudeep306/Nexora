/*
  A photograph with a drawing over it. The picture is real hardware, rendered from code (scripts/coa/parts); frames, rings and
  words are placed in the picture's own units, so they stay on the thing they mean at every width.
*/
import { textWidth } from '../../layout.ts'
import { line, type Item, type Layout, type Pt } from '../../network/panels/item.ts'
import type { PhotoMark, PhotoPanel } from '../picture.ts'

const PLATE = 21
const words = (t: string) => textWidth(t, 12, false, 600)
const rad = (deg: number) => (deg * Math.PI) / 180
const n1 = (v: number) => Math.round(v * 10) / 10

/** An arc in `n` curves; the same number for every arc, so that one can grow into another. */
function arc(cx: number, cy: number, r: number, from: number, to: number, n = 8): string {
  const step = rad(to - from) / n
  const k = (4 / 3) * Math.tan(step / 4) * r
  let d = ''
  for (let i = 0; i < n; i++) {
    const [a, b] = [rad(from) + i * step, rad(from) + (i + 1) * step]
    const at = (t: number, s: number): Pt => [cx + r * Math.sin(t) + s * k * Math.cos(t), cy - r * Math.cos(t) + s * k * Math.sin(t)]
    d += `C${[at(a, 1), at(b, -1), at(b, 0)].map(([x, y]) => `${n1(x)} ${n1(y)}`).join(' ')}`
  }
  return d
}
export function ringD(cx: number, cy: number, [r0, r1]: [number, number], [from, to]: [number, number]): string {
  const p = (r: number, t: number) => `${n1(cx + r * Math.sin(rad(t)))} ${n1(cy - r * Math.cos(rad(t)))}`
  // A whole ring is two circles: one path would show a seam where it begins.
  if (to - from >= 360) return `M${p(r1, from)}${arc(cx, cy, r1, from, to)}ZM${p(r0, to)}${arc(cx, cy, r0, to, from)}Z`
  return `M${p(r1, from)}${arc(cx, cy, r1, from, to)}L${p(r0, to)}${arc(cx, cy, r0, to, from)}Z`
}

export const layout: Layout<PhotoPanel> = (steps, width) => {
  const small = width < 480 && steps[0].narrow
  const [w, h] = small ? steps[0].narrow!.size : steps[0].size
  const k = Math.min(width / w, (steps[0].max ?? 420) / h)
  const [W, H] = [w * k, h * k]
  const left = (width - W) / 2
  const P = ([x, y]: Pt): Pt => [left + x * k, y * k]
  const cut = new Set<string>()
  const turn = (t?: { by: number; about: Pt }): Item['spin'] => t && [t.by, ...P(t.about)]

  const draw = (m: PhotoMark): Item[] => {
    const base = { id: m.id, tone: m.tone, spin: turn(m.spin) }
    const cls = `cu-mark${m.fill ? ' is-full' : ''} cb`
    const out: Item[] = []
    let mid: Pt = [0, 0]
    if (m.shape === 'box' && m.at) {
      const [x, y] = P([m.at[0], m.at[1]])
      out.push({ k: 'rect', cls, x, y, w: m.at[2] * k, h: m.at[3] * k, r: 5, ...base })
      mid = [x + (m.at[2] * k) / 2, y + (m.at[3] * k) / 2]
    } else if (m.shape === 'ring' && m.c && m.r) {
      const [x, y] = P(m.c)
      const a = m.arc ?? [0, 360]
      out.push({ k: 'path', cls, d: ringD(x, y, [m.r[0] * k, m.r[1] * k], a), ...base })
      const t = rad((a[0] + a[1]) / 2)
      mid = [x + ((m.r[0] + m.r[1]) / 2) * k * Math.sin(t), y - ((m.r[0] + m.r[1]) / 2) * k * Math.cos(t)]
    } else if (m.shape === 'line' && m.pts) {
      const pts = m.pts.map(P)
      out.push({ k: 'path', cls: 'cu-stroke cb', d: line(...pts), ...base })
      mid = pts.at(-1)!
    }
    if (m.label) {
      const lw = words(m.label) + 14
      if (lw > W) cut.add(m.label)
      const [x, y] = m.labelAt ? P(m.labelAt) : mid
      const lx = Math.max(left + 3, Math.min(left + W - lw - 3, x - lw / 2))
      const ly = Math.max(3, Math.min(H - PLATE - 3, y - PLATE / 2))
      out.push({ k: 'rect', id: `${m.id}.plate`, cls: 'cu-plate cb', x: lx, y: ly, w: lw, h: PLATE, r: 5, tone: m.tone })
      out.push({ k: 'text', id: `${m.id}.t`, cls: 'cu-plate-t cb', x: lx + lw / 2, y: ly + PLATE / 2, t: m.label, anchor: 'middle', tone: m.tone })
    }
    return out
  }

  return {
    need: 200, h: H, cut: [...cut],
    steps: steps.map((s) => {
      const shot = small ? s.narrow! : s
      const marks = (small ? s.narrowMarks : undefined) ?? s.marks ?? []
      // Frames first, words last: no line runs over a name.
      const items = marks.flatMap(draw)
      const top = (it: Item) => /\.(plate|t)$/.test(it.id)
      return [
        { k: 'img' as const, id: 'shot', cls: 'cu-photo', x: left, y: 0, w: W, h: H, href: `/coa/${shot.src}.webp` },
        ...items.filter((it) => !top(it) && it.tone !== 'now'),
        ...items.filter((it) => !top(it) && it.tone === 'now'),
        ...(s.over ?? []).map((o): Item => ({ k: 'img', id: o.id, cls: 'cu-over', x: left, y: 0, w: W, h: H, href: `/coa/${o.src}.webp`, spin: turn(o.spin) })),
        ...items.filter(top),
      ]
    }),
  }
}

export function problems(p: PhotoPanel): string[] {
  const out: string[] = []
  const see = (marks: PhotoMark[], [w, h]: [number, number]) => {
    if (new Set(marks.map((m) => m.id)).size < marks.length) out.push('two marks of a photo share an id')
    for (const m of marks) {
      if (m.shape === 'box' ? !m.at : m.shape === 'ring' ? !m.c || !m.r : m.shape === 'line' ? !m.pts : !m.labelAt || !m.label) out.push(`the mark “${m.id}” has no place`)
      const at = m.at ? [[m.at[0], m.at[1]], [m.at[0] + m.at[2], m.at[1] + m.at[3]]] : (m.pts ?? (m.labelAt ? [m.labelAt] : []))
      if (at.some(([x, y]) => x < -0.01 || y < -0.01 || x > w + 0.01 || y > h + 0.01)) out.push(`the mark “${m.id}” is outside its photo`)
    }
  }
  see(p.marks ?? [], p.size)
  if (p.narrow && !p.narrowMarks && p.marks?.length) out.push('a photo with another picture for the phone needs narrowMarks')
  if (p.narrow && p.narrowMarks) see(p.narrowMarks, p.narrow.size)
  return out
}
