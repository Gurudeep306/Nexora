import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import s from '../solutions/python'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  bill: {
    left: swap(s.bill, [':>8.2f', ':<8.2f']),
    short: swap(s.bill, ['{float(price):>8.2f}', '{price:>8}']),
  },
  spent: {
    digits: swap(s.spent, ['\\d+', '\\d']),
    words: prog`
text = input()
print(sum(int(w) for w in text.split() if w.isdigit()))
`,
  },
  hide: {
    'too-long': swap(s.hide, ['\\b\\d{8}(\\d\\d)\\b', '\\d{8}(\\d\\d)']),
    all: swap(s.hide, ['XXXXXXXX\\1', 'XXXXXXXX']),
  },
  exam: {
    backwards: swap(s.exam, ['exam - today', 'today - exam']),
    'todays-day': swap(s.exam, ['{exam:%A}', '{today:%A}']),
    'month-first': s.exam.replaceAll('%d-%m-%Y', '%m-%d-%Y'),
  },
}
export default slips
