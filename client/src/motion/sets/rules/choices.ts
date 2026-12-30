/* Counting pairs of sets: each element chooses its place on its own. Places: 0 in neither, 1 only in A, 2 only in B, 3 in both. */
export const PLACES = [3, 1, 2, 0]
export const PLACE = ['in neither', 'only in A', 'only in B', 'in both']
/** What the allowed places say about A and B. */
export function rule(allowed: number[]): string {
  const no = (p: number) => !allowed.includes(p)
  if (!allowed.length) return 'No place is left'
  if (no(1) && no(2)) return no(0) ? 'A = B = S' : no(3) ? 'A = B = ∅' : 'A = B'
  const say = [no(1) && 'A ⊆ B', no(2) && 'B ⊆ A', no(3) && 'A ∩ B = ∅', no(0) && 'A ∪ B = S'].filter(Boolean)
  return say.length ? say.join(' and ') : 'Any A and any B'
}
export const count = (allowed: number[], n: number) => allowed.length ** n
/** Arrangement number `at`, counted like an odometer: the last element turns fastest. */
export function arrangement(allowed: number[], n: number, at: number): number[] {
  const out: number[] = []
  for (let i = 0, r = at; i < n; i++, r = Math.floor(r / allowed.length)) out.unshift(allowed[r % allowed.length])
  return out
}
export const numberOf = (allowed: number[], places: number[]) => places.reduce((r, p) => r * allowed.length + allowed.indexOf(p), 0)
export const setsOf = (places: number[]) => [1, 2].map((bit) => places.flatMap((p, i) => (p & bit ? [i + 1] : [])))
export const sup = (n: number) => [...String(n)].map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]).join('')
