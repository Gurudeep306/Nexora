import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/c'

const slips: PackSlips = {
  'last-empty': {
    first: swap(s['last-empty'], ['        if (count == 0) {', '        if (count == 0 && last == 0) {']),
    position: swap(s['last-empty'], ['            last = hour;', '            last = hour - 1;']),
  },
  cinema: {
    'only-in': swap(s.cinema, ['    inside--;', '    // nothing yet']),
    turned: swap(s.cinema, ['    inside++;\n}\n\nvoid leave(void) {\n    inside--;', '    inside--;\n}\n\nvoid leave(void) {\n    inside++;']),
    own: swap(s.cinema, ['    inside++;\n}\n\nvoid leave(void) {', '    int inside = 0;\n    inside++;\n}\n\nvoid leave(void) {\n    int inside = 0;']),
  },
  'best-week': {
    carried: swap(s['best-week'], ['    for (int week = 0; week < weeks; week++) {\n        int sum = 0;', '    int sum = 0;\n    for (int week = 0; week < weeks; week++) {']),
    'from-zero': swap(s['best-week'], ['            best = week + 1;', '            best = week;']),
    'no-run': swap(s['best-week'], ['    int most = -1;', '    int most = 0;']),
  },
  bell: {
    press: swap(s.bell, ['    if (now - last < 5) {\n        return false;\n    }\n    last = now;\n    return true;', '    int gap = now - last;\n    last = now;\n    return gap >= 5;']),
    forgets: swap(s.bell, ['    }\n    last = now;', '    }']),
    first: swap(s.bell, ['int last = -5;', 'int last = 0;']),
  },
}
export default slips
