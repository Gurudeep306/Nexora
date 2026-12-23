import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/java'

const slips: PackSlips = {
  'price-tag': {
    'no-price': swap(s['price-tag'], ['        int price = in.nextInt();\n        System.out.println(item + " costs " + price + " rupees");', '        System.out.println(item + " costs rupees");']),
    glued: swap(s['price-tag'], ['" costs "', '"costs"']),
  },
  date: {
    spaces: swap(s.date, ['"/" + month + "/"', '" / " + month + " / "']),
    american: swap(s.date, ['day + "/" + month', 'month + "/" + day']),
  },
  plates: {
    one: swap(s.plates, ['price * plates', 'price']),
    digits: swap(s.plates, ['%.2f', '%.1f']),
  },
  tickets: {
    leftover: swap(s.tickets, ['in.nextLine();\n        String name = in', 'String name = in']),
    narrow: swap(s.tickets, ['Total:%7d', 'Total: %d']),
    one: swap(s.tickets, ['tickets * price', 'price']),
  },
}
export default slips
