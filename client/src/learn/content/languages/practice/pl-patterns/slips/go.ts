import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/go'

const slips: PackSlips = {
  'number-rows': {
    columns: swap(s['number-rows'], ['\t\t\tfmt.Print(r)', '\t\t\tfmt.Print(c)']),
    'one-digit': swap(s['number-rows'], ['\t\tfor c := 1; c <= r; c++ {', '\t\tfor c := 1; c <= 1; c++ {']),
  },
  cross: {
    half: swap(s.cross, ['\t\t\tif r == c || r+c == n+1 {', '\t\t\tif r == c {']),
    beside: swap(s.cross, ['\t\t\tif r == c || r+c == n+1 {', '\t\t\tif r == c || r+c == n {']),
  },
  bars: {
    'no-number': swap(s.bars, ['\tfor _, books := range sold {\n\t\tfmt.Printf("%d ", books)', '\tfor _, books := range sold {']),
    'one-more': swap(s.bars, ['\t\tfor k := 0; k < books; k++ {', '\t\tfor k := 0; k <= books; k++ {']),
  },
  calendar: {
    'no-blanks': swap(s.calendar, ['\n\tfor blank := 1; blank < first; blank++ {\n\t\tfmt.Print("   ")\n\t}', '']),
    sevens: swap(s.calendar, ['\t\tif (day+first-1)%7 == 0 || day == days {', '\t\tif day%7 == 0 || day == days {']),
  },
}
export default slips
