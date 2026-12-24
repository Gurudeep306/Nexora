import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import s from '../solutions/js'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  recent: {
    'no-move': swap(s.recent, ['  recent.delete(w);\n', '']),
    'first-three': swap(s.recent, ['  recent.delete(w);\n  recent.add(w);\n', '  if (recent.size < 3) recent.add(w);\n']),
    doubles: swap(s.recent, ['const recent = new Set();\n', 'let recent = [];\n'], ['  recent.delete(w);\n  recent.add(w);\n  if (recent.size > 3) {\n    const [oldest] = recent;\n    recent.delete(oldest);\n  }\n', '  recent.push(w);\n  recent = recent.slice(-3);\n']),
  },
  squares: {
    arrays: swap(s.squares, ['col + " " + row', '[col, row]'], ['rows[0][0]', 'rows[0][0].join(" ")']),
    glued: swap(s.squares, ['col + " " + row', '"" + col + row']),
  },
  friends: {
    'only-first': swap(s.friends, ['symmetricDifference', 'difference']),
    blank: swap(s.friends, [' || "-"', '']),
  },
  memo: {
    'every-time': swap(s.memo, ['  if (!known.has(cart)) known.set(cart, total(cart));\n', '  known.set(cart, total(cart));\n']),
    'one-answer': swap(s.memo, ['known.has(cart)', 'known.has(known)'], ['known.set(cart, total(cart))', 'known.set(known, total(cart))'], ['known.get(cart)', 'known.get(known)']),
  },
}
export default slips
