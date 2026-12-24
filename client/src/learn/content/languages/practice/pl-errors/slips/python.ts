import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/python'

const slips: PackSlips = {
  again: {
    'goes-on': swap(s.again, ['        answered = True\n        break', '        answered = True']),
    'made-zero': swap(s.again, ['        print("again")\n    else:\n        print(tickets, "tickets")\n        answered = True\n        break', '        tickets = 0\n    print(tickets, "tickets")\n    answered = True\n    break']),
    'still-nobody': swap(s.again, ['if not answered:\n    print("nobody answered")', 'print("nobody answered")']),
  },
  seat: {
    'seat-zero': swap(s.seat, ['seat < 1', 'seat < 0']),
    'not-marked': swap(s.seat, ['        raise ValueError("already taken")\n    taken[seat] = True', '        raise ValueError("already taken")']),
    'one-reason': swap(s.seat, ['ValueError("already taken")', 'ValueError("no such seat")']),
  },
  clock: {
    'no-limits': swap(s.clock, ['    m = int(after)\n    if h < 0 or h > 23 or m < 0 or m > 59:\n        raise ValueError("not on the clock")', '    m = int(after)']),
    'one-too-many': swap(s.clock, ['23 or m < 0 or m > 59:', '24 or m < 0 or m > 60:']),
  },
  group: {
    'half-paid': swap(s.group, ['    try:\n        left = box', '    try:'], ['            if amount > left:\n                raise ValueError("not enough")\n            left -= amount\n        box = left', '            if amount > box:\n                raise ValueError("not enough")\n            box -= amount']),
    skipped: swap(s.group, ['        for word in words:', '        for word in words:\n            if not word.isdigit():\n                continue']),
    'gives-up': swap(s.group, ['        print("refused")', '        print("refused")\n        break']),
  },
}
export default slips
