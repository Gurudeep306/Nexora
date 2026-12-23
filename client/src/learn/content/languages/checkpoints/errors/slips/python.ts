import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/python'

const slips: PackSlips = {
  read: {
    stops: swap(s.read, ['not a number")\n', 'not a number")\n        break\n']),
    'from-zero': swap(s.read, ['Line {number}', 'Line {number - 1}']),
  },
  check: {
    'zero-ok': swap(s.check, ['amount <= 0', 'amount < 0']),
    'one-reason': swap(s.check, ['"not above 0"', '"not a number"']),
  },
  save: {
    overwrites: swap(s.save, ['with open(f"{month}.txt", "w") as f:\n    for line in good:\n        f.write', 'for line in good:\n    with open(f"{month}.txt", "w") as f:\n        f.write']),
    'first-line': swap(s.save, ['line.split()[1])\n', 'line.split()[1])\n        break\n']),
  },
  find: {
    'made-up': swap(s.find, ['{wanted}: no file', '{wanted}: most from nobody, 0']),
    'same-month': swap(s.find, ['{most(wanted)}', '{most(month)}']),
  },
  second: {
    order: swap(s.second, ['        second = best\n', '']),
    twice: swap(s.second, ['mark < best and ', '']),
  },
  warmest: {
    'from-zero': swap(s.warmest, ['max(readings)', 'max([0] + readings)']),
    'zero-if-none': swap(s.warmest, ['print("no readings")', 'print(0, errors)']),
    'blank-too': swap(s.warmest, ['        if line == "":\n            continue\n', '']),
  },
}
export default slips
