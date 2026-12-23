/*
  DNS, worked out: which zones a name passes, who asks whom in the two modes,
  and what a resolver's cache saves. Pure rules, no drawing. The number of pairs
  and RTTs is compared with content/gate-notes/_checks/cn/_libapp.py in
  tests/network-app.test.js.
  Exports: zonesOf, readName, lookup, pairs, visits, follow, reverseName.
*/

/** "www.example.com" → [".", "com", "example.com"]: with every label to the right of the host a zone of its own. */
export function zonesOf(name: string): string[] {
  const labels = name.split('.')
  return ['.', ...labels.slice(1).map((_, i) => labels.slice(labels.length - 1 - i).join('.'))]
}

export function readName(text: string): string {
  const name = text.trim().toLowerCase().replace(/\.$/, '')
  const labels = name.split('.')
  if (labels.length < 3 || labels.length > 5) throw new Error('Write a name with 3 to 5 parts, such as www.example.com.')
  if (!labels.every((l) => /^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/.test(l))) throw new Error('Each part has letters, digits and hyphens, and does not start or end with a hyphen.')
  if (name.length > 28) throw new Error('Use a name of at most 28 characters.')
  return name
}

export type Mode = 'iterative' | 'recursive'
export interface Ask {
  from: string
  to: string
  kind: 'query' | 'referral' | 'answer'
  /** For a referral: the zone whose server to ask next. */
  next?: string
}
/** The messages in order. `known` zones from the root are skipped, because their servers are in the cache; all of them and one more: the answer itself. */
export function lookup(zones: string[], mode: Mode, known = 0): Ask[] {
  const out: Ask[] = [{ from: 'host', to: 'resolver', kind: 'query' }]
  const todo = zones.slice(known)
  if (mode === 'iterative')
    todo.forEach((z, i) => {
      out.push({ from: 'resolver', to: z, kind: 'query' })
      out.push(todo[i + 1] ? { from: z, to: 'resolver', kind: 'referral', next: todo[i + 1] } : { from: z, to: 'resolver', kind: 'answer' })
    })
  else {
    const chain = ['resolver', ...todo]
    for (let i = 1; i < chain.length; i++) out.push({ from: chain[i - 1], to: chain[i], kind: 'query' })
    for (let i = chain.length - 1; i > 0; i--) out.push({ from: chain[i], to: chain[i - 1], kind: 'answer' })
  }
  out.push({ from: 'resolver', to: 'host', kind: 'answer' })
  return out
}

/** Queries sent by the resolver and the servers, without the host's own. */
export const pairs = (asks: Ask[]) => asks.filter((a) => a.kind === 'query' && a.from !== 'host').length

/* ----------------------------------------------------------------- cache */

export interface Entry {
  /** A zone whose server is known, or a whole name whose address is known. */
  of: string
  type: 'NS' | 'A'
  until: number
}
export interface Visit {
  at: number
  name: string
  /** What the cache held for this name, the best first; undefined when only the root is known. */
  found?: Entry
  /** Zones asked. */
  asked: string[]
  /** The cache afterwards, without what has run out. */
  cache: Entry[]
}
export interface Ttl {
  ns: number
  a: number
}
/** A resolver that remembers. Every referral and every answer is kept for its TTL; the root servers are always known. */
export function visits(list: { at: number; name: string }[], ttl: Ttl): Visit[] {
  let cache: Entry[] = []
  return list.map(({ at, name }) => {
    cache = cache.filter((e) => e.until > at)
    const zones = zonesOf(name)
    const address = cache.find((e) => e.type === 'A' && e.of === name)
    if (address) return { at, name, found: address, asked: [], cache: cache.slice() }
    let first = 0
    let found: Entry | undefined
    zones.forEach((z, i) => {
      const e = cache.find((x) => x.type === 'NS' && x.of === z)
      if (e) [first, found] = [i, e]
    })
    const asked = zones.slice(first)
    for (const z of asked.slice(1)) cache.push({ of: z, type: 'NS', until: at + ttl.ns })
    cache.push({ of: name, type: 'A', until: at + ttl.a })
    return { at, name, found, asked, cache: cache.slice() }
  })
}

/* --------------------------------------------------------------- records */

export interface Record_ {
  name: string
  type: 'A' | 'AAAA' | 'CNAME' | 'MX' | 'NS' | 'PTR'
  value: string
}
/** The rows a question touches, in order: a CNAME sends the search on to another name. */
export function follow(zone: Record_[], name: string, type: Record_['type']): { hits: number[]; answer: string[] } {
  const hits: number[] = []
  for (let hop = 0; hop < 8; hop++) {
    const direct = zone.flatMap((r, i) => (r.name === name && r.type === type ? [i] : []))
    if (direct.length) return { hits: [...hits, ...direct], answer: direct.map((i) => zone[i].value) }
    const alias = zone.findIndex((r) => r.name === name && r.type === 'CNAME')
    if (alias < 0) return { hits, answer: [] }
    hits.push(alias)
    name = zone[alias].value
  }
  throw new Error('The aliases run in a circle.')
}

export function reverseName(address: string): string {
  const parts = address.trim().split('.')
  if (parts.length !== 4 || !parts.every((p) => /^(0|[1-9]\d{0,2})$/.test(p) && Number(p) < 256)) throw new Error('Write an IPv4 address, such as 198.51.100.80.')
  return [...parts.reverse(), 'in-addr', 'arpa'].join('.')
}
