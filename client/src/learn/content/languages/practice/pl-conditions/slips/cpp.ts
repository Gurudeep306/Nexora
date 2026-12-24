import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/cpp'

const slips: PackSlips = {
  pool: {
    closing: swap(s.pool, ['    bool open = (hour >= 6 && hour < 10) || (hour >= 16 && hour < 20);', '    bool open = (hour >= 6 && hour <= 10) || (hour >= 16 && hour <= 20);']),
    both: swap(s.pool, ['    bool open = (hour >= 6 && hour < 10) || (hour >= 16 && hour < 20);', '    bool open = (hour >= 6 && hour < 10) && (hour >= 16 && hour < 20);']),
    opening: swap(s.pool, ['    bool open = (hour >= 6 && hour < 10) || (hour >= 16 && hour < 20);', '    bool open = (hour > 6 && hour < 10) || (hour > 16 && hour < 20);']),
    early: swap(s.pool, ['    bool open = (hour >= 6 && hour < 10) || (hour >= 16 && hour < 20);', '    bool open = hour < 10 || (hour >= 16 && hour < 20);']),
  },
  ride: {
    loose: swap(s.ride, ['    bool may = (height >= 120 || parent == 1) && age >= 4;', '    bool may = height >= 120 || (parent == 1 && age >= 4);']),
    edge: swap(s.ride, ['    bool may = (height >= 120 || parent == 1) && age >= 4;', '    bool may = (height > 120 || parent == 1) && age > 4;']),
    'only-tall': swap(s.ride, ['    bool may = (height >= 120 || parent == 1) && age >= 4;', '    bool may = (age >= 4 && height >= 120) || parent == 1;']),
  },
  sweets: {
    enough: swap(s.sweets, ['    bool fair = children > 0 && sweets % children == 0;', '    bool fair = children > 0 && sweets >= children;']),
    turned: swap(s.sweets, ['    bool fair = children > 0 && sweets % children == 0;', '    bool fair = children > 0 && sweets % children != 0;']),
  },
  meetings: {
    touching: swap(s.meetings, ['    bool overlap = start1 < end2 && start2 < end1;', '    bool overlap = start1 <= end2 && start2 <= end1;']),
    'one-way': swap(s.meetings, ['    bool overlap = start1 < end2 && start2 < end1;', '    bool overlap = start2 >= start1 && start2 < end1;']),
    together: swap(s.meetings, ['    bool overlap = start1 < end2 && start2 < end1;', '    bool overlap = (start1 < start2 && start2 < end1) || (start2 < start1 && start1 < end2);']),
  },
}
export default slips
