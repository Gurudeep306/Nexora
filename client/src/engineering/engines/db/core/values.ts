/*
  Values and their order, as PostgreSQL defines them for the types the model
  has: integer and bigint (whole numbers), double precision and numeric
  (numbers with a fraction; numeric is kept as a double in the model, see
  README), text and boolean. NULL is JavaScript null.

  Sorting follows PostgreSQL's defaults: NULL sorts after every value in
  ascending order (NULLS LAST) and first in descending order. Text compares
  by code point (PostgreSQL's "C" collation).
*/
import type { SqlType, Value } from './storage.ts'

export class SqlError extends Error {
  /** the SQLSTATE PostgreSQL would give (https://www.postgresql.org/docs/current/errcodes-appendix.html) */
  code: string
  constructor(code: string, message: string) {
    super(message)
    this.code = code
    this.name = 'SqlError'
  }
}

export const isNumeric = (t: SqlType) => t === 'integer' || t === 'bigint' || t === 'double' || t === 'numeric'
export const isInteger = (t: SqlType) => t === 'integer' || t === 'bigint'

/** compare two non-null values of comparable types: -1, 0 or 1 */
export function compareNonNull(a: Value, b: Value): number {
  if (typeof a === 'number' && typeof b === 'number') return a < b ? -1 : a > b ? 1 : 0
  if (typeof a === 'string' && typeof b === 'string') {
    // code point order (the "C" collation)
    const x = [...a]
    const y = [...b]
    for (let i = 0; i < Math.min(x.length, y.length); i++) {
      const d = x[i].codePointAt(0)! - y[i].codePointAt(0)!
      if (d) return d < 0 ? -1 : 1
    }
    return x.length === y.length ? 0 : x.length < y.length ? -1 : 1
  }
  if (typeof a === 'boolean' && typeof b === 'boolean') return a === b ? 0 : a ? 1 : -1
  throw new SqlError('42883', `cannot compare ${typeof a} with ${typeof b}`)
}

/** sort order for ORDER BY and indexes: NULLs last ascending (first descending) unless told otherwise */
export function compareForSort(a: Value, b: Value, desc = false, nullsFirst = desc): number {
  if (a === null || b === null) {
    if (a === b) return 0
    // where NULLs go does not depend on the direction once nullsFirst is known
    if (a === null) return nullsFirst ? -1 : 1
    return nullsFirst ? 1 : -1
  }
  const c = compareNonNull(a, b)
  return desc ? -c : c
}

/** compare whole keys (lists of values), column by column, NULLs last */
export function compareKeys(a: readonly Value[], b: readonly Value[]): number {
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    const c = compareForSort(a[i], b[i])
    if (c) return c
  }
  return a.length - b.length
}

/** equality for GROUP BY, DISTINCT and hash joins: NULLs group together (they are "not distinct") */
export function sameGroup(a: Value, b: Value): boolean {
  if (a === null || b === null) return a === b
  return compareNonNull(a, b) === 0
}

/** a key for hashing rows of values (GROUP BY, DISTINCT, hash join): equal values give equal keys */
export function hashKey(values: readonly Value[]): string {
  return values.map((v) => (v === null ? 'N' : typeof v === 'number' ? `n${Object.is(v, -0) ? 0 : v}` : typeof v === 'boolean' ? (v ? 'T' : 'F') : `s${v.length}:${v}`)).join('|')
}
