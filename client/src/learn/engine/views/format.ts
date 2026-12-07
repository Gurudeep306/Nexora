export function fmt(v: unknown) {
  if (v === true) return 'T'
  if (v === false) return 'F'
  if (typeof v === 'number' && !Number.isInteger(v)) return v.toFixed(2)
  return String(v)
}
