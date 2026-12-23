import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/go'

const slips: PackSlips = {
  pump: {
    edges: swap(s.pump, ['\tif level < 20 {\n\t\tfmt.Println("pump on")\n\t} else if level > 90 {', '\tif level <= 20 {\n\t\tfmt.Println("pump on")\n\t} else if level >= 90 {']),
    'two-answers': swap(s.pump, ['\t} else if level > 90 {', '\t}\n\tif level > 90 {']),
  },
  month: {
    'any-number': swap(s.month, ['\tif month < 1 || month > 12 {\n\t\tfmt.Println("no such month")\n\t} else if month == 2 {', '\tif month == 2 {']),
    'odd-even': swap(s.month, ['\t} else if month == 4 || month == 6 || month == 9 || month == 11 {', '\t} else if month%2 == 0 {']),
  },
  'last-bus': {
    hundred: swap(s['last-bus'], ['\tleft := 21*60 + 30 - (hour*60 + minute)', '\tleft := 2130 - (hour*100 + minute)']),
    zero: swap(s['last-bus'], ['\tif left > 0 {', '\tif left >= 0 {']),
    'hour-only': swap(s['last-bus'], ['\tif left > 0 {', '\tif hour <= 21 && left != 0 {']),
  },
  'ride-home': {
    'every-km': swap(s['ride-home'], ['\tif km > 4 {\n\t\ttaxi += 12 * (km - 4)\n\t}', '\ttaxi += 12 * km']),
    tie: swap(s['ride-home'], ['\t} else if taxi < autoPrice {\n\t\tfmt.Printf("taxi %d\\n", taxi)\n\t} else {\n\t\tfmt.Printf("same %d\\n", taxi)', '\t} else {\n\t\tfmt.Printf("taxi %d\\n", taxi)']),
  },
}
export default slips
