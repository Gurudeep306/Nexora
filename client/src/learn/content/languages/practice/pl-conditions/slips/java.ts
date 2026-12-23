import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/java'

const slips: PackSlips = {
  pool: {
    closing: swap(s.pool, ['        boolean open = (hour >= 6 && hour < 10) || (hour >= 16 && hour < 20);', '        boolean open = (hour >= 6 && hour <= 10) || (hour >= 16 && hour <= 20);']),
    both: swap(s.pool, ['        boolean open = (hour >= 6 && hour < 10) || (hour >= 16 && hour < 20);', '        boolean open = (hour >= 6 && hour < 10) && (hour >= 16 && hour < 20);']),
    opening: swap(s.pool, ['        boolean open = (hour >= 6 && hour < 10) || (hour >= 16 && hour < 20);', '        boolean open = (hour > 6 && hour < 10) || (hour > 16 && hour < 20);']),
    early: swap(s.pool, ['        boolean open = (hour >= 6 && hour < 10) || (hour >= 16 && hour < 20);', '        boolean open = hour < 10 || (hour >= 16 && hour < 20);']),
  },
  ride: {
    loose: swap(s.ride, ['        boolean may = (height >= 120 || parent == 1) && age >= 4;', '        boolean may = height >= 120 || (parent == 1 && age >= 4);']),
    edge: swap(s.ride, ['        boolean may = (height >= 120 || parent == 1) && age >= 4;', '        boolean may = (height > 120 || parent == 1) && age > 4;']),
    'only-tall': swap(s.ride, ['        boolean may = (height >= 120 || parent == 1) && age >= 4;', '        boolean may = (age >= 4 && height >= 120) || parent == 1;']),
  },
  sweets: {
    enough: swap(s.sweets, ['        boolean fair = children > 0 && sweets % children == 0;', '        boolean fair = children > 0 && sweets >= children;']),
    turned: swap(s.sweets, ['        boolean fair = children > 0 && sweets % children == 0;', '        boolean fair = children > 0 && sweets % children != 0;']),
    late: swap(s.sweets, ['        boolean fair = children > 0 && sweets % children == 0;', '        boolean fair = sweets % children == 0 && children > 0;']),
  },
  meetings: {
    touching: swap(s.meetings, ['        boolean overlap = start1 < end2 && start2 < end1;', '        boolean overlap = start1 <= end2 && start2 <= end1;']),
    'one-way': swap(s.meetings, ['        boolean overlap = start1 < end2 && start2 < end1;', '        boolean overlap = start2 >= start1 && start2 < end1;']),
    together: swap(s.meetings, ['        boolean overlap = start1 < end2 && start2 < end1;', '        boolean overlap = (start1 < start2 && start2 < end1) || (start2 < start1 && start1 < end2);']),
  },
}
export default slips
