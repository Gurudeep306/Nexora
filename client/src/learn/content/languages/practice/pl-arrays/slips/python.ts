import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/python'

const slips: PackSlips = {
  hills: {
    ends: swap(s.hills, ['for i in range(1, len(road) - 1):\n    if road[i] > road[i - 1] and road[i] > road[i + 1]:', 'last = len(road) - 1\nfor i in range(len(road)):\n    if (i == 0 or road[i] > road[i - 1]) and (i == last or road[i] > road[i + 1]):']),
    'one-side': swap(s.hills, ['1] and road[i] > road[i + 1]:', '1]:']),
    flat: swap(s.hills, ['> road[i - 1] and road[i] >', '>= road[i - 1] and road[i] >=']),
  },
  'slot-in': {
    replaced: swap(s['slot-in'], ['line.insert(at, child)', 'line[at:at + 1] = [child]']),
    tallest: swap(s['slot-in'], ['    at += 1', '    at += 1\nif at == len(line):\n    at = 0']),
    'at-the-end': swap(s['slot-in'], ['at = 0\nwhile at < len(line) and line[at] <= child:\n    at += 1\nline.insert(at, child)', 'line.append(child)']),
  },
  counter: {
    ten: swap(s.counter, ['i = len(digits) - 1\nwhile i >= 0 and digits[i] == 9:\n    digits[i] = 0\n    i -= 1\nif i >= 0:\n    digits[i] += 1\nelse:\n    digits.insert(0, 1)', 'digits[-1] += 1']),
    'one-carry': swap(s.counter, ['while i >= 0 and', 'if']),
    'lost-front': swap(s.counter, ['    digits[i] += 1\nelse:\n    digits.insert(0, 1)', '    digits[i] += 1']),
    'one-number': swap(s.counter, ['i = len(digits) - 1\nwhile i >= 0 and digits[i] == 9:\n    digits[i] = 0\n    i -= 1\nif i >= 0:\n    digits[i] += 1\nelse:\n    digits.insert(0, 1)', 'n = 0\nfor digit in digits:\n    n = n * 10 + digit\ndigits = [int(digit) for digit in str(n + 1)]']),
  },
  'fair-cut': {
    middle: swap(s['fair-cut'], ['total = sum(pieces)\nleft = 0\ncut = 0\nfor i in range(len(pieces)):\n    left += pieces[i]\n    if left == total - left:\n        cut = i + 1\n        break', 'cut = len(pieces) // 2']),
    position: swap(s['fair-cut'], ['= i + 1', '= i']),
    'piece-between': swap(s['fair-cut'], ['left ==', 'left - pieces[i] ==']),
  },
}
export default slips
