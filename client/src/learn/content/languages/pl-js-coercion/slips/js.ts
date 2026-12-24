import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import s from '../solutions/js'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  double: {
    empty: swap(s.double, ['line.trim() === "" || ', '']),
    half: swap(s.double, ['Number(line)', 'parseFloat(line)']),
    zero: swap(s.double, ['line.trim() === "" || Number.isNaN(n)', '!n']),
  },
  own: {
    null: swap(s.own, ['  if (a === null || b === null) return false;\n', '']),
    strict: swap(s.own, ['  if (typeof a === typeof b) return a === b;\n', '  return a === b;\n']),
    always: swap(s.own, ['  if (typeof a === typeof b) return a === b;\n', '  if (a === b) return true;\n']),
  },
  settings: {
    or: swap(s.settings, ['s.size ??', 's.size ||'], ['s.name ??', 's.name ||'], ['s.dark ??', 's.dark ||']),
    pattern: swap(s.settings, ['  const size = s.size ?? 14;\n  const name = s.name ?? "guest";\n  const dark = s.dark ?? true;\n', '  const { size = 14, name = "guest", dark = true } = s;\n']),
  },
  time: {
    'no-pad': swap(s.time, ['String(this.m).padStart(2, "0")', 'this.m']),
    texts: swap(s.time, ['  valueOf() {\n    return this.h * 60 + this.m;\n  }\n', '']),
    hundred: swap(s.time, ['* 60', '* 100']),
  },
}
export default slips
