import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/python'

const slips: PackSlips = {
  'clock-on': {
    untouched: swap(s['clock-on'], ['hour, minute = move_on(', 'move_on(']),
    seventy: swap(s['clock-on'], ['    minute += passed\n    if minute >= 60:\n        minute -= 60\n        hour = (hour + 1) % 24', '    minute += passed']),
    sixty: swap(s['clock-on'], ['    if minute >= 60:', '    if minute > 60:']),
  },
  'back-of-queue': {
    lost: swap(s['back-of-queue'], ['    first = queue[0]\n    for i in range(1, len(queue)):\n        queue[i - 1] = queue[i]\n    queue[len(queue) - 1] = first', '    for i in range(1, len(queue)):\n        queue[i - 1] = queue[i]\n    queue[len(queue) - 1] = queue[0]']),
    same: swap(s['back-of-queue'], ['    first = queue[0]\n    for i in range(1, len(queue)):\n        queue[i - 1] = queue[i]\n    queue[len(queue) - 1] = first', '    queue = queue[1:] + queue[:1]']),
  },
  pour: {
    spill: swap(s.pour, ['    amount = room - second\n    if first < amount:\n        amount = first', '    amount = first']),
    magic: swap(s.pour, ['return first - amount,', 'return first,']),
  },
  'in-place': {
    spoiled: swap(s['in-place'], ['own = sorted(row)', 'row.sort()\n    own = row']),
    movers: swap(s['in-place'], ['own[i] == row[i]', 'own[i] != row[i]']),
  },
}
export default slips
