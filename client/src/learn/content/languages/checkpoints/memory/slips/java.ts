import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/java'

const slips: PackSlips = {
  load: {
    'last-only': swap(s.load, ['total += p.kilos', 'total = p.kilos']),
    counts: swap(s.load, ['for (Parcel p : parcels) total += p.kilos;', 'total = parcels.size();']),
  },
  heaviest: {
    'last-tie': swap(s.heaviest, ['p.kilos > best.kilos', 'p.kilos >= best.kilos']),
    lightest: swap(s.heaviest, ['p.kilos > best.kilos', 'p.kilos < best.kilos']),
  },
  scans: {
    'at-once': swap(s.scans, ['p.status == Status.WAITING ? Status.ON_THE_WAY : Status.DELIVERED', 'Status.DELIVERED']),
    around: swap(s.scans, ['? Status.ON_THE_WAY : Status.DELIVERED', '? Status.ON_THE_WAY : p.status == Status.ON_THE_WAY ? Status.DELIVERED : Status.WAITING']),
  },
  tomorrow: {
    shared: swap(s.tomorrow, ['            if (p.status != Status.DELIVERED) left.add(new Parcel(p.name, p.kilos));\n', '            if (p.status == Status.DELIVERED) continue;\n            p.status = Status.WAITING;\n            left.add(p);\n']),
    everyone: swap(s.tomorrow, ['if (p.status != Status.DELIVERED) left', 'left']),
    'only-waiting': swap(s.tomorrow, ['p.status != Status.DELIVERED', 'p.status == Status.WAITING']),
  },
  rises: {
    'in-place': swap(
      s.rises,
      ['        List<Integer> changes = new ArrayList<>();\n        changes.add(0);\n', '        print(days);\n'],
      ['changes.add(days.get(i) - days.get(i - 1));\n        print(days);\n        print(changes);', 'days.set(i, days.get(i) - days.get(i - 1));\n        days.set(0, 0);\n        print(days);'],
    ),
    'old-too': swap(s.rises, ['        print(days);', '        print(changes);']),
  },
  credit: {
    'zero-too': swap(s.credit, ['if (p.owes != 0) ', '']),
    'every-line': swap(s.credit, ['        for (Person p : people) {\n            if (p.name.equals(name)) return p;\n        }\n', '']),
  },
}
export default slips
