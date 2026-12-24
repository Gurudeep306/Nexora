import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/go'

const slips: PackSlips = {
  'price-tag': {
    'no-price': swap(s['price-tag'], ['\tin.Scan()\n\tprice := in.Text()\n\tfmt.Printf("%s costs %s rupees\\n", item, price)', '\tfmt.Printf("%s costs rupees\\n", item)']),
    glued: swap(s['price-tag'], ['%s costs %s', '%scosts%s']),
  },
  date: {
    spaces: swap(s.date, ['%d/%d/%d', '%d / %d / %d']),
    american: swap(s.date, ['n", day, month', 'n", month, day']),
  },
  plates: {
    one: swap(s.plates, ['price*plates', 'price']),
    digits: swap(s.plates, ['%.2f', '%.1f']),
  },
  tickets: {
    narrow: swap(s.tickets, ['Total:%7d', 'Total: %d']),
    one: swap(s.tickets, ['tickets*price', 'price']),
  },
}
export default slips
