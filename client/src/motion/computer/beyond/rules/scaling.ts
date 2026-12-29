/*
  Computer Organisation, beyond: what happens to a chip when its transistors shrink (Dennard's rule), and why clocks
  stopped rising around 2005. Everything is relative to the first generation. No drawing here.
*/
export interface Generation {
  step: number
  /** Length of a transistor's side. */
  size: number
  voltage: number
  /** Transistors on the same area. */
  count: number
  clock: number
  /** Power of one transistor, C × V² × f. */
  each: number
  /** Power of the whole chip on the same area. */
  power: number
}
/**
 * Each step shrinks lengths by `by`. While the voltage falls as well, the power of the area stays the same. From the
 * step `stuck` on the voltage stays, because a transistor that switches at a lower one leaks too much. `hold` keeps
 * the clock from then on, which is what the industry chose.
 */
export function shrink(steps: number, o: { by?: number; stuck?: number; hold?: boolean } = {}): Generation[] {
  const by = o.by ?? 0.7
  const out: Generation[] = []
  let voltage = 1
  let clock = 1
  for (let step = 0; step <= steps; step++) {
    const free = o.stuck === undefined || step <= o.stuck
    if (step > 0) {
      if (free) voltage *= by
      if (free || !o.hold) clock /= by
    }
    const size = by ** step
    const count = 1 / size ** 2
    const each = size * voltage ** 2 * clock
    out.push({ step, size, voltage, count, clock, each, power: each * count })
  }
  return out
}
