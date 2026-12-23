import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/python'

const slips: PackSlips = {
  pool: {
    closing: swap(s.pool, ['open = (hour >= 6 and hour < 10) or (hour >= 16 and hour < 20)', 'open = (hour >= 6 and hour <= 10) or (hour >= 16 and hour <= 20)']),
    both: swap(s.pool, ['open = (hour >= 6 and hour < 10) or (hour >= 16 and hour < 20)', 'open = (hour >= 6 and hour < 10) and (hour >= 16 and hour < 20)']),
    opening: swap(s.pool, ['open = (hour >= 6 and hour < 10) or (hour >= 16 and hour < 20)', 'open = (hour > 6 and hour < 10) or (hour > 16 and hour < 20)']),
    early: swap(s.pool, ['open = (hour >= 6 and hour < 10) or (hour >= 16 and hour < 20)', 'open = hour < 10 or (hour >= 16 and hour < 20)']),
  },
  ride: {
    loose: swap(s.ride, ['may = (height >= 120 or parent == 1) and age >= 4', 'may = height >= 120 or (parent == 1 and age >= 4)']),
    edge: swap(s.ride, ['may = (height >= 120 or parent == 1) and age >= 4', 'may = (height > 120 or parent == 1) and age > 4']),
    'only-tall': swap(s.ride, ['may = (height >= 120 or parent == 1) and age >= 4', 'may = (age >= 4 and height >= 120) or parent == 1']),
  },
  sweets: {
    enough: swap(s.sweets, ['fair = children > 0 and sweets % children == 0', 'fair = children > 0 and sweets >= children']),
    turned: swap(s.sweets, ['fair = children > 0 and sweets % children == 0', 'fair = children > 0 and sweets % children != 0']),
    late: swap(s.sweets, ['fair = children > 0 and sweets % children == 0', 'fair = sweets % children == 0 and children > 0']),
  },
  meetings: {
    touching: swap(s.meetings, ['overlap = start1 < end2 and start2 < end1', 'overlap = start1 <= end2 and start2 <= end1']),
    'one-way': swap(s.meetings, ['overlap = start1 < end2 and start2 < end1', 'overlap = start2 >= start1 and start2 < end1']),
    together: swap(s.meetings, ['overlap = start1 < end2 and start2 < end1', 'overlap = (start1 < start2 and start2 < end1) or (start2 < start1 and start1 < end2)']),
  },
}
export default slips
