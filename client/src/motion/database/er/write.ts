/*
  An ER diagram as text, for the reader's own: one line for each entity and one for each relationship, written like the drawing.

    Passenger: pid*, name, phone+          * key   + several values   ? worked out
    weak Seat: seat_no*, class             a weak entity set; its * marks the partial key
    Train 1 - has = N Seat                 1 and N as in the drawing; = is a double line: everybody at this end takes part
    Passenger M - books - N Train: day     attributes of the relationship
*/
import { byName, identifying, type End, type Entity, type Model, type Rel } from '../rules/er.ts'

export const MOST = { entities: 4, rels: 4, ovals: 4 }
const NAME = /^[A-Za-z][A-Za-z0-9_]*$/
const split = (s: string) => s.split(',').map((x) => x.trim()).filter(Boolean)

function named(s: string, what: string, most: number): string {
  if (!NAME.test(s)) throw new Error(`“${s}” is not a name. Use letters, digits and _ for ${what}.`)
  if (s.length > most) throw new Error(`“${s}” is too long to draw: at most ${most} letters.`)
  return s
}

function entity(name: string, rest: string, weak: boolean): Entity {
  const e: Entity = { name: named(name, 'an entity', 11), key: [] }
  for (const a of split(rest)) {
    const mark = /[*+?]$/.exec(a)?.[0]
    const x = named(mark ? a.slice(0, -1).trim() : a, 'an attribute', 10)
    const list = mark === '*' ? e.key : mark === '+' ? (e.multi ??= []) : mark === '?' ? (e.derived ??= []) : (e.attrs ??= [])
    list.push(x)
  }
  const all = [...e.key, ...(e.attrs ?? []), ...(e.multi ?? []), ...(e.derived ?? [])]
  const twice = all.find((x, i) => all.indexOf(x) !== i)
  if (twice) throw new Error(`${name} has ${twice} twice.`)
  if (!e.key.length) throw new Error(weak ? `${name} needs a partial key. Put a * behind the attribute that tells its rows of one owner apart.` : `${name} has no key. Put a * behind the attribute that names one ${name}, or write “weak” before ${name}.`)
  if (all.length > MOST.ovals) throw new Error(`${name} has ${all.length} attributes. At most ${MOST.ovals} fit here.`)
  return e
}

const LINE = /^(\S+)\s+([1MN])\s*(-+|=+)\s*([^-=]+?)\s*(-+|=+)\s*([1MN])\s+([^\s:]+)\s*(?::\s*(.*))?$/i

/** Throws an Error with a plain sentence for text that is no diagram. */
export function parse(text: string): Model {
  const entities: Entity[] = []
  const rels: Rel[] = []
  const weak: string[] = []
  for (const l of text.split('\n').map((x) => x.trim()).filter(Boolean)) {
    const r = LINE.exec(l)
    if (r) {
      const end = (e: string, letter: string, line: string): End => ({ e, max: letter === '1' ? '1' : 'N', ...(line[0] === '=' ? { total: true } : {}) })
      const attrs = split(r[8] ?? '').map((a) => named(a, 'an attribute', 10))
      if (attrs.length > 2) throw new Error(`${r[4]} has ${attrs.length} attributes. At most 2 fit at a relationship.`)
      rels.push({ name: named(r[4].replace(/\s+/g, '_'), 'a relationship', 11), ends: [end(r[1], r[2], r[3]), end(r[7], r[6], r[5])], ...(attrs.length ? { attrs } : {}) })
      continue
    }
    const e = /^(weak\s+)?(\S+)\s*:\s*(.*)$/i.exec(l)
    if (!e) throw new Error(`I cannot read “${l}”. Write “Train: train_no*, name” or “Train 1 - has = N Seat”.`)
    entities.push(entity(e[2], e[3], !!e[1]))
    if (e[1]) weak.push(e[2])
  }
  if (!entities.length) throw new Error('Write at least one entity, such as “Train: train_no*, name”.')
  if (entities.length > MOST.entities) throw new Error(`At most ${MOST.entities} entities fit here.`)
  if (rels.length > MOST.rels) throw new Error(`At most ${MOST.rels} relationships fit here.`)
  const names = [...entities, ...rels].map((x) => x.name)
  const twice = names.find((x, i) => names.indexOf(x) !== i)
  if (twice) throw new Error(`Two things are called ${twice}.`)
  const m: Model = { entities, rels }
  for (const r of rels) for (const x of r.ends) if (!entities.some((e) => e.name === x.e)) throw new Error(`${r.name} goes to ${x.e}, but no line describes ${x.e}.`)
  for (const w of weak) {
    const owns = rels.find((r) => { const [a, b] = r.ends; const [me, other] = a.e === w ? [a, b] : [b, a]; return me.e === w && other.e !== w && me.max === 'N' && me.total && other.max === '1' })
    if (!owns) throw new Error(`${w} is weak, so it needs an owner: a line such as “Owner 1 - has = N ${w}”.`)
    owns.weak = w
  }
  for (const w of weak) { const seen = [w]; for (let r = identifying(m, w); r; r = identifying(m, seen.at(-1)!)) { const o = r.ends.find((x) => x.e !== r!.weak)!.e; if (seen.includes(o)) throw new Error(`${w} and ${o} would lend each other a key. One of them needs a key of its own.`); seen.push(o) } }
  return row(m)
}

/** Puts the entities into one line, so that every relationship joins neighbours: the drawing needs it. */
function row(m: Model): Model {
  const next = new Map(m.entities.map((e) => [e.name, new Set<string>()]))
  for (const r of m.rels) { const [a, b] = r.ends; if (a.e !== b.e) { next.get(a.e)!.add(b.e); next.get(b.e)!.add(a.e) } }
  const hub = [...next].find(([, s]) => s.size > 2)
  if (hub) throw new Error(`${hub[0]} has three neighbours. The drawing has room for two, one on each side.`)
  const order: string[] = []
  const walk = (e: string) => { if (order.includes(e)) return; order.push(e); for (const x of next.get(e)!) walk(x) }
  for (const [e, s] of next) if (s.size < 2) walk(e)
  if (order.length < m.entities.length) throw new Error('The relationships run in a ring. The drawing needs a first and a last entity.')
  for (let i = 0; i < order.length; i++) {
    const between = m.rels.filter((r) => Math.min(...r.ends.map((x) => order.indexOf(x.e))) === i)
    if (between.length > 2) throw new Error(`${between.length} relationships start at ${order[i]}. The drawing has room for two.`)
  }
  return { entities: order.map((n) => byName(m, n)), rels: m.rels }
}

/** The text of a model: parse(write(m)) is m. */
export function write(m: Model): string {
  const many = (r: Rel) => r.ends.every((x) => x.max === 'N')
  return [
    ...m.entities.map((e) => `${identifying(m, e.name) ? 'weak ' : ''}${e.name}: ${[...e.key.map((k) => `${k}*`), ...(e.attrs ?? []), ...(e.multi ?? []).map((k) => `${k}+`), ...(e.derived ?? []).map((k) => `${k}?`)].join(', ')}`),
    ...m.rels.map((r) => { const [a, b] = r.ends; return `${a.e} ${many(r) ? 'M' : a.max} ${a.total ? '=' : '-'} ${r.name} ${b.total ? '=' : '-'} ${b.max} ${b.e}${r.attrs ? `: ${r.attrs.join(', ')}` : ''}` }),
  ].join('\n')
}
