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
    'not-kept': swap(s['runner-up'], ['highest = scores[0]\nfor score in scores:\n    if score > highest:\n        highest = score\nsecond = 0\nfound = False\nfor score in scores:\n    if score < highest and (not found or score > second):', 'highest = scores[0]\nsecond = 0\nfound = False\nfor score in scores:\n    if score > highest:\n        highest = score\n    elif score < highest and (not found or score > second):']),
    places: swap(s['runner-up'], ['found = False', 'found = False\nskipped = False'], ['    if score < highest and (not found or score > second):', '    if score == highest and not skipped:\n        skipped = True\n    elif not found or score > second:']),
    'first-below': swap(s['runner-up'], ['    if score < highest and (not found or score > second):', '    if score < highest and not found:']),
  },
}
export default slips
