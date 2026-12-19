/** Share of a ProgressRule that is written, clamped to 0…1 (bad input counts as nothing written). */
export function progressShare(value: number, max: number): number {
  if (!Number.isFinite(value) || !Number.isFinite(max) || max <= 0) return 0
  return Math.min(1, Math.max(0, value / max))
}

const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1))

/** The visible label and the screen-reader text of a ProgressRule (01 §9.4). */
export function progressText(value: number, max: number, unit?: string, indeterminate = false): { label: string; aria: string; done: boolean } {
  if (indeterminate) return { label: 'Working…', aria: 'Working…', done: false }
  const done = progressShare(value, max) >= 1
  if (done) return { label: 'Done', aria: `Done${unit ? `, ${fmt(max)} ${unit}` : ''}`, done }
  const base = `${fmt(Math.max(0, value))} of ${fmt(max)}`
  return { label: base, aria: unit ? `${base} ${unit}` : base, done }
}
