import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/rust'

const slips: PackSlips = {
  'last-empty': {
    first: swap(s['last-empty'], ['        if count == 0 {', '        if count == 0 && last == 0 {']),
    position: swap(s['last-empty'], ['            last = hour;', '            last = hour - 1;']),
  },
  cinema: {
    'only-in': swap(s.cinema, ['fn leave() {\n    INSIDE.fetch_sub(1, Relaxed);\n}', 'fn leave() {}']),
    turned: swap(s.cinema, ['fetch_add', 'fetch_SUB'], ['fetch_sub', 'fetch_add'], ['fetch_SUB', 'fetch_sub']),
  },
  'best-week': {
    carried: swap(s['best-week'], ['    for week in 0..weeks {\n        let mut sum = 0;', '    let mut sum = 0;\n    for week in 0..weeks {']),
    'from-zero': swap(s['best-week'], ['            best = week + 1;', '            best = week;']),
    'no-run': swap(s['best-week'], ['    let mut most = -1;', '    let mut most = 0;']),
  },
  bell: {
    press: swap(s.bell, ['    if now - LAST.load(Relaxed) < 5 {\n        return false;\n    }\n    LAST.store(now, Relaxed);\n    true', '    let gap = now - LAST.load(Relaxed);\n    LAST.store(now, Relaxed);\n    gap >= 5']),
    forgets: swap(s.bell, ['    LAST.store(now, Relaxed);\n', '']),
    first: swap(s.bell, ['new(-5)', 'new(0)']),
  },
}
export default slips
