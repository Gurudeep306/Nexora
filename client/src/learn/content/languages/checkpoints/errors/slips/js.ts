import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/js'

const slips: PackSlips = {
  read: {
    stops: swap(s.read, ['if (Number.isNaN(amount)) console.log("Line " + i + ": not a number");\n  else good', 'if (Number.isNaN(amount)) {\n    console.log("Line " + i + ": not a number");\n    break;\n  }\n  good']),
    'from-zero': swap(s.read, ['"Line " + i', '"Line " + (i - 1)']),
    begins: swap(s.read, ['const amount = Number(text)', 'const amount = parseInt(text)']),
  },
  check: {
    'zero-ok': swap(s.check, ['amount <= 0', 'amount < 0']),
    'one-reason': swap(s.check, ['"not above 0"', '"not a number"']),
    begins: swap(s.check, ['const amount = Number(text)', 'const amount = parseInt(text)']),
  },
  save: {
    overwrites: swap(s.save, ['fs.appendFileSync', 'fs.writeFileSync']),
    'first-line': swap(s.save, ['  total += Number(line.split(" ")[1]);\n', '  total += Number(line.split(" ")[1]);\n  break;\n']),
  },
  find: {
    'made-up': swap(s.find, ['": no file"', '": most from nobody, 0"']),
    'same-month': swap(s.find, ['most(wanted)', 'most(month)']),
  },
  second: {
    order: swap(s.second, ['    second = best;\n', '']),
    twice: swap(s.second, ['mark < best && ', '']),
  },
  warmest: {
    'from-zero': swap(s.warmest, ['Math.max(...readings)', 'Math.max(0, ...readings)']),
    'zero-if-none': swap(s.warmest, ['console.log("no readings")', 'console.log(0, errors)']),
    'blank-too': swap(s.warmest, ['  if (line === "") continue;\n', ''], ['if (Number.isNaN(n))', 'if (line === "" || Number.isNaN(n))']),
  },
}
export default slips
