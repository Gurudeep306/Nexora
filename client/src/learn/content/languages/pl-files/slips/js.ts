import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/js'

/* The known mistakes of each make: the solution with one thing wrong. Only the checker reads this file. */
const slips: PackSlips = {
  save: {
    overwrites: swap(right.save, ['appendFileSync', 'writeFileSync']),
    'one-line': swap(right.save, ['word + "\\n"', 'word']),
  },
  total: {
    stops: swap(right.total, ['continue', 'break']),
    'counts-blank': swap(right.total, ['  if (line === "") continue;\n  items++;', '  items++;\n  if (line === "") continue;']),
  },
  sum: {
    'not-closed': swap(right.sum, ['} finally {\n  close(f);\n}', '}'], ['  console.log(totalOf(f));', '  console.log(totalOf(f));\n  close(f);']),
    partial: swap(right.sum, ['throw new Error("no number")', 'break']),
  },
  best: {
    always: swap(right.best, ['if (score > best) ', '']),
    appends: swap(right.best, ['best) fs.writeFileSync', 'best) fs.appendFileSync']),
  },
}
export default slips
