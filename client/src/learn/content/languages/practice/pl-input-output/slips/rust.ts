import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/rust'

const slips: PackSlips = {
  'price-tag': {
    'no-price': swap(s['price-tag'], ['    let mut price = String::new();\n    std::io::stdin().read_line(&mut price).unwrap();\n    println!("{} costs {} rupees", item.trim(), price.trim());', '    println!("{} costs rupees", item.trim());']),
    glued: swap(s['price-tag'], ['{} costs {}', '{}costs{}']),
  },
  date: {
    spaces: swap(s.date, ['{}/{}/{}', '{} / {} / {}']),
    american: swap(s.date, ['parts[0], parts[1]', 'parts[1], parts[0]']),
  },
  plates: {
    one: swap(s.plates, ['numbers[0] * numbers[1]', 'numbers[0]']),
    digits: swap(s.plates, ['{:.2}', '{:.1}']),
  },
  tickets: {
    narrow: swap(s.tickets, ['Total:{:7}', 'Total: {}']),
    one: swap(s.tickets, ['numbers[0] * numbers[1]', 'numbers[1]']),
  },
}
export default slips
