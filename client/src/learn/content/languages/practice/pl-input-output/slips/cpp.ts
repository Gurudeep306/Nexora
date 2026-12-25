import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/cpp'

const slips: PackSlips = {
  'price-tag': {
    'no-price': swap(s['price-tag'], ['    int price;\n    std::cin >> price;\n    std::cout << item << " costs " << price << " rupees\\n";', '    std::cout << item << " costs rupees\\n";']),
    glued: swap(s['price-tag'], ['" costs "', '"costs"']),
  },
  date: {
    spaces: swap(s.date, ['"/" << month << "/"', '" / " << month << " / "']),
    american: swap(s.date, ['<< day << "/" << month', '<< month << "/" << day']),
  },
  plates: {
    one: swap(s.plates, ['price * plates', 'price']),
    digits: swap(s.plates, ['setprecision(2)', 'setprecision(1)']),
  },
  tickets: {
    leftover: swap(s.tickets, ['std::cin >> std::ws', 'std::cin']),
    narrow: swap(s.tickets, ['"Total:" << std::setw(7)', '"Total: "']),
    one: swap(s.tickets, ['tickets * price <<', 'price <<']),
  },
}
export default slips
