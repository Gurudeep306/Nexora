import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/python'

const slips: PackSlips = {
  'digits-back': {
    nothing: swap(s['digits-back'], ['\nprint(n % 10)\nn = n // 10', '']),
    whole: swap(s['digits-back'], ['print(n % 10)\nn = n // 10\nwhile n > 0:\n    print(n % 10)', 'print(n)\nn = n // 10\nwhile n > 0:\n    print(n)']),
  },
  rain: {
    'every-day': swap(s.rain, ['    if mm > 0:\n        wet += 1', '    wet += 1']),
    last: swap(s.rain, ['    total += mm', '    total = mm']),
  },
  over: {
    minus: swap(s.over, ['    else:\n        runs += ball', '    runs += ball']),
    swapped: swap(s.over, ['print(f"{runs}/{wickets}")', 'print(f"{wickets}/{runs}")']),
  },
  'runner-up': {
    highest: swap(s['runner-up'], ['    if score < highest and (not found or score > second):', '    if not found or score > second:']),
    'from-zero': swap(s['runner-up'], ['    if score < highest and (not found or score > second):', '    if score < highest and score > second:']),
  },
}
export default slips
