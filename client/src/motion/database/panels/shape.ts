/* Small drawing helpers shared by the panels of this course. */
import { textWidth } from '../../layout.ts'
import { line, type Pt } from '../../network/panels/item.ts'

export const sans = (t: string, size = 12, weight = 600) => textWidth(t, size, false, weight)
export const mono = (t: string, size = 12) => textWidth(t, size, true, 600)
const r1 = (n: number) => Math.round(n * 10) / 10

/** A closed arrow head with its point at `z`, coming from `a`. */
export function head(a: Pt, z: Pt, size = 7): string {
  const l = Math.hypot(z[0] - a[0], z[1] - a[1]) || 1
  const [ux, uy] = [(z[0] - a[0]) / l, (z[1] - a[1]) / l]
  const at = (s: number): Pt => [z[0] - ux * size - uy * s, z[1] - uy * size + ux * s]
  return `${line(at(size / 2), z, at(-size / 2))}Z`
}
export const curve = (a: Pt, c1: Pt, c2: Pt, b: Pt) => `M${r1(a[0])} ${r1(a[1])}C${[...c1, ...c2, ...b].map(r1).join(' ')}`
/** An ellipse as a path with absolute numbers, so that it can move. */
export function oval(x: number, y: number, rx: number, ry: number): string {
  const k = 0.5523
  const p = (dx: number, dy: number) => `${r1(x + dx)} ${r1(y + dy)}`
  return `M${p(-rx, 0)}C${p(-rx, -ry * k)} ${p(-rx * k, -ry)} ${p(0, -ry)}C${p(rx * k, -ry)} ${p(rx, -ry * k)} ${p(rx, 0)}C${p(rx, ry * k)} ${p(rx * k, ry)} ${p(0, ry)}C${p(-rx * k, ry)} ${p(-rx, ry * k)} ${p(-rx, 0)}Z`
}
/** Words broken into lines no wider than `max`; a longer single word keeps its line. */
export const wrap = (t: string, max: number, size = 12) =>
  t.split(' ').reduce<string[]>((ls, w) => {
    const more = `${ls.at(-1)} ${w}`
    if (ls.length && sans(more, size) <= max) ls[ls.length - 1] = more
    else ls.push(w)
    return ls
  }, [])
/** The things of all steps in the order in which they first appear. */
export const union = <T>(steps: T[][], id: (t: T) => string): string[] => [...new Set(steps.flatMap((s) => s.map(id)))]
/** The ids that are used but not there. */
export const missing = (used: string[], there: Iterable<string>) => {
  const s = new Set(there)
  return [...new Set(used.filter((u) => !s.has(u)))]
}
