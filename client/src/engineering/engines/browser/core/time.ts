/*
  Calendar arithmetic on integers (proleptic Gregorian, UTC), so engine cores
  never use Date (lint rule C1: time comes in as an input). Algorithms from
  Howard Hinnant, "chrono-Compatible Low-Level Date Algorithms"
  (https://howardhinnant.github.io/date_algorithms.html), public domain.
*/

/** days since 1970-01-01 for a civil date (month 1–12) */
export function daysFromCivil(y: number, m: number, d: number): number {
  const yy = m <= 2 ? y - 1 : y
  const era = Math.floor(yy / 400)
  const yoe = yy - era * 400
  const mp = (m + 9) % 12
  const doy = Math.floor((153 * mp + 2) / 5) + d - 1
  const doe = yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy
  return era * 146097 + doe - 719468
}

/** the civil date (month 1–12) of a day count since 1970-01-01 */
export function civilFromDays(z: number): { y: number; m: number; d: number } {
  const zz = z + 719468
  const era = Math.floor(zz / 146097)
  const doe = zz - era * 146097
  const yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365)
  const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100))
  const mp = Math.floor((5 * doy + 2) / 153)
  const d = doy - Math.floor((153 * mp + 2) / 5) + 1
  const m = mp < 10 ? mp + 3 : mp - 9
  return { y: yoe + era * 400 + (m <= 2 ? 1 : 0), m, d }
}

/** ms since 1970 for a UTC civil time (month 1–12) */
export const utcMs = (y: number, m: number, d: number, h = 0, mi = 0, s = 0) => (daysFromCivil(y, m, d) * 86400 + h * 3600 + mi * 60 + s) * 1000

/** the UTC parts of a time in ms; weekday 0 = Sunday */
export function utcParts(ms: number) {
  const days = Math.floor(ms / 86400000)
  const secs = Math.floor((ms - days * 86400000) / 1000)
  const { y, m, d } = civilFromDays(days)
  return { y, m, d, h: Math.floor(secs / 3600), mi: Math.floor((secs % 3600) / 60), s: secs % 60, weekday: (((days + 4) % 7) + 7) % 7 }
}

/** whether y-m-d is a real day */
export const validDay = (y: number, m: number, d: number) => m >= 1 && m <= 12 && d >= 1 && civilFromDays(daysFromCivil(y, m, d)).d === d
