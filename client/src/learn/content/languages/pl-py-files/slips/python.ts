import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import s from '../solutions/python'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  kinds: {
    'by-split': swap(s.kinds, ['p.suffix.lower() or "none"', '"." + line.strip().lower().split(".")[-1] if "." in line else "none"']),
    capitals: swap(s.kinds, ['.lower()', '']),
  },
  size: {
    same: swap(s.size, ['len(text.encode("utf-8"))', 'len(text)']),
    break: swap(s.size, ['text.encode(', '(text + "\\n").encode(']),
  },
  class: {
    'as-zero': swap(s.class, ['s["mark"] for s in students if s.get("mark") is not None', 's.get("mark") or 0 for s in students']),
    'no-zero': swap(s.class, ['if s.get("mark") is not None', 'if s.get("mark")']),
  },
  'by-city': {
    glued: swap(s['by-city'], ['defaultdict(int)', 'defaultdict(str)'], ['int(row["amount"])', 'row["amount"]']),
    count: swap(s['by-city'], ['int(row["amount"])', '1']),
  },
}
export default slips
