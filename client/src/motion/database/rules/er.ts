/*
  ER diagrams as data, and what follows from them: which lines a cardinality ratio allows, which tables a diagram becomes, how few of
  them are enough. No drawing here. content/gate-notes/_checks/dbms/_lib_er.py works the same out from the definition, by trying
  every small set of rows; tests/database-foundations.test.js compares the two.
*/

export interface Entity {
  name: string
  /** The key; for a weak entity its partial key (discriminator). */
  key: string[]
  attrs?: string[]
  /** Composite attributes: the name and its parts. Only the parts become columns. */
  parts?: Record<string, string[]>
  multi?: string[]
  derived?: string[]
}
/** `max` is the letter at this end of the diamond: how many of this entity one partner may have. */
export interface End { e: string; max: '1' | 'N'; total?: boolean }
export interface Rel {
  name: string
  ends: End[]
  attrs?: string[]
  /** The weak entity that this relationship identifies; it stands at an N end. */
  weak?: string
  /** What the foreign key column is called, when not like the key it points to. */
  as?: string
  /** Columns of the partner's key that are here already mean the same thing: the train of a booking's run and of its seat. */
  share?: boolean
}
export interface Model { entities: Entity[]; rels: Rel[] }

export interface Col { name: string; key?: boolean; ref?: string; nulls?: boolean }
export interface Table { id: string; name: string; cols: Col[] }
/** One symbol of the diagram is turned into tables. */
export interface Move { symbols: string[]; title: string; why: string; tables: Table[]; /** The table or column that is new. */ now: { table: string; cols?: string[] } }

