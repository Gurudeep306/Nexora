import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/js'

const slips: PackSlips = {
  'last-empty': {
    first: swap(s['last-empty'], ['  if (count === 0) {', '  if (count === 0 && last === 0) {']),
    position: swap(s['last-empty'], ['    last = hour;', '    last = hour - 1;']),
  },
  cinema: {
    'only-in': swap(s.cinema, ['  inside--;', '  // nothing yet']),
    turned: swap(s.cinema, ['  inside++;\n}\n\nfunction leave() {\n  inside--;', '  inside--;\n}\n\nfunction leave() {\n  inside++;']),
    own: swap(s.cinema, ['  inside++;\n}\n\nfunction leave() {', '  let inside = 0;\n  inside++;\n}\n\nfunction leave() {\n  let inside = 0;']),
  },
  'best-week': {
    carried: swap(s['best-week'], ['for (let week = 0; week < weeks; week++) {\n  let sum = 0;', 'let sum = 0;\nfor (let week = 0; week < weeks; week++) {']),
    'from-zero': swap(s['best-week'], ['    best = week + 1;', '    best = week;']),
    'no-run': swap(s['best-week'], ['let most = -1;', 'let most = 0;']),
  },
  bell: {
    press: swap(s.bell, ['  if (now - last < 5) {\n    return false;\n  }\n  last = now;\n  return true;', '  const gap = now - last;\n  last = now;\n  return gap >= 5;']),
    forgets: swap(s.bell, ['  }\n  last = now;', '  }']),
    first: swap(s.bell, ['let last = -5;', 'let last = 0;']),
  },
}
export default slips
