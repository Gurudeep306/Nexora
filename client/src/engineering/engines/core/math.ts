/*
  Deterministic maths for engine cores (CONTRACTS.md C1, RISKS.md R38).

  ECMAScript leaves Math.exp, Math.log, Math.pow and the like approximate, so
  browsers may differ in the last bit. Everything here is built only from
  operations the standard specifies exactly: + - * / on doubles (IEEE 754,
  round to nearest), comparisons, Math.floor, Math.round, Math.abs and
  integers. The same input therefore gives the same bits in every engine.

  Method (the classic one, as in fdlibm's e_exp.c and e_log.c, without their
  table tricks):
  - ln: split x = m · 2^k with m in [√½, √2), then
    ln m = 2·atanh(s) = 2(s + s³/3 + s⁵/5 + …) with s = (m − 1)/(m + 1).
  - exp: k = round(x / ln 2), r = x − k·ln 2 (ln 2 split in two parts so k·ln2hi
    is exact), exp r by its Taylor series, then times 2^k.
  Accuracy is within a few units in the last place of the true value, which the
  tests check against reference values.
*/

/** ln 2 in two parts (fdlibm's split): LN2_HI has trailing zero bits, so k · LN2_HI is exact for |k| < 2^11. */
const LN2_HI = 6.93147180369123816490e-1
const LN2_LO = 1.90821492927058770002e-10
const LN2 = LN2_HI + LN2_LO
const SQRT_HALF = 0.7071067811865476
const SQRT_TWO = 1.4142135623730951
const TWO_54 = 18014398509481984 // 2^54, exact

/** Natural logarithm. ln(0) = -Infinity; negative or NaN input gives NaN. */
export function ln(x: number): number {
  if (Number.isNaN(x) || x < 0) return Number.NaN
  if (x === 0) return Number.NEGATIVE_INFINITY
  if (x === Number.POSITIVE_INFINITY) return x
  let k = 0
  let m = x
  // Subnormals: scale up exactly first, so halving below never drops bits.
  if (m < 2.2250738585072014e-308) {
    m *= TWO_54
    k -= 54
  }
  // Bring m into [√½, √2) by exact multiplications by 2.
  while (m >= SQRT_TWO) {
    m /= 2
    k += 1
  }
  while (m < SQRT_HALF) {
    m *= 2
    k -= 1
  }
  const s = (m - 1) / (m + 1)
  const s2 = s * s
  // 2·(s + s³/3 + … + s^(2n+1)/(2n+1)), summed from the smallest term (Horner).
  let sum = 0
  for (let n = 15; n >= 1; n--) sum = (sum + 1 / (2 * n + 1)) * s2
  const lnm = 2 * s * (1 + sum)
  return k * LN2_HI + (k * LN2_LO + lnm)
}

/** e^x. Overflows to Infinity above about 709.78 and underflows to 0 below about −745.13. */
export function exp(x: number): number {
  if (Number.isNaN(x)) return x
  if (x > 709.782712893384) return Number.POSITIVE_INFINITY
  if (x < -745.1332191019412) return 0
  if (x === 0) return 1
  const k = Math.round(x / LN2)
  const r = x - k * LN2_HI - k * LN2_LO
  // Taylor series of e^r for |r| ≤ ln2/2, Horner form, enough terms for full double precision.
  let p = 1
  for (let n = 24; n >= 1; n--) p = 1 + (p * r) / n
  return scale2(p, k)
}

/** x · 2^k, by exact multiplications by 2 or ½; a subnormal result is rounded once. */
export function scale2(x: number, k: number): number {
  if (!Number.isInteger(k)) throw new TypeError(`scale2: k must be an integer, got ${k}`)
  // Results that end up subnormal are rounded once: scale to 2^(k+1074) (still
  // normal), then multiply by 2^-1074 (Number.MIN_VALUE, exact).
  if (k < -1000) return scale2(x, k + 1074) * Number.MIN_VALUE
  let v = x
  let n = k
  while (n > 0) {
    v *= 2
    n -= 1
  }
  while (n < 0) {
    v /= 2
    n += 1
  }
  return v
}

/** x^n for an integer n, by repeated squaring (deterministic; no Math.pow, no **). */
export function powInt(x: number, n: number): number {
  if (!Number.isInteger(n)) throw new TypeError(`powInt: n must be an integer, got ${n}`)
  let base = n < 0 ? 1 / x : x
  let e = Math.abs(n)
  let out = 1
  while (e > 0) {
    if (e % 2 === 1) out *= base
    base *= base
    e = Math.floor(e / 2)
  }
  return out
}

/** x^y for x > 0, as exp(y · ln x). */
export function pow(x: number, y: number): number {
  if (Number.isInteger(y)) return powInt(x, y)
  if (x < 0 || Number.isNaN(x)) return Number.NaN
  if (x === 0) return y > 0 ? 0 : Number.POSITIVE_INFINITY
  return exp(y * ln(x))
}

/*
  Fixed-point helpers: a quantity kept as an integer count of 1/scale units
  (for example money in paise with scale 100, or probabilities in millionths).
  Integer arithmetic below 2^53 is exact everywhere; rounding is Math.round,
  which the standard specifies exactly (ties go up).
*/

/** A number as an integer count of 1/scale units. */
export function toFixedUnits(x: number, scale: number): number {
  assertScale(scale)
  return Math.round(x * scale)
}

/** Back from fixed units to a number. */
export function fromFixedUnits(units: number, scale: number): number {
  assertScale(scale)
  return units / scale
}

/** (a · b) in fixed units of the same scale, rounded. */
export function fixedMul(a: number, b: number, scale: number): number {
  assertScale(scale)
  return Math.round((a * b) / scale)
}

/** (a / b) in fixed units of the same scale, rounded. */
export function fixedDiv(a: number, b: number, scale: number): number {
  assertScale(scale)
  if (b === 0) throw new RangeError('fixedDiv: division by zero')
  return Math.round((a * scale) / b)
}

function assertScale(scale: number): void {
  if (!Number.isSafeInteger(scale) || scale <= 0) throw new RangeError(`scale must be a positive integer, got ${scale}`)
}

export const LN_2 = LN2
