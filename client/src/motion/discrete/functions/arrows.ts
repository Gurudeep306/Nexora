/*
  Nexora Motion, discrete: functions as arrows. Reads what a reader types:
  `a1 b2 c2 | 1 2 3` sends a to 1, b to 2, c to 2; after the bar stand the
  targets (left out: only those that are hit).
*/
export interface Arrows {
  from: string[]
  to: string[]
  arrows: [string, string][]
}
const NAME = /^[A-Za-z0-9]{1,2}$/
export function readArrows(text: string, o: { from?: string[]; most?: number } = {}): Arrows {
  const [l, r] = text.split('|')
  const most = o.most ?? 6
  const arrows = l.trim().split(/[\s,;]+/).filter(Boolean).map((w): [string, string] => {
    const p = /[→>-]/.test(w) ? w.split(/→|->|[>-]/) : [w.slice(0, 1), w.slice(1)]
    if (p.length !== 2 || !p.every((x) => NAME.test(x))) throw new Error(`“${w}” is not an arrow. Write a1 for: a goes to 1.`)
    return [p[0], p[1]]
  })
  if (!arrows.length) throw new Error('Write at least one arrow, such as a1.')
  const names = (r ?? '').trim().split(/[\s,;]+/).filter(Boolean)
  if (names.some((x) => !NAME.test(x))) throw new Error('Name the targets with one or two letters or digits, with spaces between them.')
  const from = [...new Set([...(o.from ?? []), ...arrows.map((a) => a[0])])]
  const to = [...new Set([...names, ...arrows.map((a) => a[1])])]
  if (!names.length) to.sort()
  if (from.length > most || to.length > most) throw new Error(`Use at most ${most} elements on a side.`)
  return { from, to, arrows }
}
export const hits = (f: Arrows, y: string) => f.arrows.filter((a) => a[1] === y).map((a) => a[0])
export const outs = (f: Arrows, x: string) => f.arrows.filter((a) => a[0] === x).map((a) => a[1])
export const isFunction = (f: Arrows) => f.from.every((x) => outs(f, x).length === 1)
export const oneOne = (f: Arrows) => f.to.every((y) => hits(f, y).length < 2)
export const onto = (f: Arrows) => f.to.every((y) => hits(f, y).length > 0)
/** First f, then g. */
export const after = (f: Arrows, g: Arrows): Arrows => ({ from: f.from, to: g.to, arrows: f.arrows.flatMap(([x, y]) => outs(g, y).map((z): [string, string] => [x, z])) })
