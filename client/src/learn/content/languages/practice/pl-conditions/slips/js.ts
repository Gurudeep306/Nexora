import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/js'

const slips: PackSlips = {
  pool: {
    closing: swap(s.pool, ['const open = (hour >= 6 && hour < 10) || (hour >= 16 && hour < 20);', 'const open = (hour >= 6 && hour <= 10) || (hour >= 16 && hour <= 20);']),
    both: swap(s.pool, ['const open = (hour >= 6 && hour < 10) || (hour >= 16 && hour < 20);', 'const open = (hour >= 6 && hour < 10) && (hour >= 16 && hour < 20);']),
    opening: swap(s.pool, ['const open = (hour >= 6 && hour < 10) || (hour >= 16 && hour < 20);', 'const open = (hour > 6 && hour < 10) || (hour > 16 && hour < 20);']),
    early: swap(s.pool, ['const open = (hour >= 6 && hour < 10) || (hour >= 16 && hour < 20);', 'const open = hour < 10 || (hour >= 16 && hour < 20);']),
  },
  ride: {
    loose: swap(s.ride, ['const may = (height >= 120 || parent === 1) && age >= 4;', 'const may = height >= 120 || (parent === 1 && age >= 4);']),
    edge: swap(s.ride, ['const may = (height >= 120 || parent === 1) && age >= 4;', 'const may = (height > 120 || parent === 1) && age > 4;']),
    'only-tall': swap(s.ride, ['const may = (height >= 120 || parent === 1) && age >= 4;', 'const may = (age >= 4 && height >= 120) || parent === 1;']),
  },
  sweets: {
    enough: swap(s.sweets, ['const fair = children > 0 && sweets % children === 0;', 'const fair = children > 0 && sweets >= children;']),
    turned: swap(s.sweets, ['const fair = children > 0 && sweets % children === 0;', 'const fair = children > 0 && sweets % children !== 0;']),
  },
  meetings: {
    touching: swap(s.meetings, ['const overlap = start1 < end2 && start2 < end1;', 'const overlap = start1 <= end2 && start2 <= end1;']),
    'one-way': swap(s.meetings, ['const overlap = start1 < end2 && start2 < end1;', 'const overlap = start2 >= start1 && start2 < end1;']),
    together: swap(s.meetings, ['const overlap = start1 < end2 && start2 < end1;', 'const overlap = (start1 < start2 && start2 < end1) || (start2 < start1 && start1 < end2);']),
  },
}
export default slips
