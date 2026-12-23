import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/c'

const slips: PackSlips = {
  load: {
    'last-only': swap(s.load, ['total += parcels', 'total = parcels']),
    counts: swap(s.load, ['total += parcels[i].kilos', 'total++']),
  },
  heaviest: {
    'last-tie': swap(s.heaviest, ['.kilos > best.kilos', '.kilos >= best.kilos']),
    lightest: swap(s.heaviest, ['.kilos > best.kilos', '.kilos < best.kilos']),
  },
  scans: {
    'at-once': swap(s.scans, ['p->status == WAITING ? ON_THE_WAY : DELIVERED', 'DELIVERED']),
    around: swap(s.scans, ['? ON_THE_WAY : DELIVERED', '? ON_THE_WAY : p->status == ON_THE_WAY ? DELIVERED : WAITING']),
    copy: swap(s.scans, ['void scan(struct parcel *p) {\n    p->status = p->status', 'void scan(struct parcel p) {\n    p.status = p.status'], ['scan(&parcels', 'scan(parcels']),
  },
  tomorrow: {
    everyone: swap(s.tomorrow, ['        if (parcels[i].status == DELIVERED) continue;\n', '']),
    'only-waiting': swap(s.tomorrow, ['.status == DELIVERED) continue', '.status != WAITING) continue']),
  },
  rises: {
    'in-place': swap(s.rises, [', changes[100] = {0}', ''], ['    for (int i = 1; i < n; i++) changes[i]', '    print(days, n);\n    for (int i = 1; i < n; i++) days[i]'], ['    print(days, n);\n    print(changes, n);', '    days[0] = 0;\n    print(days, n);']),
    'old-too': swap(s.rises, ['print(days, n)', 'print(changes, n)']),
  },
  credit: {
    'zero-too': swap(s.credit, ['if (people[i].owes != 0) ', '']),
    'every-line': swap(s.credit, ['int at = 0;', 'int at = size;']),
  },
}
export default slips
