import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/python'

const slips: PackSlips = {
  better: {
    'losses-too': swap(s.better, ['    gained', 'gained']),
    'same-too': swap(s.better, ['if new >', 'if new >=']),
  },
  bicycle: {
    'more-than': swap(s.bicycle, ['saved >=', 'saved >']),
    'last-day': swap(s.bicycle, ['        day = number\n        break', '        day = len(money)']),
    'one-day': swap(s.bicycle, ['saved +=', 'saved =']),
  },
  'short-name': {
    'every-word': swap(s['short-name'], ['name.split() if word[0].isupper()]', 'name.split()]']),
    spaced: swap(s['short-name'], ['print("".join(letters))', 'print(" ".join(letters))']),
    'all-capitals': swap(s['short-name'], ['[word[0] for word in name.split() if word[0].isupper()]', '[letter for letter in name if letter.isupper()]']),
  },
  'empty-shop': {
    'one-before': swap(s['empty-shop'], ['max(latest, end)', 'end']),
    'as-written': swap(s['empty-shop'], ['\nvisits.sort()', '']),
    'below-zero': swap(s['empty-shop'], ['for begin, end in visits:\n    if begin > latest:\n        empty += begin - latest', 'for begin, end in visits[1:]:\n    empty += begin - latest']),
  },
}
export default slips
