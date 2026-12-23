import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/js'

const slips: PackSlips = {
  'digits-back': {
    nothing: swap(s['digits-back'], ['\nconsole.log(n % 10);\nn = Math.floor(n / 10);', '']),
    whole: swap(s['digits-back'], ['console.log(n % 10);\nn = Math.floor(n / 10);\nwhile (n > 0) {\n  console.log(n % 10);', 'console.log(n);\nn = Math.floor(n / 10);\nwhile (n > 0) {\n  console.log(n);']),
  },
  rain: {
    'every-day': swap(s.rain, ['  if (mm > 0) {\n    wet++;\n  }', '  wet++;']),
    last: swap(s.rain, ['  total += mm;', '  total = mm;']),
  },
  over: {
    minus: swap(s.over, ['  } else {\n    runs += ball;\n  }', '  }\n  runs += ball;']),
    swapped: swap(s.over, ['console.log(`${runs}/${wickets}`);', 'console.log(`${wickets}/${runs}`);']),
  },
  'runner-up': {
    highest: swap(s['runner-up'], ['  if (score < highest && (!found || score > second)) {', '  if (!found || score > second) {']),
    'from-zero': swap(s['runner-up'], ['  if (score < highest && (!found || score > second)) {', '  if (score < highest && score > second) {']),
    'not-kept': swap(s['runner-up'], ['let highest = scores[0];\nfor (const score of scores) {\n  if (score > highest) {\n    highest = score;\n  }\n}\nlet second = 0;\nlet found = false;\nfor (const score of scores) {\n  if (score < highest && (!found || score > second)) {', 'let highest = scores[0];\nlet second = 0;\nlet found = false;\nfor (const score of scores) {\n  if (score > highest) {\n    highest = score;\n  } else if (score < highest && (!found || score > second)) {']),
    places: swap(s['runner-up'], ['let found = false;', 'let found = false;\nlet skipped = false;'], ['  if (score < highest && (!found || score > second)) {', '  if (score === highest && !skipped) {\n    skipped = true;\n  } else if (!found || score > second) {']),
    'first-below': swap(s['runner-up'], ['  if (score < highest && (!found || score > second)) {', '  if (score < highest && !found) {']),
  },
}
export default slips
