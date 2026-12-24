import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import s from '../solutions/js'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  without: {
    'in-place': swap(s.without, ['return xs.toSpliced(i, 1);', 'xs.splice(i, 1);\n  return xs;']),
    'the-cut': swap(s.without, ['xs.toSpliced(i, 1)', 'xs.splice(i, 1)']),
    'by-value': swap(s.without, ['xs.toSpliced(i, 1)', 'xs.filter((x) => x !== xs[i])']),
  },
  versions: {
    'as-text': swap(s.versions, ['return a1 - b1 || a2 - b2;', 'return a.localeCompare(b);']),
    'one-number': swap(s.versions, ['return a1 - b1 || a2 - b2;', 'return Number(a) - Number(b);']),
    'first-part': swap(s.versions, ['a1 - b1 || a2 - b2', 'a1 - b1']),
  },
  rising: {
    'equal-ok': swap(s.rising, ['x <= xs[i - 1]', 'x < xs[i - 1]']),
    'the-number': swap(s.rising, ['"rising" : place', '"rising" : xs[place]']),
    'minus-one': swap(s.rising, ['place === -1 ? "rising" : place', 'place']),
  },
  'who-owes': {
    'last-only': swap(s['who-owes'], ['(sum[name] ?? 0) + Number(amount)', 'Number(amount)']),
    joined: swap(s['who-owes'], ['(sum[name] ?? 0) + Number(amount)', '(sum[name] ?? "") + amount']),
    unsorted: swap(s['who-owes'], ['b[1] - a[1]', 'a[1] - b[1]']),
  },
}
export default slips
