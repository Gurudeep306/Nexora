import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/cpp'

const slips: PackSlips = {
  load: {
    'last-only': swap(s.load, ['total += p.kilos', 'total = p.kilos']),
    counts: swap(s.load, ['for (const Parcel& p : parcels) total += p.kilos;', 'for (std::size_t i = 0; i < parcels.size(); i++) total++;']),
  },
  heaviest: {
    'last-tie': swap(s.heaviest, ['p.kilos > best.kilos', 'p.kilos >= best.kilos']),
    lightest: swap(s.heaviest, ['p.kilos > best.kilos', 'p.kilos < best.kilos']),
  },
  scans: {
    'at-once': swap(s.scans, ['p.status == Status::waiting ? Status::on_the_way : Status::delivered', 'Status::delivered']),
    around: swap(s.scans, ['? Status::on_the_way : Status::delivered', '? Status::on_the_way : p.status == Status::on_the_way ? Status::delivered : Status::waiting']),
    copy: swap(s.scans, ['scan(Parcel& p)', 'scan(Parcel p)']),
  },
  tomorrow: {
    everyone: swap(s.tomorrow, ['if (p.status != Status::delivered) left', 'left']),
    'only-waiting': swap(s.tomorrow, ['p.status != Status::delivered', 'p.status == Status::waiting']),
  },
  rises: {
    'in-place': swap(s.rises, ['    std::vector<int> changes = {0};\n', '    print(days);\n'], ['changes.push_back(days[i] - days[i - 1]);\n    print(days);\n    print(changes);', 'days[i] = days[i] - days[i - 1];\n    days[0] = 0;\n    print(days);']),
    'old-too': swap(s.rises, ['print(days)', 'print(changes)']),
  },
  credit: {
    'zero-too': swap(s.credit, ['if (p.owes != 0) ', '']),
    'every-line': swap(s.credit, ['    for (Person& p : people) {\n        if (p.name == name) return p;\n    }\n', '']),
  },
}
export default slips
