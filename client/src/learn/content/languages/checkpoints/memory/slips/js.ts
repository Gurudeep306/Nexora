import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/js'

const slips: PackSlips = {
  load: {
    'last-only': swap(s.load, ['total += p.kilos', 'total = p.kilos']),
    counts: swap(s.load, ['for (const p of parcels) total += p.kilos;', 'total = parcels.length;']),
  },
  heaviest: {
    'last-tie': swap(s.heaviest, ['p.kilos > best.kilos', 'p.kilos >= best.kilos']),
    lightest: swap(s.heaviest, ['p.kilos > best.kilos', 'p.kilos < best.kilos']),
  },
  scans: {
    'at-once': swap(s.scans, ['parcel.status = Status.ON_THE_WAY', 'parcel.status = Status.DELIVERED']),
    around: swap(s.scans, ['  else parcel.status = Status.DELIVERED;', '  else if (parcel.status === Status.ON_THE_WAY) parcel.status = Status.DELIVERED;\n  else parcel.status = Status.WAITING;']),
  },
  tomorrow: {
    shared: swap(s.tomorrow, ['    if (p.status !== Status.DELIVERED) left.push({ ...p, status: Status.WAITING });\n', '    if (p.status === Status.DELIVERED) continue;\n    p.status = Status.WAITING;\n    left.push(p);\n']),
    everyone: swap(s.tomorrow, ['if (p.status !== Status.DELIVERED) left', 'left']),
    'only-waiting': swap(s.tomorrow, ['p.status !== Status.DELIVERED', 'p.status === Status.WAITING']),
  },
  rises: {
    'in-place': swap(s.rises, ['const changes = [0];\n', 'console.log(...days);\n'], ['changes.push(days[i] - days[i - 1]);\nconsole.log(...days);\nconsole.log(...changes);', 'days[i] = days[i] - days[i - 1];\ndays[0] = 0;\nconsole.log(...days);']),
    'old-too': swap(s.rises, ['console.log(...days)', 'console.log(...changes)']),
  },
  credit: {
    'zero-too': swap(s.credit, ['if (p.owes !== 0) ', '']),
    'every-line': swap(s.credit, ['  for (const p of people) {\n    if (p.name === name) return p;\n  }\n', '']),
  },
}
export default slips
