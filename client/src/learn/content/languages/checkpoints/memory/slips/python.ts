import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/python'

const slips: PackSlips = {
  load: {
    'last-only': swap(s.load, ['sum(p.kilos for p in parcels)', 'parcels[-1].kilos']),
    counts: swap(s.load, ['sum(p.kilos for p in parcels)', 'len(parcels)']),
  },
  heaviest: {
    'last-tie': swap(s.heaviest, ['p.kilos > best.kilos', 'p.kilos >= best.kilos']),
    lightest: swap(s.heaviest, ['p.kilos > best.kilos', 'p.kilos < best.kilos']),
  },
  scans: {
    'at-once': swap(s.scans, ['parcel.status = Status.ON_THE_WAY', 'parcel.status = Status.DELIVERED']),
    around: swap(s.scans, ['    else:\n        parcel.status = Status.DELIVERED\n', '    elif parcel.status == Status.ON_THE_WAY:\n        parcel.status = Status.DELIVERED\n    else:\n        parcel.status = Status.WAITING\n']),
  },
  tomorrow: {
    shared: swap(s.tomorrow, ['            left.append(Parcel(p.name, p.kilos))\n', '            p.status = Status.WAITING\n            left.append(p)\n']),
    everyone: swap(s.tomorrow, ['        if p.status != Status.DELIVERED:\n            left', '        left']),
    'only-waiting': swap(s.tomorrow, ['p.status != Status.DELIVERED', 'p.status == Status.WAITING']),
  },
  rises: {
    'in-place': swap(s.rises, ['changes = [0]\n', 'print(*days)\n'], ['    changes.append(days[i] - days[i - 1])\nprint(*days)\nprint(*changes)', '    days[i] = days[i] - days[i - 1]\ndays[0] = 0\nprint(*days)']),
    'old-too': swap(s.rises, ['print(*days)\n', 'days = changes\nprint(*days)\n']),
  },
  credit: {
    'zero-too': swap(s.credit, ['    if p.owes != 0:\n        print', '    print']),
    'every-line': swap(s.credit, ['    for p in people:\n        if p.name == name:\n            return p\n', '']),
  },
}
export default slips
