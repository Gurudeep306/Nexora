/*
  Pure rules for the Ink fields (docs/redesign/01 §11.2). No imports, so
  tests/ink-kit.test.js reads this file directly.
*/

/** The counter under a field: "0/280", then "12 left" (with a warning tone) from 90% on. */
export function counterText(length: number, max: number): { text: string; near: boolean } {
  const left = max - length
  const near = max > 0 && length >= max * 0.9
  if (near) return { text: left === 1 ? '1 left' : `${Math.max(0, left)} left`, near }
  return { text: `${length}/${max}`, near }
}
