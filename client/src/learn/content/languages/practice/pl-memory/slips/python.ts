import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/python'

const slips: PackSlips = {
  joined: {
    over: swap(s.joined, ['fresh[len(a) + i]', 'fresh[i]']),
    turned: swap(s.joined, ['        fresh[i] = a[i]\n    for i in range(len(b)):\n        fresh[len(a) + i] = b[i]', '        fresh[len(b) + i] = a[i]\n    for i in range(len(b)):\n        fresh[i] = b[i]']),
    grown: swap(s.joined, ['    fresh = [0] * (len(a) + len(b))\n    for i in range(len(a)):\n        fresh[i] = a[i]\n    for i in range(len(b)):\n        fresh[len(a) + i] = b[i]\n    return fresh', '    for x in b[:]:\n        a.append(x)\n    return a']),
  },
  photos: {
    'same-boxes': swap(s.photos, ['photos.append(boxes.copy())', 'photos.append(boxes)']),
    morning: swap(s.photos, ['    boxes[box - 1] += 1\n    photos.append(boxes.copy())', '    photos.append(boxes.copy())\n    boxes[box - 1] += 1']),
    'today-only': swap(s.photos, ['    box = int(word)', '    box = int(word)\n    boxes = [0, 0, 0]']),
  },
  highest: {
    'second-time': swap(s.highest, ['len(stack) >', 'len(stack) >=']),
    'never-returns': swap(s.highest, ['    if word == "-":\n        stack.pop()\n    else:', '    if word != "-":']),
    'not-a-copy': swap(s.highest, ['stack = []', 'stack = []\nhighest = 0'], ['        if len(stack) > len(best):\n            best = stack.copy()', '        if len(stack) > highest:\n            highest = len(stack)\n            best = stack']),
  },
  named: {
    names: swap(s.named, ['set(holds.values()) - {0}', '[block for block in holds.values() if block != 0]']),
    'every-new': swap(s.named, ['set(holds.values()) - {0}', 'range(made)']),
  },
}
export default slips
