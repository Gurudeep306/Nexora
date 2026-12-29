/*
  Computer Organisation, beyond: one job, given to every generation. Each speed is a published figure with its source
  in docs/gate/coa/BEYOND.md; everything else (how long a million additions take, how many times faster) is worked out.
*/
export interface Era {
  id: string
  name: string
  year: number
  /** What the switch is made of. */
  part: string
  /** Seconds for one addition. */
  add: number
  /** The key of its source in BEYOND.md. */
  source: string
}
export const ERAS: Era[] = [
  { id: 'z3', name: 'Zuse Z3', year: 1941, part: 'relay', add: 0.8, source: 'z3' },
  { id: 'mark1', name: 'Harvard Mark I', year: 1944, part: 'relays and shafts', add: 1 / 3, source: 'mark1' },
  { id: 'eniac', name: 'ENIAC', year: 1945, part: 'valve', add: 200e-6, source: 'eniac' },
]

/** Seconds for `n` additions, one after another. */
export const timeFor = (n: number, era: Era) => n * era.add
export const timesFaster = (slow: Era, fast: Era) => slow.add / fast.add

/** "9 days 6 h", "3 min 20 s", "200 µs": the two largest units, for a person. */
export function human(seconds: number): string {
  if (seconds < 1) {
    for (const [unit, size] of [['ms', 1e-3], ['µs', 1e-6], ['ns', 1e-9]] as const) if (seconds >= size * 0.9995) return `${Number((seconds / size).toPrecision(3))} ${unit}`
    return `${Number((seconds / 1e-12).toPrecision(3))} ps`
  }
  let left = Math.round(seconds)
  const out: string[] = []
  for (const [unit, size] of [['day', 86400], ['h', 3600], ['min', 60], ['s', 1]] as const) {
    const n = Math.floor(left / size)
    left -= n * size
    if (n) out.push(`${n} ${unit}${unit === 'day' && n > 1 ? 's' : ''}`)
    else if (out.length) break
    if (out.length === 2) break
  }
  return out.join(' ')
}

/** Transistors on one chip, as published for each. */
export const CHIPS: { name: string; year: number; transistors: number; kind: 'cpu' | 'gpu' | 'soc' }[] = [
  { name: 'Intel 4004', year: 1971, transistors: 2300, kind: 'cpu' },
  { name: 'Intel 8086', year: 1978, transistors: 29_000, kind: 'cpu' },
  { name: 'Intel 80386', year: 1985, transistors: 275_000, kind: 'cpu' },
  { name: 'Intel 80486', year: 1989, transistors: 1_180_235, kind: 'cpu' },
  { name: 'Pentium', year: 1993, transistors: 3_100_000, kind: 'cpu' },
  { name: 'Pentium 4', year: 2000, transistors: 42_000_000, kind: 'cpu' },
  { name: 'GeForce 8800', year: 2006, transistors: 681_000_000, kind: 'gpu' },
  { name: 'Core i7', year: 2008, transistors: 731_000_000, kind: 'cpu' },
  { name: 'Apple M1', year: 2020, transistors: 16_000_000_000, kind: 'soc' },
  { name: 'Apple M4', year: 2024, transistors: 28_000_000_000, kind: 'soc' },
]
/** Years for one doubling between two chips. */
export const doubling = (a: { year: number; transistors: number }, b: { year: number; transistors: number }) =>
  (b.year - a.year) / Math.log2(b.transistors / a.transistors)

/** Picojoules at 45 nm (Horowitz, ISSCC 2014): moving a number costs far more than working with it. */
export const ENERGY = { 'add 32': 0.1, 'multiply 32': 3.1, 'float add 32': 0.9, 'float multiply 32': 3.7, 'read 8 KB SRAM': 5, 'read DRAM': 640 } as const
