import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import s from '../solutions/python'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  collatz: {
    'no-one': swap(s.collatz, ['    yield n\n    while n != 1:\n        n = n // 2 if n % 2 == 0 else 3 * n + 1\n        yield n', '    while n != 1:\n        yield n\n        n = n // 2 if n % 2 == 0 else 3 * n + 1']),
    'no-start': swap(s.collatz, ['    yield n\n    while', '    while']),
  },
  ratio: {
    dry: swap(s.ratio, ['    marks = list(marks)\n    average = sum(marks) / len(marks)', '    total = count = 0\n    for m in marks:\n        total += m\n        count += 1\n    average = total / count']),
    'at-least': swap(s.ratio, ['m > average', 'm >= average']),
  },
  average: {
    'ignores-end': swap(s.average, ['            return\n', '            continue\n']),
    'only-last': swap(s.average, ['        yield total / count', '    yield total / count']),
  },
  flat: {
    'one-level': swap(s.flat, ['            yield from flat(part)', '            yield from (p for p in (part if isinstance(part, list) else [part]) if not isinstance(p, list))']),
    backwards: swap(s.flat, ['for part in x', 'for part in reversed(x)']),
  },
}
export default slips
