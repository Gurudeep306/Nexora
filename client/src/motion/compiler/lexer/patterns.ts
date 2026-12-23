/*
  Nexora Motion, compiler, chapter 2: token patterns and longest match. A
  pattern is written as in GATE papers: a?(b|c)*a, digit+, letter(letter|digit)*,
  classes such as [a-z], and \ before a sign that is meant as itself.
  tests/compiler-scanner.test.js compares it with JavaScript's own matcher and
  with content/gate-notes/_checks/cd/_lib02.py.
*/
export interface Rule {
  name: string
  pattern: string
  /** Cut off and thrown away (blanks). */
  skip?: boolean
}
/** One state of the pattern's NFA: the characters it reads, or free moves. */
interface Node {
  on?: (c: string) => boolean
  to: number[]
}
export interface Machine {
  nodes: Node[]
  start: number
  end: number
}

const NAMED: Record<string, string> = { letter: '[A-Za-z]', digit: '[0-9]', blank: '[ ]' }

/** The NFA of a pattern. Every state can reach the end, so a run is dead exactly when its set is empty. */
export function compile(pattern: string): Machine {
  const s = pattern.replace(/\b(letter|digit|blank)\b/g, (w) => NAMED[w])
  const nodes: Node[] = []
  const add = (to: number[] = [], on?: Node['on']) => nodes.push({ to, on }) - 1
  let at = 0
  type Part = [number, number]
  const alt = (): Part => {
    const first = cat()
    if (s[at] !== '|') return first
    const parts = [first]
    while (s[at] === '|') {
      at++
      parts.push(cat())
    }
    const end = add()
    for (const p of parts) nodes[p[1]].to.push(end)
    return [add(parts.map((p) => p[0])), end]
  }
  const cat = (): Part => {
    let out: Part | null = null
    while (at < s.length && s[at] !== '|' && s[at] !== ')') {
      const p = post()
      if (out) nodes[out[1]].to.push(p[0])
      out = out ? [out[0], p[1]] : p
    }
    if (!out) {
      const e = add()
      out = [e, e]
    }
    return out
  }
  const post = (): Part => {
    let p = atom()
    while ('*+?'.includes(s[at] ?? '-')) {
      const op = s[at++]
      const end = add()
      const start = add(op === '+' ? [p[0]] : [p[0], end])
      nodes[p[1]].to.push(end)
      if (op !== '?') nodes[p[1]].to.push(p[0])
      p = [start, end]
    }
    return p
  }
  const one = (on: Node['on']): Part => {
    const end = add()
    return [add([end], on), end]
  }
  const atom = (): Part => {
    const c = s[at++]
    if (c === '(') {
      const p = alt()
      if (s[at++] !== ')') throw new Error('One bracket of the pattern is never closed.')
      return p
    }
    if (c === '[') {
      const close = s.indexOf(']', at)
      const set = new Set<string>()
      for (let i = at; i < close; i++)
        if (s[i + 1] === '-' && i + 2 < close) {
          for (let k = s.charCodeAt(i); k <= s.charCodeAt(i + 2); k++) set.add(String.fromCharCode(k))
          i += 2
        } else set.add(s[i])
      at = close + 1
      return one((x) => set.has(x))
    }
    const x = c === '\\' ? s[at++] : c
    return one((y) => y === x)
  }
  const [start, end] = alt()
  if (at < s.length) throw new Error('The pattern has one closing bracket too many.')
  return { nodes, start, end }
}

const free = (m: Machine, set: Iterable<number>) => {
  const out = new Set(set)
  for (const n of out) if (!m.nodes[n].on) for (const t of m.nodes[n].to) out.add(t)
  return out
}
export const begin = (m: Machine) => free(m, [m.start])
export const read = (m: Machine, set: Set<number>, c: string) => free(m, [...set].filter((n) => m.nodes[n].on?.(c)).flatMap((n) => m.nodes[n].to))
/** Can another character still be read? */
export const alive = (m: Machine, set: Set<number>) => [...set].some((n) => m.nodes[n].on)

/** What one rule sees from a place: after each character, is it still running, and is it a whole match? */
export interface Race {
  /** For each character read until the last rule died: per rule, 'dead', 'open' or 'match'. */
  rows: ('dead' | 'open' | 'match')[][]
  /** Per rule, the length of its longest match (0 when it has none). */
  best: number[]
}
export function race(machines: Machine[], s: string, from: number): Race {
  let sets = machines.map(begin)
  const best = machines.map(() => 0)
  const rows: Race['rows'] = []
  for (let i = from; i < s.length; i++) {
    sets = sets.map((x, k) => read(machines[k], x, s[i]))
    rows.push(sets.map((x, k) => (x.has(machines[k].end) ? 'match' : x.size ? 'open' : 'dead')))
    sets.forEach((x, k) => x.has(machines[k].end) && (best[k] = i - from + 1))
    if (sets.every((x) => !x.size)) break
  }
  return { rows, best }
}

export interface Cut {
  rule: Rule
  text: string
  at: number
}
/** The whole input by longest match, then by the earlier rule. `stuck` is the place where no rule matches. */
export function cutAll(rules: Rule[], s: string): { cuts: Cut[]; stuck: number | null } {
  const ms = rules.map((r) => compile(r.pattern))
  const cuts: Cut[] = []
  let at = 0
  while (at < s.length) {
    const { best } = race(ms, s, at)
    const n = Math.max(...best)
    if (!n) return { cuts, stuck: at }
    cuts.push({ rule: rules[best.indexOf(n)], text: s.slice(at, at + n), at })
    at += n
  }
  return { cuts, stuck: null }
}