export const byName = (m: Model, name: string): Entity => {
  const e = m.entities.find((x) => x.name === name)
  if (!e) throw new Error(`There is no entity ${name}.`)
  return e
}
export const identifying = (m: Model, e: string): Rel | undefined => m.rels.find((r) => r.weak === e)
/** The columns that name one entity: its key, after the key of its owner when it is weak. */
export function fullKey(m: Model, e: string): string[] {
  const r = identifying(m, e)
  return [...(r ? fullKey(m, r.ends.find((x) => x.e !== e)!.e) : []), ...byName(m, e).key]
}
const simple = (e: Entity) => (e.attrs ?? []).flatMap((a) => e.parts?.[a] ?? [a])
const list = (a: string[]) => (a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a.at(-1)}` : a[0])
const words = (a: string[]) => list(a.map((x) => `${x}`))

/** The way from a diagram to its tables, symbol by symbol. `nulls`: empty places are allowed where they save a table. */
export function toTables(m: Model, o: { nulls?: boolean } = {}): Move[] {
  const out: Move[] = []
  let tables: Table[] = []
  const home = new Map<string, string>()
  const put = (move: Omit<Move, 'tables'>) => out.push({ ...move, tables: structuredClone(tables) })
  const at = (e: string) => tables.find((t) => t.id === home.get(e))!
  const strong = m.entities.filter((e) => !identifying(m, e.name))
  for (const e of strong) {
    tables.push({ id: e.name, name: e.name, cols: [...e.key.map((name) => ({ name, key: true })), ...simple(e).map((name) => ({ name }))] })
    home.set(e.name, e.name)
    const split = Object.keys(e.parts ?? {})
    put({ symbols: [e.name], title: `${e.name} becomes a table`, why: `One row for each ${e.name}, one column for each simple attribute.${split.length ? ` Of ${words(split)} only the parts are stored.` : ''}${e.derived?.length ? ` ${words(e.derived)} is worked out, not stored.` : ''} The key stays the key.`, now: { table: e.name } })
  }
  // An owner may be weak itself: owners first.
  const weak = m.entities.filter((e) => identifying(m, e.name)).sort((a, b) => fullKey(m, a.name).length - fullKey(m, b.name).length)
  for (const e of weak) {
    const r = identifying(m, e.name)!
    const owner = r.ends.find((x) => x.e !== e.name)!.e
    tables.push({ id: e.name, name: e.name, cols: [...fullKey(m, owner).map((name) => ({ name, key: true, ref: owner })), ...e.key.map((name) => ({ name, key: true })), ...simple(e).map((name) => ({ name })), ...(r.attrs ?? []).map((name) => ({ name }))] })
    home.set(e.name, e.name)
    put({ symbols: [e.name, r.name], title: `${e.name} takes the key of ${owner}`, why: `${words(e.key)} alone names no ${e.name}. With the key of its owner it does. That column also says to which ${owner} it belongs, so ${r.name} needs no table.`, now: { table: e.name } })
  }
  for (const e of m.entities) for (const a of e.multi ?? []) {
    const id = `${e.name}_${a}`
    tables.push({ id, name: id, cols: [...fullKey(m, e.name).map((name) => ({ name, key: true, ref: e.name })), { name: a, key: true }] })
    put({ symbols: [`${e.name}-${a}`], title: `${a} needs a table of its own`, why: `One ${e.name} may have several values, and a cell holds one. So each value gets a row, beside the key of its ${e.name}.`, now: { table: id } })
  }
  for (const r of m.rels.filter((x) => !x.weak)) {
    const own = (r.attrs ?? []).map((name): Col => ({ name }))
    const ones = r.ends.filter((x) => x.max === '1')
    const fresh = (t: Table, names: string[]) => names.map((n) => {
      const want = r.as && names.length === 1 ? r.as : n
      return t.cols.some((c) => c.name === want) ? `${r.name}_${n}` : want
    })
    if (r.ends.length > 2 || !ones.length) {
      const t: Table = { id: r.name, name: r.name, cols: [] }
      // Each N end is needed to tell two rows apart; with no N end, all but one would do.
      const keyed = r.ends.filter((x) => x.max === 'N').length ? r.ends.filter((x) => x.max === 'N') : r.ends.slice(1)
      for (const x of r.ends) for (const [i, name] of fresh(t, fullKey(m, x.e)).entries()) t.cols.push({ name: name === fullKey(m, x.e)[i] ? name : `${name}`, key: keyed.includes(x), ref: x.e })
      t.cols.push(...own)
      tables.push(t)
      put({ symbols: [r.name], title: `${r.name} becomes a table`, why: r.ends.length > 2 ? `One row for each fact about ${words(r.ends.map((x) => x.e))} together. No table of an entity has room for it.` : `Both sides may have many partners, and one column holds one value. So each pair gets a row, and both keys together are its key.`, now: { table: r.name } })
      continue
    }
    const [a, b] = r.ends
    // The side that has at most one partner takes the column: the end across from a 1.
    let [child, parent] = b.max === '1' && !(a.max === '1' && !a.total && b.total) ? [a, b] : [b, a]
    const both = a.max === '1' && b.max === '1'
    const same = both && at(a.e) === at(b.e)
    if (both && !same && a.e !== b.e && ((a.total && b.total) || (o.nulls && (a.total || b.total)))) {
      // The rows of the side that need not take part are all there; the other side is always inside one of them.
      ;[child, parent] = a.total && b.total ? [b, a] : a.total ? [a, b] : [b, a]
      const [keep, gone] = [at(parent.e), at(child.e)]
      const nulls = !(a.total && b.total)
      const free = gone.cols.map((c) => ({ ...c, key: false, nulls: nulls || undefined, name: keep.cols.some((k) => k.name === c.name) ? `${child.e}_${c.name}` : c.name }))
      const merged: Table = { id: keep.id, name: `${keep.name}_${gone.name}`, cols: [...keep.cols, ...free, ...own] }
      tables = tables.flatMap((t) => (t === gone ? [] : [t === keep ? merged : t]))
      for (const [e, id] of home) if (id === gone.id) home.set(e, keep.id)
      for (const t of tables) for (const c of t.cols) if (c.ref === child.e) c.ref = parent.e
      put({ symbols: [r.name, child.e], title: `${keep.name} and ${gone.name} become one table`, why: nulls ? `Each ${child.e} has its ${parent.e}, so it fits into that row. A ${parent.e} without a ${child.e} keeps empty places there.` : 'Each has exactly one partner on the other side, so the two rows are always there together. They can be one row, and no place stays empty.', now: { table: keep.id, cols: [...free, ...own].map((c) => c.name) } })
      continue
    }
    const t = at(child.e)
    const wanted = fullKey(m, parent.e)
    // Shared columns only learn that they point there too.
    const there = r.share ? wanted.filter((x) => t.cols.some((c) => c.name === x)) : []
    const names = fresh(t, wanted.filter((x) => !there.includes(x)))
    const cols = [...names.map((name): Col => ({ name, ref: parent.e, nulls: !child.total || undefined })), ...own.map((c) => ({ ...c, nulls: !child.total || undefined }))]
    for (const c of t.cols) if (there.includes(c.name)) c.ref ??= parent.e
    t.cols.push(...cols)
    put({ symbols: [r.name], title: `${r.name} becomes ${names.length > 1 ? `${names.length} columns` : 'a column'}`, why: `Each ${child.e} has at most one ${parent.e}${a.e === b.e ? ' in this role' : ''}. So ${names.length > 1 ? 'its whole key fits into the row' : `one more column in ${t.name} is enough`}.${there.length ? ` ${words(there)} is there already, and it is the same one.` : ''}${child.total ? ' It is never empty, because every one takes part.' : ` It is NULL for a ${child.e} without a partner.`}`, now: { table: t.id, cols: [...there, ...cols.map((c) => c.name)] } })
  }
  return out
}

/** The tables at the end. */
export const tablesOf = (m: Model, o: { nulls?: boolean } = {}): Table[] => toTables(m, o).at(-1)?.tables ?? []

/* ------------------------------------------------- what a ratio allows */

export interface Rule { /** Letters at the left and the right end. */ left: '1' | 'N'; right: '1' | 'N'; leftTotal?: boolean; rightTotal?: boolean }
export type Pair = [left: string, right: string]
/** The first thing a set of lines breaks, or nothing. A left entity may have several partners only when the letter at the right end is N. */
export function broken(r: Rule, left: string[], right: string[], pairs: Pair[]): { who: string; why: 'many' | 'none' } | undefined {
  const count = (who: string, side: 0 | 1) => pairs.filter((p) => p[side] === who).length
  for (const x of left) if (r.right === '1' && count(x, 0) > 1) return { who: x, why: 'many' }
  for (const y of right) if (r.left === '1' && count(y, 1) > 1) return { who: y, why: 'many' }
  for (const x of left) if (r.leftTotal && !count(x, 0)) return { who: x, why: 'none' }
  for (const y of right) if (r.rightTotal && !count(y, 1)) return { who: y, why: 'none' }
  return undefined
}
/** "1:1", "1:N", "N:1" or "M:N", the narrowest ratio that these lines still fit. */
export function ratioOf(left: string[], right: string[], pairs: Pair[]): string {
  const many = (all: string[], side: 0 | 1) => all.some((x) => pairs.filter((p) => p[side] === x).length > 1)
  const [l, r] = [many(right, 1), many(left, 0)]
  return l && r ? 'M:N' : l ? 'N:1' : r ? '1:N' : '1:1'
}

/* ------------------------------------------- three at once, or in pairs */

export type Fact = [string, string, string]
/** Cuts facts about three things into three lists of pairs, and puts the pairs together again. */
export function rejoin(facts: Fact[]): { pairs: [string, string][][]; back: Fact[]; extra: Fact[] } {
  const cut = (i: number, j: number) => [...new Map(facts.map((f) => [`${f[i]}|${f[j]}`, [f[i], f[j]] as [string, string]])).values()]
  const pairs = [cut(0, 1), cut(1, 2), cut(0, 2)]
  const back = pairs[0].flatMap(([a, b]) => pairs[1].filter((p) => p[0] === b).map((p): Fact => [a, b, p[1]])).filter((f) => pairs[2].some((p) => p[0] === f[0] && p[1] === f[2]))
  return { pairs, back, extra: back.filter((f) => !facts.some((g) => g.join('|') === f.join('|'))) }
}
