/*
  Nexora Motion, discrete: sets inside sets. Reads {5, {6}, ∅} and answers ∈ and
  ⊆ exactly. The Python twin is _checks/dm/_lib03.py; tests/discrete-sets.test.js
  compares the two.
*/
export type Thing = string | Thing[]

export const isSet = (x: Thing): x is Thing[] => typeof x !== 'string'
/** One writing for equal things: repeats dropped, order fixed. */
export const same = (x: Thing): string => (isSet(x) ? `{${[...new Set(x.map(same))].sort().join(',')}}` : x)
export const isIn = (x: Thing, s: Thing) => isSet(s) && s.some((e) => same(e) === same(x))
export const isPart = (x: Thing, s: Thing) => isSet(x) && isSet(s) && x.every((e) => isIn(e, s))
export const write = (x: Thing): string => (isSet(x) ? (x.length ? `{${x.map(write).join(', ')}}` : '∅') : x)

export function readThing(text: string): Thing {
  const s = text.replace(/\s/g, '').replace(/[φϕ]/g, '∅')
  let i = 0
  const thing = (): Thing => {
    if (s[i] === '∅') return (i++, [])
    if (s[i] === '{') {
      i++
      const out: Thing[] = []
      while (s[i] !== '}') {
        const e = thing()
        if (!isIn(e, out)) out.push(e)
        if (s[i] === ',') {
          i++
          if (s[i] === '}') throw new Error('After a comma another element must follow.')
        } else if (s[i] !== '}') throw new Error(s[i] ? `Put a comma before “${s[i]}”.` : 'A brace is not closed.')
      }
      i++
      return out
    }
    const m = /^[A-Za-z0-9]{1,2}/.exec(s.slice(i))
    if (!m) throw new Error(s[i] ? `“${s[i]}” cannot stand there. Write a set such as {1, {2}}.` : 'Something is missing. Write a set such as {1, {2}}.')
    i += m[0].length
    return m[0]
  }
  const x = thing()
  if (i < s.length) throw new Error(`“${s[i]}” is one too many.`)
  return x
}
