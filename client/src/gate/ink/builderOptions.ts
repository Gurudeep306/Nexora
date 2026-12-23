/*
  The choices of "Build a mock" (04 §3.4) and how they are kept in the
  address, so a shared link opens the builder filled in:
  /gate/tests/build?subjects=os&topics=db/sql&bank=&from=&types=&each=&years=
  &figures=&right=&level=&marks= (or &count=)&minutes=&spread=&negative=
  Pure, tested by tests/gate-mock-builder.test.js.
*/
export interface Option<T extends string> {
  value: T
  label: string
}

export const FROM = [
  { value: 'all', label: 'Any' },
  { value: 'unseen', label: 'Not tried yet' },
  { value: 'mistakes', label: 'Got wrong' },
  { value: 'weak', label: 'Weak topics' },
  { value: 'saved', label: 'Saved' },
] as const satisfies Option<string>[]
export const BANKS = [
  { value: 'both', label: 'Both' },
  { value: 'past', label: 'Past papers' },
  { value: 'mock', label: 'Nexora mocks' },
] as const satisfies Option<string>[]
export const EACH = [
  { value: 'any', label: 'Any' },
  { value: '1', label: '1 mark' },
  { value: '2', label: '2 marks' },
] as const satisfies Option<string>[]
export const FIGURES = [
  { value: 'any', label: 'Any' },
  { value: 'with', label: 'With a figure' },
  { value: 'without', label: 'Without' },
] as const satisfies Option<string>[]
export const RIGHT = [
  { value: 'any', label: 'Any' },
  { value: 'low', label: 'Under 30%' },
  { value: 'mid', label: '30 to 60%' },
  { value: 'high', label: 'Over 60%' },
] as const satisfies Option<string>[]
export const LEVELS = [
  { value: 'any', label: 'Any' },
  { value: 'easier', label: 'Easier' },
  { value: 'medium', label: 'Medium' },
  { value: 'harder', label: 'Harder' },
] as const satisfies Option<string>[]
export const TYPES = [
  { value: 'MCQ', label: 'MCQ' },
  { value: 'MSQ', label: 'MSQ' },
  { value: 'NAT', label: 'Numerical' },
] as const satisfies Option<string>[]
export type QType = (typeof TYPES)[number]['value']

/** The address keys of the filters, cleared together by "Clear all". */
export const FILTER_KEYS = ['bank', 'from', 'types', 'each', 'years', 'figures', 'right', 'level'] as const

export const list = (v: string | null) => (v ?? '').split(',').map((s) => s.trim()).filter(Boolean)
const pick = <T extends string>(v: string | null, options: readonly Option<T>[]): T => options.find((o) => o.value === v)?.value ?? options[0]!.value

export interface Filters {
  bank: (typeof BANKS)[number]['value']
  from: (typeof FROM)[number]['value']
  each: (typeof EACH)[number]['value']
  figures: (typeof FIGURES)[number]['value']
  right: (typeof RIGHT)[number]['value']
  level: (typeof LEVELS)[number]['value']
  types: QType[]
  years: [number, number]
}

export function readFilters(p: URLSearchParams, all: [number, number]): Filters {
  const yr = list(p.get('years')).map(Number)
  const types = TYPES.map((t) => t.value).filter((t) => list(p.get('types')).includes(t))
  return {
    bank: pick(p.get('bank'), BANKS),
    from: pick(p.get('from'), FROM),
    each: pick(p.get('each'), EACH),
    figures: pick(p.get('figures'), FIGURES),
    right: pick(p.get('right'), RIGHT),
    level: pick(p.get('level'), LEVELS),
    types: types.length ? types : TYPES.map((t) => t.value),
    years: yr.length === 2 && yr[0]! <= yr[1]! ? [Math.max(all[0], yr[0]!), Math.min(all[1], yr[1]!)] : all,
  }
}

/** The filters that are on, in words, each with the address key that turns it off. */
export function filtersOn(f: Filters, all: [number, number]): { key: (typeof FILTER_KEYS)[number]; label: string }[] {
  const of = <T extends string>(options: readonly Option<T>[], v: T) => options.find((o) => o.value === v)!.label
  const out: { key: (typeof FILTER_KEYS)[number]; label: string }[] = []
  if (f.from !== 'all') out.push({ key: 'from', label: of(FROM, f.from) })
  if (f.bank !== 'both') out.push({ key: 'bank', label: of(BANKS, f.bank) })
  if (f.types.length < TYPES.length) out.push({ key: 'types', label: f.types.map((t) => of(TYPES, t)).join(', ') })
  if (f.each !== 'any') out.push({ key: 'each', label: `${of(EACH, f.each)} each` })
  if (f.years[0] !== all[0] || f.years[1] !== all[1]) out.push({ key: 'years', label: f.years[0] === f.years[1] ? String(f.years[0]) : `${f.years[0]} to ${f.years[1]}` })
  if (f.level !== 'any') out.push({ key: 'level', label: `${of(LEVELS, f.level)} level` })
  if (f.figures !== 'any') out.push({ key: 'figures', label: f.figures === 'with' ? 'With a figure' : 'Without a figure' })
  if (f.right !== 'any') out.push({ key: 'right', label: `${of(RIGHT, f.right)} got it right` })
  return out
}
