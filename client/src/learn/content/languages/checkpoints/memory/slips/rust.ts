import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/rust'

const slips: PackSlips = {
  load: {
    'last-only': swap(s.load, ['parcels.iter().map(|p| p.kilos).sum()', 'parcels[parcels.len() - 1].kilos']),
    counts: swap(s.load, ['let total: i32 = parcels.iter().map(|p| p.kilos).sum()', 'let total = parcels.iter().filter(|p| p.kilos > 0).count()']),
  },
  heaviest: {
    'last-tie': swap(s.heaviest, ['p.kilos > best.kilos', 'p.kilos >= best.kilos']),
    lightest: swap(s.heaviest, ['p.kilos > best.kilos', 'p.kilos < best.kilos']),
  },
  scans: {
    'at-once': swap(s.scans, ['Status::Waiting => Status::OnTheWay,', 'Status::Waiting => Status::Delivered,']),
    around: swap(s.scans, ['        _ => Status::Delivered,\n', '        Status::OnTheWay => Status::Delivered,\n        Status::Delivered => Status::Waiting,\n']),
  },
  tomorrow: {
    everyone: swap(s.tomorrow, ['p.status != Status::Delivered', 'p.kilos > 0']),
    'only-waiting': swap(s.tomorrow, ['p.status != Status::Delivered', 'p.status == Status::Waiting']),
  },
  rises: {
    'in-place': swap(s.rises, ['let days: Vec', 'let mut days: Vec'], ['    let mut changes = vec![0];\n', '    show(&days);\n'], ['changes.push(days[i] - days[i - 1]);', 'days[i] = days[i] - days[i - 1];'], ['    show(&days);\n    show(&changes);', '    days[0] = 0;\n    show(&days);']),
    'old-too': swap(s.rises, ['show(&days)', 'show(&changes)']),
  },
  credit: {
    'zero-too': swap(s.credit, ['        if p.owes != 0 {\n            println!("{} {}", p.name, p.owes);\n        }\n', '        println!("{} {}", p.name, p.owes);\n']),
    'every-line': swap(s.credit, ['position(|p| p.name == name)', 'position(|_| false)']),
  },
}
export default slips
