import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/go'

const slips: PackSlips = {
  pool: {
    closing: swap(s.pool, ['\topen := (hour >= 6 && hour < 10) || (hour >= 16 && hour < 20)', '\topen := (hour >= 6 && hour <= 10) || (hour >= 16 && hour <= 20)']),
    both: swap(s.pool, ['\topen := (hour >= 6 && hour < 10) || (hour >= 16 && hour < 20)', '\topen := (hour >= 6 && hour < 10) && (hour >= 16 && hour < 20)']),
  },
  ride: {
    loose: swap(s.ride, ['\tmay := (height >= 120 || parent == 1) && age >= 4', '\tmay := height >= 120 || (parent == 1 && age >= 4)']),
    edge: swap(s.ride, ['\tmay := (height >= 120 || parent == 1) && age >= 4', '\tmay := (height > 120 || parent == 1) && age > 4']),
  },
  sweets: {
    enough: swap(s.sweets, ['\tfair := children > 0 && sweets%children == 0', '\tfair := children > 0 && sweets >= children']),
    turned: swap(s.sweets, ['\tfair := children > 0 && sweets%children == 0', '\tfair := children > 0 && sweets%children != 0']),
  },
  meetings: {
    touching: swap(s.meetings, ['\toverlap := start1 < end2 && start2 < end1', '\toverlap := start1 <= end2 && start2 <= end1']),
    'one-way': swap(s.meetings, ['\toverlap := start1 < end2 && start2 < end1', '\toverlap := start2 >= start1 && start2 < end1']),
  },
}
export default slips
