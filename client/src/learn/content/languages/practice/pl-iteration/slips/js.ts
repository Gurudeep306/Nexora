import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/js'

const slips: PackSlips = {
  better: {
    'losses-too': swap(s.better, ['  if (mark > old[i]) {\n    count++;\n    gained += mark - old[i];\n  }', '  if (mark > old[i]) count++;\n  gained += mark - old[i];']),
    'same-too': swap(s.better, ['(mark >', '(mark >=']),
  },
  bicycle: {
    'more-than': swap(s.bicycle, ['(saved >=', '(saved >']),
    'last-day': swap(s.bicycle, ['    day = i + 1;\n    break;', '    day = money.length;']),
    'one-day': swap(s.bicycle, ['saved +=', 'saved =']),
  },
  'short-name': {
    'every-word': swap(s['short-name'], ['  .map((word) => word[0])\n  .filter((letter) => letter >= "A" && letter <= "Z");', '  .map((word) => word[0]);']),
    spaced: swap(s['short-name'], ['console.log(letters.join(""));', 'console.log(letters.join(" "));']),
    'all-capitals': swap(s['short-name'], ['  .split(" ")\n  .map((word) => word[0])', '  .split("")']),
  },
  'empty-shop': {
    'one-before': swap(s['empty-shop'], ['Math.max(latest, end);', 'end;']),
    'as-written': swap(s['empty-shop'], ['\nvisits.sort((a, b) => a[0] - b[0]);', '']),
    'below-zero': swap(s['empty-shop'], ['for (const [begin, end] of visits) {\n  if (begin > latest) {\n    empty += begin - latest;\n  }', 'for (const [begin, end] of visits.slice(1)) {\n  empty += begin - latest;']),
  },
}
export default slips
