import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/go'

const slips: PackSlips = {
  load: {
    'last-only': swap(s.load, ['total += parcels', 'total = parcels']),
    counts: swap(s.load, ['total += parcels[i].kilos', 'total++']),
  },
  heaviest: {
    'last-tie': swap(s.heaviest, ['p.kilos > best.kilos', 'p.kilos >= best.kilos']),
    lightest: swap(s.heaviest, ['p.kilos > best.kilos', 'p.kilos < best.kilos']),
  },
  scans: {
    'at-once': swap(s.scans, ['p.status = OnTheWay', 'p.status = Delivered']),
    around: swap(s.scans, ['	} else {\n		p.status = Delivered\n', '	} else if p.status == OnTheWay {\n		p.status = Delivered\n	} else {\n		p.status = Waiting\n']),
    copy: swap(s.scans, ['scan(p *Parcel)', 'scan(p Parcel)'], ['scan(&parcels', 'scan(parcels']),
  },
  tomorrow: {
    everyone: swap(s.tomorrow, ['p.status != Delivered', 'p.kilos > 0']),
    'only-waiting': swap(s.tomorrow, ['p.status != Delivered', 'p.status == Waiting']),
  },
  rises: {
    'in-place': swap(s.rises, ['	changes := make([]int, len(days))\n', '	show(days)\n'], ['changes[i] = ', 'days[i] = '], ['	show(days)\n	show(changes)', '	days[0] = 0\n	show(days)']),
    'old-too': swap(s.rises, ['show(days)', 'show(changes)']),
  },
  credit: {
    'zero-too': swap(s.credit, ['		if p.owes != 0 {\n			fmt.Println(p.name, p.owes)\n		}\n', '		fmt.Println(p.name, p.owes)\n']),
    'every-line': swap(s.credit, ['at >= 0', 'at >= n']),
  },
}
export default slips
