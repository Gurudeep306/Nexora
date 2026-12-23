import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/rust'

const slips: PackSlips = {
  pool: {
    closing: swap(s.pool, ['    let open = (hour >= 6 && hour < 10) || (hour >= 16 && hour < 20);', '    let open = (hour >= 6 && hour <= 10) || (hour >= 16 && hour <= 20);']),
    both: swap(s.pool, ['    let open = (hour >= 6 && hour < 10) || (hour >= 16 && hour < 20);', '    let open = (hour >= 6 && hour < 10) && (hour >= 16 && hour < 20);']),
    opening: swap(s.pool, ['    let open = (hour >= 6 && hour < 10) || (hour >= 16 && hour < 20);', '    let open = (hour > 6 && hour < 10) || (hour > 16 && hour < 20);']),
    early: swap(s.pool, ['    let open = (hour >= 6 && hour < 10) || (hour >= 16 && hour < 20);', '    let open = hour < 10 || (hour >= 16 && hour < 20);']),
  },
  ride: {
    loose: swap(s.ride, ['    let may = (height >= 120 || parent == 1) && age >= 4;', '    let may = height >= 120 || (parent == 1 && age >= 4);']),
    edge: swap(s.ride, ['    let may = (height >= 120 || parent == 1) && age >= 4;', '    let may = (height > 120 || parent == 1) && age > 4;']),
    'only-tall': swap(s.ride, ['    let may = (height >= 120 || parent == 1) && age >= 4;', '    let may = (age >= 4 && height >= 120) || parent == 1;']),
  },
  sweets: {
    enough: swap(s.sweets, ['    let fair = children > 0 && sweets % children == 0;', '    let fair = children > 0 && sweets >= children;']),
    turned: swap(s.sweets, ['    let fair = children > 0 && sweets % children == 0;', '    let fair = children > 0 && sweets % children != 0;']),
    late: swap(s.sweets, ['    let fair = children > 0 && sweets % children == 0;', '    let fair = sweets % children == 0 && children > 0;']),
  },
  meetings: {
    touching: swap(s.meetings, ['    let overlap = start1 < end2 && start2 < end1;', '    let overlap = start1 <= end2 && start2 <= end1;']),
    'one-way': swap(s.meetings, ['    let overlap = start1 < end2 && start2 < end1;', '    let overlap = start2 >= start1 && start2 < end1;']),
    together: swap(s.meetings, ['    let overlap = start1 < end2 && start2 < end1;', '    let overlap = (start1 < start2 && start2 < end1) || (start2 < start1 && start1 < end2);']),
  },
}
export default slips
