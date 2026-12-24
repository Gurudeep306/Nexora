import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import s from '../solutions/js'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  get: {
    crash: swap(s.get, ['now?.[step]', 'now[step]']),
    floor: swap(s.get, ['now ?? "-"', 'now || "-"']),
    'in-one': swap(s.get, ['  let now = o;\n  for (const step of path.split(".")) {\n    now = now?.[step];\n  }\n  return now ?? "-";', '  return o[path] ?? "-";']),
  },
  alike: {
    arrows: swap(s.alike, ['  if (a === b) return true;\n', '  return a === b;\n']),
    text: swap(s.alike, ['  if (a === b) return true;\n', '  return JSON.stringify(a) === JSON.stringify(b);\n']),
    more: swap(s.alike, ['  if (keys.length !== Object.keys(b).length) return false;\n', '']),
    null: swap(s.alike, ['  if (a === null || b === null) return false;\n', '']),
  },
  timer: {
    'one-digit': swap(s.timer, ['String(s).padStart(2, "0")', 's']),
    glued: swap(s.timer, ['value.split(":").map(Number)', 'value.split(":")']),
    'only-get': swap(s.timer, ['  set text(value) {\n    const [m, s] = value.split(":").map(Number);\n    this.seconds = m * 60 + s;\n  },\n', '']),
  },
  cheap: {
    pairs: swap(s.cheap, ['Object.fromEntries(pairs)', 'pairs']),
    less: swap(s.cheap, ['p <= money', 'p < money']),
    first: swap(s.cheap, ['pairs.toSorted((a, b) => a[1] - b[1])', 'pairs']),
  },
}
export default slips
