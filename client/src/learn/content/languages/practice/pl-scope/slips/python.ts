import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/python'

const slips: PackSlips = {
  'last-empty': {
    first: swap(s['last-empty'], ['    if count == 0:', '    if count == 0 and last == 0:']),
    position: swap(s['last-empty'], ['        last = hour', '        last = hour - 1']),
  },
  cinema: {
    'only-in': swap(s.cinema, ['def leave():\n    global inside\n    inside -= 1', 'def leave():\n    pass']),
    turned: swap(s.cinema, ['inside += 1', 'inside -= ONE'], ['inside -= 1', 'inside += 1'], ['ONE', '1']),
    own: swap(s.cinema, ['    global inside\n    inside += 1\n\n\ndef leave():\n    global inside', '    inside = 0\n    inside += 1\n\n\ndef leave():\n    inside = 0']),
  },
  'best-week': {
    carried: swap(s['best-week'], ['for week in range(weeks):\n    sum = 0', 'sum = 0\nfor week in range(weeks):']),
    'from-zero': swap(s['best-week'], ['        best = week + 1', '        best = week']),
    'no-run': swap(s['best-week'], ['most = -1', 'most = 0']),
  },
  bell: {
    press: swap(s.bell, ['if now - last < 5:\n        return False\n    last = now\n    return True', 'gap = now - last\n    last = now\n    return gap >= 5']),
    forgets: swap(s.bell, ['    last = now\n', '']),
    first: swap(s.bell, ['last = -5', 'last = 0']),
  },
}
export default slips
