import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/python'

/** Each note that fits is taken, in the order they come. */
const rush = swap(s['exact-change'], ['    if i == len(notes) or price < 0:\n        return False\n    return can_pay(notes, i + 1, price - notes[i]) or can_pay(notes, i + 1, price)', '    if i == len(notes):\n        return False\n    if notes[i] <= price:\n        return can_pay(notes, i + 1, price - notes[i])\n    return can_pay(notes, i + 1, price)'])

const slips: PackSlips = {
  rounds: {
    'one-more': swap(s.rounds, ['        return 0', '        return 1']),
    'odd-one': swap(s.rounds, ['    return 1 + rounds((n + 1) // 2)', '    return 1 + rounds(n // 2)']),
  },
  brackets: {
    'open-only': swap(s.brackets, ['    draw(n - 1)\n    print(")", end="")', '    draw(n - 1)']),
    'side-by-side': swap(s.brackets, ['    draw(n - 1)\n    print(")", end="")', '    print(")", end="")\n    draw(n - 1)']),
  },
  mirror: {
    'ends-only': swap(s.mirror, [' and same(word[1:-1])', '']),
    turned: swap(s.mirror, ['"yes" if same(word) else "no"', '"no" if same(word) else "yes"']),
  },
  'exact-change': {
    rush,
    enough: swap(s['exact-change'], ['    if price == 0:\n        return True\n    if i == len(notes) or price < 0:', '    if price <= 0:\n        return True\n    if i == len(notes):']),
    'small-first': swap(rush, ['paid = can_pay(notes, 0, price)', 'notes.sort()\npaid = can_pay(notes, 0, price)']),
    neighbours: swap(s['exact-change'], ['    if price == 0:\n        return True\n    if i == len(notes) or price < 0:\n        return False\n    return can_pay(notes, i + 1, price - notes[i]) or can_pay(notes, i + 1, price)', '    for start in range(i, len(notes)):\n        sum = 0\n        for k in range(start, len(notes)):\n            sum += notes[k]\n            if sum == price:\n                return True\n    return False']),
  },
}
export default slips
