import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/go'

const slips: PackSlips = {
  read: {
    stops: swap(s.read, ['			continue\n', '			break\n']),
    'from-zero': swap(s.read, ['number\\n", i)', 'number\\n", i-1)']),
  },
  check: {
    'zero-ok': swap(s.check, ['amount <= 0', 'amount < 0']),
    'one-reason': swap(s.check, ['"not above 0"', '"not a number"']),
  },
  save: {
    overwrites: swap(s.save, ['		fmt.Fprintln(f, line)\n', '		f, err = os.Create(month + ".txt")\n		fmt.Fprintln(f, line)\n']),
    'first-line': swap(s.save, ['	for sc.Scan() {', '	if sc.Scan() {']),
  },
  find: {
    'made-up': swap(s.find, ['"no file"', '"most from nobody, 0"']),
    'same-month': swap(s.find, ['most(wanted)', 'most(month)']),
  },
  second: {
    order: swap(s.second, ['			second = best\n', '']),
    twice: swap(s.second, ['mark < best && ', '']),
  },
  warmest: {
    'from-zero': swap(s.warmest, ['slices.Max(readings)', 'max(0, slices.Max(readings))']),
    'zero-if-none': swap(s.warmest, ['fmt.Println("no readings")', 'fmt.Println(0, errors)']),
    'blank-too': swap(s.warmest, ['		if sc.Text() == "" {\n			continue\n		}\n', '']),
  },
}
export default slips
