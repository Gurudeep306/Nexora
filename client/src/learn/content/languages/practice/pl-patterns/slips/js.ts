import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/js'

const slips: PackSlips = {
  'number-rows': {
    columns: swap(s['number-rows'], ['    process.stdout.write(`${r}`);', '    process.stdout.write(`${c}`);']),
    'one-digit': swap(s['number-rows'], ['  for (let c = 1; c <= r; c++) {', '  for (let c = 1; c <= 1; c++) {']),
  },
  cross: {
    half: swap(s.cross, ['    if (r === c || r + c === n + 1) {', '    if (r === c) {']),
    beside: swap(s.cross, ['    if (r === c || r + c === n + 1) {', '    if (r === c || r + c === n) {']),
  },
  bars: {
    'no-number': swap(s.bars, ['for (const books of sold) {\n  process.stdout.write(`${books} `);', 'for (const books of sold) {']),
    'one-more': swap(s.bars, ['  for (let k = 0; k < books; k++) {', '  for (let k = 0; k <= books; k++) {']),
  },
  calendar: {
    'no-blanks': swap(s.calendar, ['\nfor (let blank = 1; blank < first; blank++) {\n  process.stdout.write("   ");\n}', '']),
    sevens: swap(s.calendar, ['  if ((day + first - 1) % 7 === 0 || day === days) {', '  if (day % 7 === 0 || day === days) {']),
  },
}
export default slips
