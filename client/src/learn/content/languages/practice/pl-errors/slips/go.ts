import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/go'

const slips: PackSlips = {
  again: {
    'goes-on': swap(s.again, ['\t\tanswered = true\n\t\tbreak', '\t\tanswered = true']),
    'made-zero': swap(s.again, ['\t\ttickets, err := strconv.Atoi(word)\n\t\tif err != nil {\n\t\t\tfmt.Println("again")\n\t\t\tcontinue\n\t\t}', '\t\ttickets, _ := strconv.Atoi(word)']),
    'still-nobody': swap(s.again, ['!answered', 'answered || !answered']),
  },
  seat: {
    'seat-zero': swap(s.seat, ['seat < 1', 'seat < 0']),
    'not-marked': swap(s.seat, ['\t}\n\ttaken[seat] = true', '\t}']),
    'one-reason': swap(s.seat, ['errors.New("already taken")', 'errors.New("no such seat")']),
  },
  clock: {
    'no-limits': swap(s.clock, ['\t}\n\tif h < 0 || h > 23 || m < 0 || m > 59 {\n\t\treturn 0, errors.New("not on the clock")\n\t}', '\t}']),
    'one-too-many': swap(s.clock, ['23 || m < 0 || m > 59', '24 || m < 0 || m > 60']),
  },
  group: {
    'half-paid': swap(s.group, ['\t\tif fine {\n\t\t\tbox = left', '\t\tbox = left\n\t\tif fine {']),
    skipped: swap(s.group, ['\t\t\tif err != nil || amount > left {', '\t\t\tif err != nil {\n\t\t\t\tcontinue\n\t\t\t}\n\t\t\tif amount > left {']),
    'gives-up': swap(s.group, ['\t\t\tfmt.Println("refused")', '\t\t\tfmt.Println("refused")\n\t\t\tbreak']),
  },
}
export default slips
