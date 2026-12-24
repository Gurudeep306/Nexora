/*
  Computer Networks, rules of keys: who can open what, how many keys a group needs, RSA and Diffie-Hellman with small
  numbers. No drawing here. Compared with content/gate-notes/_checks/cn/ch13_keys.py's way of working by tests/network-security.test.js.
*/
export type Person = 'Asha' | 'Ben'
export interface Key { of: Person; kind: 'public' | 'private' }
/** What one key of a pair locks, only the other one opens. Everybody has the public keys, only the owner has the private one. */
export const opens = (k: Key): Key => ({ of: k.of, kind: k.kind === 'public' ? 'private' : 'public' })
export const has = (who: string, k: Key) => k.kind === 'public' || who === k.of

export const pairKeys = (n: number) => (n * (n - 1)) / 2

export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a)
export const prime = (n: number) => n > 1 && Array.from({ length: Math.floor(Math.sqrt(n)) }, (_, i) => i + 1).every((d) => d === 1 || n % d)

/** base^exp mod n by squaring: one step for each bit of the exponent, highest first. */
export function power(base: number, exp: number, n: number) {
  let value = 1
  const steps = [...exp.toString(2)].map((bit) => {
    const square = (value * value) % n
    const from = value
    value = bit === '1' ? (square * base) % n : square
    return { bit, from, square, value }
  })
  return { value, steps }
}

/** d with e·d ≡ 1 (mod phi): the first k for which e divides k·phi + 1. */
export function inverse(e: number, phi: number) {
  if (gcd(e, phi) !== 1) throw new Error(`${e} and ${phi} have a common divisor, so there is no inverse.`)
  const tries: { k: number; sum: number; rest: number }[] = []
  for (let k = 0; ; k++) {
    const sum = k * phi + 1
    tries.push({ k, sum, rest: sum % e })
    if (sum % e === 0) return { d: sum / e, tries }
  }
}

export function rsa(p: number, q: number, e: number, m: number) {
  const n = p * q
  const phi = (p - 1) * (q - 1)
  const { d } = inverse(e, phi)
  const c = power(m, e, n).value
  return { n, phi, d, k: (e * d - 1) / phi, c, back: power(c, d, n).value }
}

/** p and q from n and phi(n): their sum is n - phi + 1. */
export function factors(n: number, phi: number) {
  const sum = n - phi + 1
  const square = sum * sum - 4 * n
  const root = Math.round(Math.sqrt(square))
  if (square < 0 || root * root !== square || (sum + root) % 2) throw new Error('These two numbers do not belong together.')
  return { sum, square, root, p: (sum + root) / 2, q: (sum - root) / 2 }
}

export function diffieHellman(p: number, g: number, a: number, b: number) {
  const A = power(g, a, p).value
  const B = power(g, b, p).value
  return { A, B, key: power(B, a, p).value, same: power(A, b, p).value }
}
