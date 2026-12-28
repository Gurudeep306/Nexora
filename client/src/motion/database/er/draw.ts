/*
  From a model (../rules/er.ts) to its diagram: entities on one line with their relationships between them and their attributes round
  them; on a phone the same from top to bottom. A model holds at most three entities in a chain, two relationships between neighbours.
*/
import type { ErLink, ErNode, ErPanel, Tone } from '../picture.ts'
import { identifying, type Entity, type Model, type Rel } from '../rules/er.ts'

export const slug = (s: string) => s.replace(/[^A-Za-z0-9]+/g, '-')
type At = [number, number]
/** k places with distance 1, their middle at c. */
const spread = (k: number, c: number, d = 1) => Array.from({ length: k }, (_, i) => c + (i - (k - 1) / 2) * d)

interface Oval { name: string; part: ErNode['part'] }
const ovals = (e: Entity, weak: boolean): Oval[] => [
  ...e.key.map((name): Oval => ({ name, part: weak ? 'partial' : 'key' })),
  ...(e.attrs ?? []).map((name): Oval => ({ name, part: 'attr' })),
  ...(e.multi ?? []).map((name): Oval => ({ name, part: 'multi' })),
  ...(e.derived ?? []).map((name): Oval => ({ name, part: 'derived' })),
]

/** `tone` by symbol: "Student", "takes", "Student-phone". What is `gone` is drawn faint. */
export function draw(m: Model, tone: Record<string, Tone> = {}): ErPanel {
  const nodes: ErNode[] = []
  const links: ErLink[] = []
  const put = (id: string, part: ErNode['part'], name: string, at: At, small: At) => nodes.push({ id: slug(id), part, name, at, small, tone: tone[id] })
  const n = m.entities.length
  const place = new Map(m.entities.map((e, i) => [e.name, i]))
  const between = (r: Rel) => Math.min(...r.ends.map((x) => place.get(x.e)!))
  /** The row of each entity on a phone; the last entity has its ovals below, the first above. */
  const row = (i: number) => i * 2
  m.entities.forEach((e, i) => {
    const x = i * 3
    put(e.name, identifying(m, e.name) ? 'weak' : 'entity', e.name, [x, 0], [1, row(i)])
    const all = ovals(e, !!identifying(m, e.name))
    const up = all.slice(0, all.length > 3 ? Math.ceil(all.length / 2) : 3)
    const down = all.slice(up.length)
    const wide: At[] = [...spread(up.length, x).map((c): At => [c, -1]), ...spread(down.length, x).map((c): At => [c, 1])]
    const flank: At[] = [[0, row(i)], [2, row(i)]]
    const lane = (k: number, y: number) => (k === 1 ? [1] : k === 2 ? [0.3, 1.7] : [0, 1, 2]).map((c): At => [c, y])
    // At the ends a whole line of ovals fits outside; in the middle only the two sides are free.
    const middle = n > 1 && i > 0 && i < n - 1
    const first = Math.min(3, all.length)
    const small = middle ? [...flank, [0, row(i) + 0.9] as At, [2, row(i) + 0.9] as At] : [...lane(first, i ? row(i) + 1 : row(i) - 1), ...flank]
    all.forEach((o, k) => {
      put(`${e.name}-${o.name}`, o.part, o.name, wide[k], small[k] ?? [k % 3, i ? row(i) + 2 : row(i) - 2])
      links.push({ a: slug(e.name), b: slug(`${e.name}-${o.name}`), tone: tone[`${e.name}-${o.name}`] })
    })
  })
  for (const r of m.rels) {
    const i = between(r)
    const same = m.rels.filter((x) => between(x) === i)
    const k = same.indexOf(r)
    const loop = r.ends.length === 2 && r.ends[0].e === r.ends[1].e
    const x = n === 1 ? 2 : i * 3 + 1.5
    const at: At = same.length > 1 ? [x, k ? 1 : -1] : [x, 0]
    const small: At = n === 1 ? [1, 1.4] : same.length > 1 ? [k ? 1.75 : 0.25, row(i) + 1] : [1, row(i) + 1]
    put(r.name, r.weak ? 'idrel' : 'rel', r.name, at, small)
    r.ends.forEach((end, j) => links.push({ a: slug(end.e), b: slug(r.name), label: end.max === 'N' && j && r.ends.every((z) => z.max === 'N') && r.ends.length === 2 ? 'N' : end.max === 'N' && r.ends.length === 2 && r.ends.every((z) => z.max === 'N') ? 'M' : end.max, total: end.total, bend: loop ? (j ? 26 : -26) : undefined, tone: tone[r.name] }))
    ;(r.attrs ?? []).forEach((a, j) => {
      put(`${r.name}-${a}`, 'attr', a, [x + spread(r.attrs!.length, 0, 0.9)[j], same.length > 1 ? (k ? 2 : -2) : 1], [j ? 2 : 0, small[1]])
      links.push({ a: slug(r.name), b: slug(`${r.name}-${a}`) })
    })
  }
  return { id: 'er', kind: 'er', nodes, links }
}
