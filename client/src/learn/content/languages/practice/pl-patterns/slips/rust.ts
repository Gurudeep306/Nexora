import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/rust'

const slips: PackSlips = {
  'number-rows': {
    columns: swap(s['number-rows'], ['        for _ in 1..=r {\n            print!("{}", r);', '        for c in 1..=r {\n            print!("{}", c);']),
    'one-digit': swap(s['number-rows'], ['        for _ in 1..=r {', '        for _ in 1..=1 {']),
  },
  cross: {
    half: swap(s.cross, ['            if r == c || r + c == n + 1 {', '            if r == c {']),
    beside: swap(s.cross, ['            if r == c || r + c == n + 1 {', '            if r == c || r + c == n {']),
  },
  bars: {
    'no-number': swap(s.bars, ['    for &books in &sold {\n        print!("{} ", books);', '    for &books in &sold {']),
    'one-more': swap(s.bars, ['        for _ in 0..books {', '        for _ in 0..=books {']),
  },
  calendar: {
    'no-blanks': swap(s.calendar, ['\n    for _ in 1..first {\n        print!("   ");\n    }', '']),
    sevens: swap(s.calendar, ['        if (day + first - 1) % 7 == 0 || day == days {', '        if day % 7 == 0 || day == days {']),
  },
}
export default slips
