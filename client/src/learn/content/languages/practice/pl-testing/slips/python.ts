import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/python'

const slips: PackSlips = {
  'catch-them': {
    'one-side': swap(s['catch-them'], ['(11, 10), (12, 20), (59,', '(12,']),
    'wrong-wish': swap(s['catch-them'], ['(12, 20),', '(12, 10),']),
  },
  close: {
    exactly: swap(s.close, ['    apart = want - got\n    if apart < 0:\n        apart = -apart\n    print("ok" if apart < 0.01 else "FAIL")', '    print("ok" if want == got else "FAIL")']),
    'too-wide': swap(s.close, ['0.01', '0.1']),
    'one-way': swap(s.close, ['    apart = want - got\n    if apart < 0:\n        apart = -apart', '    apart = want - got']),
  },
  'should-fail': {
    'error-is-bad': swap(s['should-fail'], ['want == "error"', 'False']),
    'none-came': swap(s['should-fail'], ['str(each)', '"error" or want == str(each)']),
    'any-error': swap(s['should-fail'], ['want == "error"', 'True']),
  },
  culprit: {
    'one-by-one': swap(s.culprit, ['first = 1\nlast = n\nwhile first < last:\n    middle = (first + last) // 2\n    if works(middle):\n        first = middle + 1\n    else:\n        last = middle\nculprit = first', 'culprit = 1\nwhile culprit < n and works(culprit):\n    culprit += 1']),
    'still-worked': swap(s.culprit, ['= first', '= first - 1']),
  },
}
export default slips
