/* Expressions over the sets A, B and C, read region by region. A region is a number: 1 is inside A, 2 inside B, 4 inside C, and their sums. */
export type Op = '∪' | '∩' | '−' | 'Δ'
export type SetExpr = { k: 'set'; name: string } | { k: 'not'; of: SetExpr } | { k: Op; a: SetExpr; b: SetExpr }
const LETTER = 'ABC'

export function readSet(source: string): SetExpr {
  const s = source.replace(/\s+/g, '').replace(/[-\\–]/g, '−').replace(/['’ᶜ]/g, '′').replace(/[△∆⊕]/g, 'Δ').replace(/U/g, '𝑈')
  const t = [...s]
  let i = 0
  const bad = (m: string): never => { throw new Error(m) }
  const one = (): SetExpr => {
    const c = t[i++]
    let e: SetExpr
    if (c === '(') { e = line(); if (t[i++] !== ')') bad('A bracket is not closed.') }
    else if (c && LETTER.includes(c)) e = { k: 'set', name: c }
    else if (c === '∅' || c === '𝑈') e = { k: 'set', name: c === '∅' ? '∅' : 'U' }
    else return bad(c ? `“${c}” cannot stand here. Use A, B, C, ∅, U and the signs.` : 'Something is missing at the end.')
    while (t[i] === '′') { i++; e = { k: 'not', of: e } }
    return e
  }
  const line = (): SetExpr => {
    let e = one()
    let last = ''
    while (t[i] && '∪∩−Δ'.includes(t[i])) {
      const op = t[i++] as Op
      if (last && (last !== op || op === '−')) bad('Put brackets, so that it is clear what comes first.')
      last = op
      e = { k: op, a: e, b: one() }
    }
    return e
  }
  if (!t.length) bad('Write something first.')
  const e = line()
  if (i < t.length) bad(t[i] === ')' ? 'There is one bracket too many.' : `Put a sign before “${t[i]}”.`)
  return e
}
export const inside = (e: SetExpr, region: number): boolean => {
  switch (e.k) {
    case 'set': return e.name === 'U' || (e.name !== '∅' && !!(region & (1 << LETTER.indexOf(e.name))))
    case 'not': return !inside(e.of, region)
    case '∪': return inside(e.a, region) || inside(e.b, region)
    case '∩': return inside(e.a, region) && inside(e.b, region)
    case '−': return inside(e.a, region) && !inside(e.b, region)
    case 'Δ': return inside(e.a, region) !== inside(e.b, region)
  }
}
export function setText(e: SetExpr, top = true): string {
  if (e.k === 'set') return e.name
  if (e.k === 'not') return `${setText(e.of, false)}′`
  const side = (x: SetExpr, left: boolean) => setText(x, left && x.k === e.k && e.k !== '−')
  const s = `${side(e.a, true)} ${e.k} ${side(e.b, false)}`
  return top ? s : `(${s})`
}
export const lettersOf = (e: SetExpr): string[] => (e.k === 'set' ? (LETTER.includes(e.name) ? [e.name] : []) : e.k === 'not' ? lettersOf(e.of) : [...new Set([...lettersOf(e.a), ...lettersOf(e.b)])].sort())
/** The parts from the inside out; the last is the whole. Bare letters are left out unless there is nothing else. */
export function partsOf(e: SetExpr): SetExpr[] {
  const out: SetExpr[] = []
  const go = (x: SetExpr) => {
    if (x.k === 'set') return
    if (x.k === 'not') go(x.of)
    else { go(x.a); go(x.b) }
    if (!out.some((o) => setText(o) === setText(x))) out.push(x)
  }
  go(e)
  return out.length ? out : [e]
}
export const regionsOf = (e: SetExpr, sets: number) => Array.from({ length: 2 ** sets }, (_, r) => r).filter((r) => inside(e, r))
/** In words, where a part is. */
export function wordsOf(e: SetExpr): string {
  const n = (x: SetExpr) => setText(x, false)
  switch (e.k) {
    case 'set': return e.name === 'U' ? 'everything' : e.name === '∅' ? 'nothing' : `everything in ${e.name}`
    case 'not': return `everything outside ${n(e.of)}`
    case '∪': return `in ${n(e.a)} or in ${n(e.b)}, or in both`
    case '∩': return `in ${n(e.a)} and in ${n(e.b)} at once`
    case '−': return `in ${n(e.a)} but not in ${n(e.b)}`
    case 'Δ': return `in exactly one of ${n(e.a)} and ${n(e.b)}`
  }
}
/** How the two sides stand to each other, whatever the sets are. */
export function compare(a: SetExpr, b: SetExpr, sets: number) {
  const all = Array.from({ length: 2 ** sets }, (_, r) => r)
  const [left, right] = [all.filter((r) => inside(a, r) && !inside(b, r)), all.filter((r) => inside(b, r) && !inside(a, r))]
  return { left, right, same: !left.length && !right.length }
}
export const place = (region: number, sets: number) => {
  const [on, off] = [[...LETTER].slice(0, sets).filter((_, i) => region & (1 << i)), [...LETTER].slice(0, sets).filter((_, i) => !(region & (1 << i)))]
  const and = (l: string[]) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l.at(-1)}`)
  return !on.length ? `outside ${and(off)}` : !off.length ? `in ${and(on)}` : `in ${and(on)}, not in ${off.join(' or ')}`
}
